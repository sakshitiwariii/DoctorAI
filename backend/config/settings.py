import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "MedScribe API"
    app_env: str = "development"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    
    # Secrets
    assemblyai_api_key: str = ""
    grok_api_key: str = ""
    jwt_secret_key: str = "change_me_in_production"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 1440 # 24 hours
    
    # Email
    smtp_server: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    email_from: str = "no-reply@example.com"
    
    # Supabase
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_storage_bucket: str = ""
    # AssemblyAI model to use (default to likely free model)
    assemblyai_model: str = "universal-2"
    # Frontend origins for CORS (comma-separated list)
    cors_allowed_origins: str = "http://localhost:8080,http://localhost:5173,https://doctor-ai-copilot-main.vercel.app,https://doctor-ai-copilot-main-ldmngww2a-anurag07105s-projects.vercel.app"
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
