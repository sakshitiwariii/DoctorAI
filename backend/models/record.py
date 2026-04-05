import datetime
from typing import Optional, Dict, List

class RecordModel:
    def __init__(self, record_id: str, user_id: str, doctor_id: str, audio_url: str):
        self.record_id = record_id
        self.user_id = user_id
        self.doctor_id = doctor_id
        self.audio_url = audio_url
        self.status = "uploading"
        self.verification_status = "pending"
        self.authorization_status = "unauthorized"
        self.patient_name = None
        self.transcript = None
        self.patient_summary = None
        self.clinical_summary = None
        self.technical_summary = None
        self.symptoms = []
        self.diagnosis = []
        self.medications = []
        self.advice = []
        self.verified_by = None
        self.verified_at = None
        now = datetime.datetime.now(datetime.timezone.utc)
        self.created_at = now
        self.updated_at = now
        
    def to_dict(self) -> Dict:
        return {
            "record_id": self.record_id,
            "user_id": self.user_id,
            "doctor_id": self.doctor_id,
            "audio_url": self.audio_url,
            "status": self.status,
            "verification_status": self.verification_status,
            "authorization_status": self.authorization_status,
            "patient_name": self.patient_name,
            "transcript": self.transcript,
            "patient_summary": self.patient_summary,
            "clinical_summary": self.clinical_summary,
            "technical_summary": self.technical_summary,
            "symptoms": self.symptoms,
            "diagnosis": self.diagnosis,
            "medications": self.medications,
            "advice": self.advice,
            "verified_by": self.verified_by,
            "verified_at": self.verified_at,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }
