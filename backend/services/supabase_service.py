from typing import Optional, Dict, Any, List
from supabase import create_client, Client
from config.settings import settings
from utils.logger import app_logger, error_logger


class SupabaseService:
    def __init__(self):
        try:
            self.client: Client = create_client(
                settings.supabase_url,
                settings.supabase_service_role_key
            )
            self.bucket = settings.supabase_storage_bucket
            app_logger.info("Supabase initialized successfully.")
        except Exception as e:
            error_logger.error(f"Failed to initialize Supabase: {e}")
            raise e

    # --- Users ---
    def create_user(self, user_data: Dict) -> str:
        try:
            # Convert datetime objects to ISO strings for JSON serialization
            serializable = {
                k: v.isoformat() if hasattr(v, "isoformat") else v 
                for k, v in user_data.items()
            }
            self.client.table("users").insert(serializable).execute()
            return user_data["user_id"]
        except Exception as e:
            error_logger.error(f"create_user failed: {e}")
            raise e

    def get_user(self, user_id: str) -> Optional[Dict]:
        try:
            res = self.client.table("users").select("*").eq("user_id", user_id).single().execute()
            return res.data
        except Exception:
            return None

    def get_user_by_email(self, email: str) -> Optional[Dict]:
        try:
            res = self.client.table("users").select("*").eq("email", email).limit(1).execute()
            if res.data:
                return res.data[0]
            return None
        except Exception:
            return None

    # --- Records ---
    def create_record(self, record_data: Dict) -> str:
        try:
            # Convert datetime objects to ISO strings for JSON serialization
            serializable = {
                k: v.isoformat() if hasattr(v, "isoformat") else v 
                for k, v in record_data.items()
            }
            self.client.table("records").insert(serializable).execute()
            return record_data["record_id"]
        except Exception as e:
            error_logger.error(f"create_record failed: {e}")
            raise e

    def update_record(self, record_id: str, updates: Dict) -> None:
        try:
            # Convert datetime objects to ISO strings for JSON serialisation
            serialisable = {}
            for k, v in updates.items():
                if hasattr(v, "isoformat"):
                    serialisable[k] = v.isoformat()
                else:
                    serialisable[k] = v
            self.client.table("records").update(serialisable).eq("record_id", record_id).execute()
        except Exception as e:
            error_logger.error(f"update_record failed: {e}")
            raise e

    def get_record(self, record_id: str) -> Optional[Dict]:
        try:
            res = self.client.table("records").select("*").eq("record_id", record_id).single().execute()
            return res.data
        except Exception:
            return None

    def get_records_by_user(self, user_id: str) -> List[Dict]:
        try:
            res = (
                self.client.table("records")
                .select("*")
                .eq("user_id", user_id)
                .order("created_at", desc=True)
                .execute()
            )
            return res.data or []
        except Exception as e:
            error_logger.error(f"get_records_by_user failed: {e}")
            return []

    def delete_record(self, record_id: str) -> None:
        try:
            self.client.table("records").delete().eq("record_id", record_id).execute()
        except Exception as e:
            error_logger.error(f"delete_record failed: {e}")
            raise e

    # --- Storage ---
    def upload_audio(self, file_content: bytes, destination_blob_name: str, content_type: str = "audio/mpeg") -> str:
        try:
            path = f"audio/{destination_blob_name}"
            self.client.storage.from_(self.bucket).upload(
                path,
                file_content,
                file_options={"content-type": content_type, "upsert": "true"},
            )
            # Build the public URL
            public_url = f"{settings.supabase_url}/storage/v1/object/public/{self.bucket}/{path}"
            return public_url
        except Exception as e:
            error_logger.error(f"upload_audio failed: {e}")
            raise e


supabase_service = SupabaseService()
