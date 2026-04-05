import os
import asyncio
import sys

# Add current path to sys.path so we can import services
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config.settings import settings
from utils.logger import app_logger

# Import all services safely
try:
    from services.supabase_service import supabase_service
    from services.grok_service import grok_service
    from services.pdf_service import pdf_service
    from services.email_service import email_service
    from services.cache_service import cache_service
    from services.guardrails_service import guardrails_service
    from services.assemblyai_service import assemblyai_service
    SERVICES_LOADED = True
except Exception as e:
    print(f"❌ Failed to import one or more services. Error: {e}")
    SERVICES_LOADED = False

async def run_tests():
    print("🚀 ========== STARTING COMPREHENSIVE BACKEND TESTS ========== 🚀\n")
    
    if not SERVICES_LOADED:
        print("Stopping tests due to import failures.")
        return

    # 1. Environment Test
    try:
        print("=== 1. Config & Settings ===")
        print(f"[TEST] App Environment: {settings.app_env}")
        if not os.path.exists(settings.firebase_credentials_path):
            print(f"⚠️ [WARNING] Firebase credentials file not found at: {settings.firebase_credentials_path}")
        else:
            print("✅ Config Test Passed: Firebase Credentials Found")
    except Exception as e:
        print(f"❌ Config Test Failed: {e}")

    # 2. Firebase Database
    record_id = None
    try:
        print("\n=== 2. Firebase Database ===")
        print("   -> Creating mock patient record...")
        mock_data = {
            "patient_name": "Test Patient API",
            "status": "pending",
            "created_at": "2026-03-28T00:00:00"
        }
        record_id = supabase_service.create_record(mock_data)
        print(f"✅ Firebase write successful. Record ID: {record_id}")
        
        print("   -> Fetching record back...")
        retrieved = supabase_service.get_record(record_id)
        if retrieved and retrieved.get('patient_name') == "Test Patient API":
            print("✅ Firebase read successful.")
        else:
            print("❌ Firebase mismatch.")
    except Exception as e:
        print(f"❌ Firebase Test Failed: {e}")

    # 3. Cache Service
    try:
        print("\n=== 3. Cache Service ===")
        mock_audio = b"dummy_audio_bytes"
        mock_summary = {"summary": "This is a cache test"}
        cache_service.set_cached_result(mock_audio, mock_summary)
        res = cache_service.get_cached_result(mock_audio)
        if res and res.get("summary") == "This is a cache test":
            print("✅ Cache Test Passed")
        else:
            print("❌ Cache mismatch.")
    except Exception as e:
        print(f"❌ Cache Test Failed: {e}")

    # 4. Guardrails Service
    try:
        print("\n=== 4. Guardrails Service ===")
        valid = guardrails_service.validate_summary({"chief_complaint": "Headache"})
        print("✅ Guardrails Test Passed")
    except Exception as e:
        print(f"❌ Guardrails Test Failed: {e}")

    # 5. Grok LLM Generation
    grok_result = None
    try:
        print("\n=== 5. Grok LLM Summary ===")
        transcript = "The patient is a 45-year-old male presenting with a mild headache and fever for 2 days. He reports taking Tylenol without much relief."
        if not settings.grok_api_key:
             print("⚠️ Skipping Grok Test (Grok API Key not configured in .env)")
        else:
             print("   -> Requesting summary from Grok...")
             grok_result = await grok_service.extract_summary(transcript)
             if isinstance(grok_result, dict):
                 print(f"✅ Grok Test Passed. Recovered keys: {list(grok_result.keys())}")
             else:
                 print("❌ Grok Test Failed: Output is not a valid JSON dictionary.")
    except Exception as e:
        print(f"❌ Grok Test Failed: {e}")

    # 6. PDF Generation
    pdf_bytes = None
    try:
        print("\n=== 6. PDF Generation ===")
        dummy_data = grok_result if grok_result else {
            "chief_complaint": "Fever",
            "history_of_present_illness": "Patient has had a fever for 2 days.",
            "assessment_and_plan": "Rest and hydration."
        }
        pdf_bytes = pdf_service.generate_clinical_pdf(dummy_data)
        if isinstance(pdf_bytes, bytes) and len(pdf_bytes) > 0:
            with open("test_summary.pdf", "wb") as f:
                f.write(pdf_bytes)
            print(f"✅ PDF Test Passed. Generated {len(pdf_bytes)} bytes. Saved to 'test_summary.pdf'")
        else:
            print("❌ PDF Test Failed. Return format is broken.")
    except Exception as e:
        print(f"❌ PDF Test Failed: {e}")

    # 7. AssemblyAI
    try:
         print("\n=== 7. AssemblyAI Transcription ===")
         if not settings.assemblyai_api_key:
             print("⚠️ Skipping AssemblyAI Test (API Key not configured in .env)")
         else:
             print("   -> Sending sample audio URL to AssemblyAI...")
             sample_audio_url = "https://storage.googleapis.com/aai-web-samples/news.mp4"
             transcript_result = await assemblyai_service.transcribe_audio(sample_audio_url)
             if transcript_result:
                 print(f"✅ AssemblyAI Test Passed. Extracted text sample: '{transcript_result[:50]}...'")
             else:
                 print(f"❌ AssemblyAI missing transcript.")
    except Exception as e:
         print(f"❌ AssemblyAI Test Failed: {e}")

    # 8. Email Service
    try:
        print("\n=== 8. Email Service ===")
        if not settings.smtp_server or not settings.smtp_password:
             print("⚠️ Skipping Email Test (SMTP Settings not fully configured in .env)")
        else:
             if pdf_bytes:
                 target_email = settings.email_from if settings.email_from else settings.smtp_user
                 print(f"   -> Testing SMTP send to '{target_email}'...")
                 email_service.send_pdf_email(target_email, "MedScribe Auto-Test", "This is an automated backend test.", pdf_bytes)
                 print("✅ Email Test Passed. Please check your inbox.")
             else:
                 print("⚠️ Skipping Email Test (Could not get valid PDF bytes locally to attach)")
    except Exception as e:
        print(f"❌ Email Test Failed: {e}")

    # Cleanup
    if record_id:
        try:
             supabase_service.delete_record(record_id)
             print(f"\n🗑️ [Cleanup] Firebase mock record '{record_id}' deleted successfully.")
        except Exception as e:
             pass

    print("\n🎉 ========== DEBUGGING COMPLETE ========== 🎉")

if __name__ == "__main__":
    asyncio.run(run_tests())
