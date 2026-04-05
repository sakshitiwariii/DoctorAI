from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import time

from config.settings import settings
from utils.logger import app_logger

app = FastAPI(
    title=settings.app_name,
    description="Backend API for clinical transcription and summary generation.",
    version="1.0.1"
)

# Parse origins from settings
origins_raw = settings.cors_allowed_origins
origins = [o.strip() for o in origins_raw.split(",") if o.strip()]

# Add a global request logger middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    origin = request.headers.get("origin")
    method = request.method
    url = request.url.path
    
    app_logger.info(f"Incoming: {method} {url} from {origin}")
    
    response = await call_next(request)
    
    process_time = (time.time() - start_time) * 1000
    app_logger.info(f"Completed: {method} {url} - Status: {response.status_code} ({process_time:.2f}ms)")
    
    return response

# Configure CORS dynamically from settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app", # Support all Vercel subdomains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    app_logger.info(f"Starting up {settings.app_name}...")
    app_logger.info(f"App Env: {settings.app_env}")
    app_logger.info(f"Allowed CORS Origins: {origins}")

@app.get("/")
async def root():
    return {
        "message": "Welcome to MedScribe API",
        "docs_url": "/docs",
        "status": "online",
        "env": settings.app_env,
        "diagnostics": {
            "allowed_origins": origins,
            "using_regex": "https://.*\\.vercel\\.app"
        }
    }

from routers import auth, audio, summary, history, verification, pdf

# Include all routers with a unified /api prefix
app.include_router(auth.router, prefix="/api")
app.include_router(audio.router, prefix="/api")
app.include_router(summary.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(verification.router, prefix="/api")
app.include_router(pdf.router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    import os
    # Priority: Render's PORT env var -> Settings API Port -> Default 8000
    port = int(os.getenv("PORT", settings.api_port))
    app_logger.info(f"🚀 Starting server on port {port}")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=(settings.app_env == "development"))
