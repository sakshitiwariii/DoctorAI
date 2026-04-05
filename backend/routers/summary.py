from fastapi import APIRouter, HTTPException
from schemas.record import RecordResponse
from services.supabase_service import supabase_service
import json
from utils.logger import app_logger

router = APIRouter(prefix="/summary", tags=["summary"])

@router.get("/status/{record_id}")
async def get_status(record_id: str):
    """
    Polls the database for the current string literal execution status.
    """
    record = supabase_service.get_record(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
        
    return {"record_id": record_id, "status": record.get("status")}

@router.get("/{record_id}", response_model=RecordResponse)
async def get_summary(record_id: str):
    """
    Fetches the comprehensive summary completion object.
    """
    record = supabase_service.get_record(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")

    # Fix up fields that may be stored as JSON strings in the DB (e.g. '[]')
    list_fields = ["symptoms", "diagnosis", "medications", "advice"]
    for f in list_fields:
        val = record.get(f)
        # Log the raw value type for debugging at info level for visibility
        app_logger.info(f"summary.get_summary: field={f} raw={repr(val)} type={type(val)}")

        # Normalize bytes -> str
        if isinstance(val, (bytes, bytearray)):
            try:
                val = val.decode('utf-8')
            except Exception:
                val = str(val)

        # If value is already a list, nothing to do
        if isinstance(val, list):
            continue

        parsed = None
        if isinstance(val, str):
            # Try JSON first, then fallback to Python literal eval for non-JSON lists
            try:
                parsed = json.loads(val)
                app_logger.info(f"summary.get_summary: parsed JSON for {f} -> {parsed}")
            except Exception:
                try:
                    import ast
                    parsed = ast.literal_eval(val)
                    app_logger.info(f"summary.get_summary: parsed AST for {f} -> {parsed}")
                except Exception as e:
                    app_logger.info(f"summary.get_summary: could not parse {f} value; will coerce to empty list. raw={repr(val)} error={e}")

        # If parsing yielded a list, set it; otherwise coerce to empty list
        if isinstance(parsed, list):
            record[f] = parsed
        else:
            record[f] = []
            app_logger.info(f"summary.get_summary: coerced {f} to empty list")

    return record
