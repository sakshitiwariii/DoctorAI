from fastapi import APIRouter, File, UploadFile, BackgroundTasks, Form, HTTPException
import uuid

from schemas.record import AudioUploadResponse
from services.supabase_service import supabase_service
from services.background_worker import process_audio_pipeline
from models.record import RecordModel
from utils.logger import app_logger

router = APIRouter(prefix="/audio", tags=["audio"])

@router.post("/upload", response_model=AudioUploadResponse)
async def upload_audio(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    user_id: str = Form(...),
    doctor_id: str = Form(...),
):
    """
    Accepts audio, puts into Firebase storage, defines record in DB, and hands computation to background worker.
    """
    app_logger.info(f"Received audio upload from user {user_id}")
    
    if not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="Invalid file type. Must be audio.")
        
    try:
        content = await file.read()
        file_ext = file.filename.split('.')[-1] if '.' in file.filename else 'mp3'
        
        record_id = str(uuid.uuid4())
        dest_blob_name = f"{record_id}.{file_ext}"
        
        # 1. Upload to cloud storage directly
        audio_url = supabase_service.upload_audio(content, dest_blob_name, content_type=file.content_type)
        
        # 2. Create foundational dictionary db wrapper
        record_model = RecordModel(record_id=record_id, user_id=user_id, doctor_id=doctor_id, audio_url=audio_url)
        supabase_service.create_record(record_model.to_dict())
        
        # 3. Queue the complex orchestrator logic explicitly non-blocking
        background_tasks.add_task(process_audio_pipeline, record_id, audio_url)
        
        return AudioUploadResponse(
            record_id=record_id,
            message="Audio successfully uploaded and queued for processing.",
            status="uploading"
        )
    except Exception as e:
        app_logger.error(f"Error handling audio upload: {e}")
        raise HTTPException(status_code=500, detail="Internal server error while processing upload")
