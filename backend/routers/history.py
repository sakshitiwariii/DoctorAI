from fastapi import APIRouter, HTTPException
from typing import List
from schemas.record import RecordResponse
from services.supabase_service import supabase_service
from utils.logger import app_logger

router = APIRouter(prefix="/history", tags=["history"])

@router.get("/{user_id}", response_model=List[RecordResponse])
async def get_history(user_id: str):
    """
    Returns descending historical records for a specific user execution.
    """
    app_logger.info(f"Fetching history for user {user_id}")
    try:
        records_list = supabase_service.get_records_by_user(user_id)
        return records_list
    except Exception as e:
        app_logger.error(f"Error fetching history: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch history")

@router.delete("/{record_id}")
async def delete_record(record_id: str):
    app_logger.info(f"Deleting record {record_id}")
    try:
        supabase_service.delete_record(record_id)
        return {"message": "Record deleted successfully"}
    except Exception as e:
        app_logger.error(f"Failure to delete record: {e}")
        raise HTTPException(status_code=500, detail="Deletion failed")
