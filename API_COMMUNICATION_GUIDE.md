# API Communication Verification Guide

**Project**: MedScribe AI Clinical Transcription Platform  
**Current Status**: ⚠️ Frontend pages are not connected to backend API yet
**Last Updated**: April 3, 2026

---

## Quick Summary

| Component | Status | Issue |
|-----------|--------|-------|
| Backend API | ✅ Fully Implemented | All endpoints ready |
| Frontend-Backend Connection | ❌ Not Connected | Frontend makes NO actual API calls |
| State Management | ⚠️ Mock States Only | Using hardcoded test data |
| URL Configuration | ❌ Missing | No API base URL defined |

---

## Backend Endpoints Overview

### Core Endpoints (All Working)

#### 🔐 **Authentication** `/api/auth`
```
POST /api/auth/signup
├─ Body: { email, password, name, role, plan }
├─ Response: { access_token, user }
└─ Status: ✅ Implemented

POST /api/auth/login
├─ Body: { email, password }
├─ Response: { access_token, user }
└─ Status: ✅ Implemented

POST /api/auth/logout
├─ Response: { message }
└─ Status: ✅ Implemented
```

#### 🎙️ **Audio Processing** `/api/audio`
```
POST /api/audio/upload
├─ Body: multipart formdata (file, user_id, doctor_id)
├─ Response: { record_id, message, status }
├─ Background: Triggers audio pipeline
└─ Status: ✅ Implemented
```

#### 📊 **Summary Generation** `/api/summary`
```
GET /api/summary/status/{record_id}
├─ Response: { record_id, status }
└─ Status: ✅ Implemented

GET /api/summary/{record_id}
├─ Response: { Full Record Object }
│  └─ Includes: transcription, general_summary, clinical_summary, technical_summary
└─ Status: ✅ Implemented
```

#### 📜 **History Management** `/api/history`
```
GET /api/history/{user_id}
├─ Response: Array[Records]
└─ Status: ✅ Implemented

DELETE /api/history/{record_id}
├─ Response: { message }
└─ Status: ✅ Implemented
```

#### ✅ **Verification** `/api/verification`
```
POST /api/verification/verify
├─ Body: { pin }
├─ Validates: PIN == "0000"
└─ Status: ✅ Implemented

POST /api/verification/authorize
├─ Body: { record_id, doctor_id, doctor_email }
├─ Triggers: Email + PDF generation
└─ Status: ✅ Implemented
```

#### 📄 **PDF Generation** `/api/pdf`
```
GET /api/pdf/download/{record_id}
├─ Response: PDF binary file
└─ Status: ✅ Implemented
```

---

## Frontend-Backend Communication Status

### ❌ LoginPage
- **Expected**: Should call `POST /api/auth/login`
- **Actual**: Just navigates to `/dashboard` with hardcoded form
- **Issue**: No API integration, no token storage, no error handling

### ❌ SignupPage
- **Expected**: Should call `POST /api/auth/signup`
- **Actual**: Just navigates to `/dashboard` with hardcoded form
- **Issue**: No form submission, no account creation

### ❌ RecordPage
- **Expected**: Should call `POST /api/audio/upload` then poll `/api/summary/status/{id}`
- **Actual**: Shows mock states (uploading → transcribing → generating → done)
- **Issue**: No actual recording, upload, or monitoring

### ❌ SummaryPage
- **Expected**: Should fetch from `GET /api/summary/{record_id}`
- **Actual**: Shows hardcoded patient data and empty summary tabs
- **Issue**: No data fetching, no plan-based access control

### ❌ VerifyPage
- **Expected**: Should validate PIN with `/api/verification/verify`, then authorize with `/api/verification/authorize`
- **Actual**: Checks PIN == "1234" locally, no backend calls
- **Issue**: PIN validation hardcoded (should be "0000"), no authorization pipeline

### ❌ HistoryPage
- **Expected**: Should fetch from `GET /api/history/{user_id}` and allow deletes via `DELETE /api/history/{record_id}`
- **Actual**: Shows empty `allSessions = []` array with comment "Waiting for real data"
- **Issue**: No data fetching, no user context

---

## Testing Checklist

### Phase 1: Manual API Testing (Using Postman/Thunder Client)

#### ✅ Test Auth Flow
```bash
# 1. Signup
POST http://localhost:8000/api/auth/signup
Content-Type: application/json

{
  "email": "doctor@hospital.com",
  "password": "testpass123",
  "name": "Dr. Test",
  "role": "doctor",
  "plan": "free"
}

# Expected Response:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": { "user_id": "xxx", "email": "doctor@hospital.com", ... }
}

# 2. Login with same credentials
POST http://localhost:8000/api/auth/login
Content-Type: application/json

{
  "email": "doctor@hospital.com",
  "password": "testpass123"
}

# 3. Store access_token for next requests
```

#### ✅ Test Audio Upload
```bash
POST http://localhost:8000/api/audio/upload
Authorization: Bearer {access_token}
Content-Type: multipart/form-data

file: (your_audio_file.mp3)
user_id: {from_auth}
doctor_id: {from_auth}

# Expected Response:
{
  "record_id": "uuid-xxx",
  "message": "Audio successfully uploaded and queued for processing",
  "status": "uploading"
}
```

#### ✅ Test Summary Status Polling
```bash
GET http://localhost:8000/api/summary/status/uuid-xxx
Authorization: Bearer {access_token}

# Should return different statuses as background job progresses:
# 1. {"status": "uploading"}
# 2. {"status": "transcribing"}
# 3. {"status": "transcribed"}
# 4. {"status": "generating"}
# 5. {"status": "completed"}
```

#### ✅ Test Summary Retrieval
```bash
GET http://localhost:8000/api/summary/uuid-xxx
Authorization: Bearer {access_token}

# Expected Response:
{
  "record_id": "uuid-xxx",
  "user_id": "...",
  "transcription": "full text of conversation...",
  "general_summary": "...",
  "clinical_summary": "...",
  "technical_summary": "...",
  "status": "completed"
}
```

#### ✅ Test Verification PIN
```bash
POST http://localhost:8000/api/verification/verify
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "pin": "0000"  # NOTE: Backend expects "0000", not "1234"
}

# Expected Response:
{"message": "Verified", "status": "success"}
```

#### ✅ Test Authorization
```bash
POST http://localhost:8000/api/verification/authorize
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "record_id": "uuid-xxx",
  "doctor_id": "doctor_user_id",
  "doctor_email": "doctor@hospital.com"
}

# Expected Response:
{"message": "Authorization complete. PDF generation and email delivery queued."}
```

---

## Browser Developer Tools Testing

### Step 1: Enable Network Logging
1. Open DevTools (F12)
2. Go to **Network** tab
3. Keep it open while testing each page

### Step 2: Look for These Issues:

#### ❌ Problem: "No Network Requests"
- Frontend pages load but no XHR/Fetch requests appear
- **Cause**: Pages have no API integration yet
- **Solution**: See "Quick Fix" section below

#### ❌ Problem: "404 Not Found"
- Request appears but gets 404
- Check in Network tab: Wrong endpoint name, typo, or incorrect URL
- **Fix**: Verify URL matches backend router definitions

#### ❌ Problem: "401 Unauthorized"
- Backend rejects request
- **Cause**: Missing or invalid authorization token
- **Fix**: Add `Authorization: Bearer {token}` header

#### ❌ Problem: "CORS Error"
- Request blocked by browser
- **Cause**: Backend CORS settings (currently `allow_origins=["*"]`)
- Check browser console for: `Access to XMLHttpRequest blocked by CORS policy`

#### ✅ Problem: "200 OK" but wrong data
- Request succeeds but response doesn't match UI expectations
- **Cause**: Frontend not handling response structure correctly
- **Fix**: Check response fields match what component expects

---

## Quick Fix: How to Wire Frontend to Backend

### Example: LoginPage Integration

#### Before (Current - ❌ No API)
```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  navigate("/dashboard");  // Just navigates, no auth
};
```

#### After (Correct - ✅ With API)
```typescript
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error("Invalid email or password");
      }

      const data = await response.json();
      
      // Store token
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Navigate
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error-message">{error}</div>}
      {/* ... rest of form ... */}
    </form>
  );
};
```

### Create API Service Layer (Recommended)

Create file: `src/services/api.ts`

```typescript
const API_BASE_URL = "http://localhost:8000";

export const api = {
  // Auth
  auth: {
    login: (email: string, password: string) =>
      fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      }).then(r => r.json()),

    signup: (data: any) =>
      fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }).then(r => r.json()),

    logout: () =>
      fetch(`${API_BASE_URL}/api/auth/logout`, { method: "POST" })
        .then(r => r.json())
  },

  // Audio
  audio: {
    upload: (file: File, userId: string, doctorId: string) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("user_id", userId);
      formData.append("doctor_id", doctorId);

      return fetch(`${API_BASE_URL}/api/audio/upload`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` },
        body: formData
      }).then(r => r.json());
    }
  },

  // Summary
  summary: {
    status: (recordId: string) =>
      fetch(`${API_BASE_URL}/api/summary/status/${recordId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` }
      }).then(r => r.json()),

    get: (recordId: string) =>
      fetch(`${API_BASE_URL}/api/summary/${recordId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` }
      }).then(r => r.json())
  },

  // History
  history: {
    get: (userId: string) =>
      fetch(`${API_BASE_URL}/api/history/${userId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` }
      }).then(r => r.json()),

    delete: (recordId: string) =>
      fetch(`${API_BASE_URL}/api/history/${recordId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` }
      }).then(r => r.json())
  },

  // Verification
  verification: {
    verify: (pin: string) =>
      fetch(`${API_BASE_URL}/api/verification/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("access_token")}`
        },
        body: JSON.stringify({ pin })
      }).then(r => r.json()),

    authorize: (recordId: string, doctorId: string, doctorEmail: string) =>
      fetch(`${API_BASE_URL}/api/verification/authorize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("access_token")}`
        },
        body: JSON.stringify({ record_id: recordId, doctor_id: doctorId, doctor_email: doctorEmail })
      }).then(r => r.json())
  },

  // PDF
  pdf: {
    download: (recordId: string) =>
      fetch(`${API_BASE_URL}/api/pdf/download/${recordId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("access_token")}` }
      })
  }
};
```

Then use throughout frontend:
```typescript
import { api } from "@/services/api";

// Usage example:
const data = await api.auth.login("doctor@hospital.com", "password");
const history = await api.history.get(userId);
```

---

## Debugging Workflow

### Step 1: Check Backend is Running
```bash
# Terminal 1: Run backend
cd backend
python -m venv venv
.\venv\Scripts\Activate
pip install -r requirements.txt
python main.py
# Should show: http://127.0.0.1:8000
```

### Step 2: Verify Backend Works
```bash
# Terminal 2: Test endpoint
curl http://localhost:8000/
# Should return: {"message": "Welcome to MedScribe API", "docs_url": "/docs"}

# Or visit in browser:
http://localhost:8000/docs
# (You'll see auto-generated Swagger UI of all endpoints)
```

### Step 3: Check Frontend Configuration
- ✅ Frontend should point to: `http://localhost:8000` (adjust port if different)
- ❌ NOT: `http://localhost:3000` (that's the frontend port)
- ❌ NOT: `http://localhost:5173` (Vite dev server)

### Step 4: Test Flow End-to-End
1. **Open DevTools Network tab** (F12)
2. **Go to Login page**, enter test credentials
3. **Click Sign In** button
4. **Watch Network tab** → you should see:
   - ✅ `POST /api/auth/login` → `200 OK`
   - ✅ Response contains `access_token` and `user`
5. **Check LocalStorage** → `access_token` should be saved
6. **Check URL** → should navigate to `/dashboard`

### Step 5: Validate Data Flow
For each page:
1. **Check Network tab** for API calls
2. **Check Console** for errors
3. **Check Response tab** in Network tools for data structure
4. **Check UI** → data should appear on page

---

## Common Issues & Solutions

| Issue | Symptom | Root Cause | Solution |
|-------|---------|-----------|----------|
| Frontend not calling API | Network tab empty | Code paths don't have fetch/axios | Wire up API calls using api.ts service |
| 404 errors | Request fails | Wrong endpoint URL | Check endpoint name matches backend router |
| 401 Unauthorized | Auth errors | Missing/invalid token | Add `Authorization: Bearer {token}` header |
| CORS errors | Browser blocks request | Origin mismatch | Update backend CORS or use proxy |
| Slow responses | Page hangs | Background job processing | Poll status endpoint with interval |
| Wrong PIN accepted | Auth logic wrong | Frontend uses "1234", backend expects "0000" | Update frontend to use correct PIN "0000" |
| Empty summary data | Page shows nothing | Backend didn't process yet | Implement polling for status changes |

---

## Environment Configuration

### Backend (Already Set)
```python
# backend/config/settings.py
api_host = "0.0.0.0"
api_port = 8000
jwt_secret_key = "your-secret-key"
jwt_algorithm = "HS256"
jwt_access_token_expire_minutes = 30
firebase_credentials_path = "config/firebase_credentials.json"
```

### Frontend (TODO - Create or Update)
Create file: `src/config/api.ts`

```typescript
// Development
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

// Production
if (process.env.NODE_ENV === "production") {
  // Use deployed backend URL
  const API_BASE_URL = "https://api.medscribe.com"; // Replace with actual URL
}

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  ENDPOINTS: {
    AUTH: "/api/auth",
    AUDIO: "/api/audio",
    SUMMARY: "/api/summary",
    HISTORY: "/api/history",
    VERIFICATION: "/api/verification",
    PDF: "/api/pdf"
  },
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3
};
```

---

## Monitoring & Logging

### Backend Logging
The backend uses a logger at `backend/utils/logger.py`:
```python
app_logger.info(f"Processing record {record_id}")
app_logger.error(f"Error: {exception}")
```

Check backend logs in terminal for issues.

### Frontend Logging
Add logging to track API calls:
```typescript
const handleLogin = async () => {
  console.log("🔄 Attempting login...");
  try {
    const response = await api.auth.login(email, password);
    console.log("✅ Login successful:", response);
    localStorage.setItem("access_token", response.access_token);
    console.log("💾 Token stored");
  } catch (error) {
    console.error("❌ Login failed:", error);
  }
};
```

---

## Next Steps

### Priority 1: Wire API Integration
- [ ] Create `src/services/api.ts` with all endpoints
- [ ] Update LoginPage to call `/api/auth/login`
- [ ] Update SignupPage to call `/api/auth/signup`
- [ ] Update RecordPage to call `/api/audio/upload` and poll status
- [ ] Store access_token in localStorage after auth

### Priority 2: Implement Status Polling
- [ ] RecordPage should poll `/api/summary/status/{recordId}` every 2-5 seconds
- [ ] Update UI as status progresses: uploading → transcribing → generating → completed
- [ ] Fetch full summary when status = "completed"

### Priority 3: Add Error Handling
- [ ] Wrap all API calls in try-catch
- [ ] Display error messages to user
- [ ] Implement retry logic for failed requests
- [ ] Handle token expiration and refresh

### Priority 4: Authentication Flow
- [ ] Add token refresh endpoint to backend
- [ ] Implement "Remember Me" functionality
- [ ] Add logout handling
- [ ] Protect routes requiring auth

### Priority 5: State Management
- [ ] Consider using React Context or Zustand for global state
- [ ] Store current user, access_token
- [ ] Track current record being processed

---

## Additional Resources

- Backend API Docs (Auto-generated): `http://localhost:8000/docs`
- FastAPI Docs: https://fastapi.tiangolo.com/
- React Fetch API: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- Browser DevTools: https://developer.chrome.com/docs/devtools/

---

**Last Check**: This guide reflects the state as of April 3, 2026. Backend is fully functional but frontend has NOT been connected yet.
