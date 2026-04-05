from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from services.supabase_service import supabase_service
from services.pdf_service import pdf_service
from utils.logger import app_logger

router = APIRouter(prefix="/pdf", tags=["pdf"])

@router.get("/download/{record_id}")
async def download_pdf(record_id: str):
    """
    Endpoint generating and streaming raw PDF bytes back directly for immediate download.
    """
    app_logger.info(f"Executing manual PDF render for UI download: {record_id}")
    try:
        record = supabase_service.get_record(record_id)
        if not record:
            raise HTTPException(status_code=404, detail="Record not dynamically located.")
            
        pdf_bytes = pdf_service.generate_clinical_pdf(record)
        
        headers = {
            "Content-Disposition": f"attachment; filename=Record_{record_id}.pdf"
        }
        return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)
        
    except Exception as e:
        app_logger.error(f"Failed to assemble dynamic PDF: {e}")
        raise HTTPException(status_code=500, detail="Internal PDF Generation Error")
