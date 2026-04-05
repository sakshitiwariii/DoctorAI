from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Dict, Any
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
import uuid

from config.settings import settings
from services.supabase_service import supabase_service
from schemas.user import UserCreate, UserLogin, TokenResponse
from models.user import UserModel
from utils.logger import app_logger

router = APIRouter(prefix="/auth", tags=["auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta):
    to_encode = data.copy()
    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)
    return encoded_jwt

@router.post("/signup", response_model=TokenResponse)
async def signup(user: UserCreate):
    app_logger.info(f"Signup attempt for {user.email}")
    existing_user = supabase_service.get_user_by_email(user.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    user_id = str(uuid.uuid4())
    pass_hash = get_password_hash(user.password)
    new_user = UserModel(user_id=user_id, name=user.name, email=user.email, password_hash=pass_hash, role=user.role, plan=user.plan)
    
    supabase_service.create_user(new_user.to_dict())
    
    access_token_expires = timedelta(minutes=settings.jwt_access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user.email, "user_id": user_id, "role": user.role}, expires_delta=access_token_expires
    )
    
    # Do not return pass hash
    user_resp = new_user.to_dict()
    del user_resp["password_hash"]
    
    return {"access_token": access_token, "user": user_resp}

@router.post("/login", response_model=TokenResponse)
async def login(user: UserLogin):
    app_logger.info(f"Login attempt for {user.email}")
    db_user = supabase_service.get_user_by_email(user.email)
    if not db_user or not verify_password(user.password, db_user['password_hash']):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
        
    access_token_expires = timedelta(minutes=settings.jwt_access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": db_user['email'], "user_id": db_user['user_id'], "role": db_user['role']}, expires_delta=access_token_expires
    )
    
    user_resp = db_user.copy()
    del user_resp["password_hash"]
    return {"access_token": access_token, "user": user_resp}

@router.post("/logout")
async def logout():
    return {"message": "Logged out successfully"}
