import datetime
from typing import Optional, Dict

class UserModel:
    def __init__(self, user_id: str, name: str, email: str, password_hash: str, role: str = "doctor", plan: str = "Free", created_at: Optional[datetime.datetime] = None):
        self.user_id = user_id
        self.name = name
        self.email = email
        self.password_hash = password_hash
        self.role = role
        self.plan = plan
        self.created_at = created_at or datetime.datetime.now(datetime.timezone.utc)
        
    def to_dict(self) -> Dict:
        return {
            "user_id": self.user_id,
            "name": self.name,
            "email": self.email,
            "password_hash": self.password_hash,
            "role": self.role,
            "plan": self.plan,
            "created_at": self.created_at
        }
