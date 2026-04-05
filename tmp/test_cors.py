import sys
import os

from dotenv import load_dotenv

# Add the current directory to sys.path to import from backend
sys.path.append(os.path.join(os.getcwd(), "backend"))
load_dotenv(os.path.join(os.getcwd(), "backend", ".env"))

from fastapi.testclient import TestClient
from main import app

def test_cors():
    client = TestClient(app)
    
    # Test cases: (Origin, Expected Status)
    test_origins = [
        ("http://localhost:5173", 200),
        ("https://doctor-ai-copilot-main-ldmngww2a-anurag07105s-projects.vercel.app", 200),
        ("https://doctor-ai-copilot-main.vercel.app", 200), # Production URL
        ("https://preview-branch-xyz.vercel.app", 200), # Random Vercel subdomain (tested by regex)
        ("https://unknown-domain.com", 200),
    ]
    
    for origin, expected_status in test_origins:
        response = client.options("/", headers={"Origin": origin, "Access-Control-Request-Method": "GET"})
        print(f"Testing Origin: {origin}")
        print(f"  Status: {response.status_code}")
        
        allow_origin = response.headers.get("access-control-allow-origin")
        print(f"  Access-Control-Allow-Origin: {allow_origin}")
        
        if origin in ["http://localhost:5173", "https://doctor-ai-copilot-main-ldmngww2a-anurag07105s-projects.vercel.app"]:
            if allow_origin == origin:
                print(f"  ✅ Correctly allowed {origin}")
            else:
                print(f"  ❌ FAILED to allow {origin}")
        else:
            if allow_origin is None:
                print(f"  ✅ Correctly blocked {origin}")
            else:
                print(f"  ❌ FAILED: Should have blocked {origin} but allowed {allow_origin}")
        print("-" * 30)

if __name__ == "__main__":
    try:
        test_cors()
    except Exception as e:
        print(f"Error during testing: {e}")
