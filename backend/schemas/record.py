import json
from pydantic import BaseModel, field_validator
from typing import Optional, List, Any
from datetime import datetime

class VerifyRequest(BaseModel):
    pin: str

class AudioUploadResponse(BaseModel):
    record_id: str
    message: str
    status: str

class GrokSummaryFormat(BaseModel):
    patient_name: str
    patient_summary: str
    clinical_summary: str
    technical_summary: str
    symptoms: List[str]
    diagnosis: List[str]
    medications: List[str]
    advice: List[str]

class RecordResponse(BaseModel):
    record_id: str
    user_id: str
    doctor_id: str
    patient_name: Optional[str]
    audio_url: str
    transcript: Optional[str]
    status: str
    verification_status: str
    created_at: datetime
    updated_at: datetime
    
    # Summarization details
    patient_summary: Optional[str]
    clinical_summary: Optional[str]
    technical_summary: Optional[str]
    symptoms: Optional[List[str]]
    diagnosis: Optional[List[str]]
    medications: Optional[List[str]]
    advice: Optional[List[str]]
    
    # Verification details
    verified_by: Optional[str]
    verified_at: Optional[datetime]
    authorization_status: Optional[str]

    @field_validator('symptoms', 'diagnosis', 'medications', 'advice', mode='before')
    @classmethod
    def parse_lists(cls, v):
        if isinstance(v, str):
            try:
                # Replace any malformed strings or parse JSON properly
                return json.loads(v)
            except Exception:
                return v
        return v
