from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
import datetime

from schemas.record import VerifyRequest
from services.supabase_service import supabase_service
from services.background_worker import process_authorization_pipeline
from utils.logger import app_logger

router = APIRouter(prefix="/verification", tags=["verification"])

class AuthorizeRequest(BaseModel):
    record_id: str
    doctor_id: str
    doctor_email: str

@router.post("/verify")
async def verify_pin(req: VerifyRequest):
    """
    Validates the 4-digit PIN against the static requirement '0000'.
    """
    app_logger.info("Verifying doctor PIN entry")
    if req.pin == "0000":
        return {"message": "Verified", "status": "success"}
    else:
        raise HTTPException(status_code=401, detail="Incorrect PIN")

@router.post("/authorize")
async def authorize_summary(bg_tasks: BackgroundTasks, req: AuthorizeRequest):
    """
    Locks summary state, flags authorization, and drops Email/PDF logic into background orchestrator.
    """
    app_logger.info(f"Authorizing record {req.record_id} by doctor {req.doctor_id}")
    
    updates = {
        "verification_status": "verified",
        "authorization_status": "authorized",
        "verified_by": req.doctor_id,
        "verified_at": datetime.datetime.now(datetime.timezone.utc)
    }
    try:
        supabase_service.update_record(req.record_id, updates)
        
        # Non blocking Email + PDF delivery hook
        bg_tasks.add_task(process_authorization_pipeline, req.record_id, req.doctor_email)
        
        return {"message": "Authorization complete. PDF generation and email delivery queued."}
    except Exception as e:
        app_logger.error(f"Authorization failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to authorize and queue delivery.")
