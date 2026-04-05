import asyncio
import datetime
from services.supabase_service import supabase_service
from services.assemblyai_service import assemblyai_service
from services.grok_service import grok_service
from services.guardrails_service import guardrails_service
from services.pdf_service import pdf_service
from services.email_service import email_service
from utils.logger import app_logger, error_logger

async def process_audio_pipeline(record_id: str, audio_url: str):
    """
    Background Task: Downloads URL -> AssemblyAI Transcode -> Grok -> Validate -> Firebase Updates.
    """
    app_logger.info(f"Starting audio pipeline for record {record_id}")
    try:
        # 1. Update status to transcribing
        supabase_service.update_record(record_id, {"status": "transcribing"})
        
        # 2. Transcribe
        transcript = await assemblyai_service.transcribe_audio(audio_url)
        
        # 3. Update status to summarizing
        supabase_service.update_record(record_id, {"status": "summarizing", "transcript": transcript})
        
        # 4. Grok Summary
        grok_response = await grok_service.extract_summary(transcript)
        
        # 5. Guardrails validation
        validated_summary = guardrails_service.validate_summary(grok_response)
        
        # 6. Save back to Firebase
        updates = {
            "status": "completed",
            "updated_at": datetime.datetime.now(datetime.timezone.utc),
            **validated_summary
        }
        supabase_service.update_record(record_id, updates)
        app_logger.info(f"Audio pipeline completed successfully for record {record_id}")
        
    except Exception as e:
        error_logger.error(f"Pipeline failed for record {record_id}: {e}")
        supabase_service.update_record(record_id, {"status": "failed"})


def process_authorization_pipeline(record_id: str, doctor_email: str):
    """
    Background Task: Generates PDF and sends Email.
    """
    app_logger.info(f"Starting authorization pipeline for record {record_id}")
    try:
        record = supabase_service.get_record(record_id)
        if not record:
            raise ValueError("Record not found")
        
        pdf_bytes = pdf_service.generate_clinical_pdf(record)
        
        email_body = f"Hello Dr,\n\nAttached is the authorized clinical summary for {record.get('patient_name', 'your patient')}.\n\nRegards,\nMedScribe System"
        email_service.send_pdf_email(
            to_email=doctor_email,
            subject=f"Authorized Summary - {record.get('patient_name', 'Patient')}",
            body=email_body,
            pdf_bytes=pdf_bytes
        )
        app_logger.info(f"Authorization pipeline completed for record {record_id}")
        
    except Exception as e:
        error_logger.error(f"Authorization pipeline failed for record {record_id}: {e}")
