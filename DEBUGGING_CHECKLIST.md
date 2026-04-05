# Frontend-Backend Communication Debugging Checklist

Use this checklist to verify and troubleshoot frontend-backend communication.

---

## 🟢 Pre-Flight Checks (Do These First)

- [ ] **Backend is running**
  - Check: Terminal shows `Application startup complete`
  - Run: `python main.py` in backend folder
  - Should see: `Started server process` on port 8000

- [ ] **Frontend is running**
  - Check: Browser shows app at `http://localhost:5173` or `http://localhost:3000`
  - Run: `npm run dev` in project root
  - Should see: No build errors in terminal

- [ ] **No port conflicts**
  - Backend needs port **8000**
  - Frontend needs port **5173** (Vite) or **3000** (if using Create React App)
  - Run: `netstat -ano | findstr :8000` (check if 8000 is in use)

- [ ] **Network access allowed**
  - Backend CORS already allows all origins: `allow_origins=["*"]`
  - Firewall isn't blocking localhost traffic

---

## 🔴 Endpoint Verification (Test Each One)

### Using Browser Developer Tools (F12)

#### ✅ Test 1: Auth Signup
**Expected**: ✅ 200 OK response with access_token

```
Steps:
1. Open DevTools (F12) → Network tab
2. Go to Signup page
3. Fill form with test data:
   - Name: Dr. Test
   - Email: test@test.com
   - Password: testpass123
4. Click Sign Up button
5. Watch Network tab

Expected Result:
- 🟢 POST request appears: POST /api/auth/signup
- Status: 200 (OK) [Green]
- Response tab shows:
  {
    "access_token": "eyJ0eXAi...",
    "user": { "user_id": "...", "email": "test@test.com", ... }
  }

If NOT working:
❌ No request appears: Frontend not calling API (wire it up)
❌ 404 Not Found: Backend routing issue (check url)
❌ 500 Server Error: Backend exception (check backend logs)
❌ CORS error in console: Origin blocked (update CORS settings)
```

#### ✅ Test 2: Auth Login
**Expected**: ✅ 200 OK response with access_token

```
Steps:
1. Open DevTools (F12) → Network tab
2. Go to Login page
3. Fill form with:
   - Email: test@test.com (from signup)
   - Password: testpass123
4. Click Sign In button
5. Watch Network tab

Expected Result:
- 🟢 POST request appears: POST /api/auth/login
- Status: 200 (OK)
- Response has access_token
- You're redirected to /dashboard
- Check LocalStorage (DevTools → Application → Local Storage)
  Should contain: "access_token" key

If NOT working - Follow Test 1 troubleshooting
```

#### ✅ Test 3: Audio Upload
**Expected**: ✅ 200 OK response with record_id

```
Prerequisites:
- You must be logged in (have valid access_token)
- Have an audio file ready (or use dummy data)

Steps:
1. Open DevTools (F12) → Network tab → Filter to XHR
2. Go to Record page
3. Try to upload audio (or trigger upload mechanism)
4. Watch Network tab

Expected Result:
- 🟢 POST request appears: POST /api/audio/upload
- Status: 200 (OK)
- Response shows:
  {
    "record_id": "550e8400-e29b-41d4-a7...",
    "message": "Audio successfully uploaded and queued for processing",
    "status": "uploading"
  }

If NOT working:
❌ 401 Unauthorized: Missing or invalid token
   Fix: Ensure you're logged in and token is in localStorage
❌ 400 Bad Request: Multipart form data wrong
   Check: file, user_id, doctor_id parameters are correct
❌ 404 Not Found: Frontend calling wrong endpoint
   Fix: Check URL matches /api/audio/upload
```

#### ✅ Test 4: Summary Status Polling
**Expected**: ✅ Status changes as background job progresses

```
Prerequisites:
- You must have uploaded an audio file (Test 3)
- Have the record_id from upload response

Steps:
1. Open DevTools → Network tab
2. Make repeated requests to: /api/summary/status/{record_id}
3. Watch status change over time

How to test manually (using Browser Console):
```javascript
// In DevTools Console (F12 → Console tab), paste this:
const recordId = "550e8400-e29b-41d4-a7..."; // Use your record_id
const token = localStorage.getItem("access_token");

// Check status once:
fetch(`http://localhost:8000/api/summary/status/${recordId}`, {
  headers: { "Authorization": `Bearer ${token}` }
})
.then(r => r.json())
.then(data => console.log("👉 Current Status:", data.status));

// Check status every 2 seconds:
const interval = setInterval(() => {
  fetch(`http://localhost:8000/api/summary/status/${recordId}`, {
    headers: { "Authorization": `Bearer ${token}` }
  })
  .then(r => r.json())
  .then(data => console.log(new Date().toLocaleTimeString(), "Status:", data.status));
}, 2000);

// Stop checking after 30 seconds:
setTimeout(() => clearInterval(interval), 30000);
```

Expected Result:
- Status progresses: uploading → transcribing → generating → completed
- Each poll returns updated status
- No 401/403 errors (auth working)

If NOT working:
❌ 404 Not Found: record_id wrong or doesn't exist
❌ 401 Unauthorized: Token not being sent in header
❌ Status stuck on "uploading": Backend job not running (check backend logs)
```

#### ✅ Test 5: Summary Retrieval
**Expected**: ✅ Full record object with transcription & summaries

```
Prerequisites:
- Status must be "completed" (from Test 4)
- Have the record_id

Steps:
1. In Browser Console, run:
```javascript
const recordId = "550e8400-e29b-41d4-a7..."; // Use your record_id
const token = localStorage.getItem("access_token");

fetch(`http://localhost:8000/api/summary/${recordId}`, {
  headers: { "Authorization": `Bearer ${token}` }
})
.then(r => r.json())
.then(data => console.log("📄 Summary Data:", data));
```

Expected Result:
- Shows full record object with:
  - record_id
  - user_id
  - doctor_id
  - audio_url
  - transcription (full text)
  - general_summary
  - clinical_summary
  - technical_summary
  - status: "completed"

If NOT working:
❌ 404 Not Found: record doesn't exist
❌ Missing fields: Backend not generating summaries (check job logs)
```

#### ✅ Test 6: Verification PIN
**Expected**: ✅ Accepts PIN "0000" and returns success

```
Prerequisites:
- Be logged in with valid token

Steps:
1. In Browser Console, run:
```javascript
const token = localStorage.getItem("access_token");

fetch("http://localhost:8000/api/verification/verify", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({ pin: "0000" })
})
.then(r => r.json())
.then(data => console.log("✅ Verification Response:", data));
```

Expected Result:
- ✅ Pin "0000": { "message": "Verified", "status": "success" }
- ❌ Any other PIN: 401 Unauthorized error

Important Note:
⚠️ Current VerifyPage checks PIN "1234" but backend expects "0000"
   This is a MISMATCH that needs fixing
```

#### ✅ Test 7: Authorization
**Expected**: ✅ Locks summary and queues PDF/email

```
Prerequisites:
- Be logged in
- Have a completed record_id
- Have verified PIN

Steps:
1. In Browser Console, run:
```javascript
const token = localStorage.getItem("access_token");
const recordId = "550e8400-e29b-41d4-a7...";
const userId = "your_user_id"; // From login response

fetch("http://localhost:8000/api/verification/authorize", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({
    record_id: recordId,
    doctor_id: userId,
    doctor_email: "doctor@hospital.com"
  })
})
.then(r => r.json())
.then(data => console.log("✅ Authorization Response:", data));
```

Expected Result:
- {"message": "Authorization complete. PDF generation and email delivery queued."}
- Then check backend logs for PDF generation in progress

If NOT working:
❌ 400/404: record_id doesn't exist
❌ 401: Invalid token
```

#### ✅ Test 8: History Retrieval
**Expected**: ✅ Array of all records for user

```
Prerequisites:
- Be logged in
- Have at least one completed record

Steps:
1. In Browser Console, run:
```javascript
const token = localStorage.getItem("access_token");
const userId = "your_user_id"; // From login response

fetch(`http://localhost:8000/api/history/${userId}`, {
  headers: { "Authorization": `Bearer ${token}` }
})
.then(r => r.json())
.then(data => console.log("📜 History:", data));
```

Expected Result:
- Array of record objects
- Can be empty [] if no records yet
- Each record shows: record_id, user_id, status, created_at, etc.

If NOT working:
❌ 404: user_id doesn't exist
❌ 401: Invalid token
```

#### ✅ Test 9: PDF Download
**Expected**: ✅ PDF file binary returned

```
Prerequisites:
- Record authorized (from Test 7)

Steps:
1. In Browser, visit directly:
   http://localhost:8000/api/pdf/download/{record_id}
   
   Replace {record_id} with actual ID

2. Or in Console:
```javascript
const recordId = "550e8400-e29b-41d4-a7...";
const token = localStorage.getItem("access_token");

fetch(`http://localhost:8000/api/pdf/download/${recordId}`, {
  headers: { "Authorization": `Bearer ${token}` }
})
.then(r => r.blob())
.then(blob => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Record_${recordId}.pdf`;
  a.click();
  console.log("✅ PDF downloaded!");
});
```

Expected Result:
- PDF file downloads
- Filename: Record_{record_id}.pdf
- Contains: transcription & summaries formatted as PDF

If NOT working:
❌ 404: PDF doesn't exist (record not authorized yet)
❌ 500: PDF generation failed (check backend logs)
```

---

## 🔍 Component-by-Component Testing

### RecordPage Verification

```
Expected Flow:
1. Click Mic button → Backend receives audio upload
2. UI shows "uploading" → Status polling active
3. UI transitions to "transcribing" → Status is "transcribing"
4. UI transitions to "generating" → Status is "generating"
5. UI shows "done" with checkmark → Status is "completed"
6. Auto-navigate to summary page

Debugging:
- Check Network tab for all requests
- Verify record_id returned from upload
- Confirm polling is happening (/api/summary/status calls)
- Validate token is being sent in Authorization header
- Watch backend logs for job progress
```

### SummaryPage Verification

```
Expected:
1. Page loads with Patient info (from URL params or state)
2. Three tabs visible: General, Clinical, Technical
3. Click each tab → Shows correct summary text
4. Free plan users see Lock icon on Clinical/Technical tabs
5. "Verify & Authorize" button is clickable

Debugging:
- Open with ?recordId=xxx in URL
- Watch Network tab for /api/summary/{recordId} call
- Check response has all three summary fields
- Verify data appears on page
```

### VerifyPage Verification

```
Expected:
1. Shows three summary boxes (editable if clicked "Edit Summary")
2. Checkbox to confirm accuracy
3. After checking: PIN input appears
4. Enter PIN "0000" (NOT "1234" ❌)
5. Click Verify → Shows "Verified / Authorized" badge
6. Backend queues PDF + Email

Current Bug:
⚠️ Frontend checks PIN "1234" but backend expects "0000"
   = Frontend validation passes, backend would reject
   Fix: Change PIN to "0000" in VerifyPage

Debugging:
- Try PIN "0000" directly via browser console test
- Watch Network for /api/verification/verify request
- Check response status is 200 OK
```

### HistoryPage Verification

```
Expected:
1. Page loads and fetches GET /api/history/{userId}
2. Shows table of all user's records
3. Can search, filter by status
4. Can delete records
5. Can view individual records

Current Issue:
❌ allSessions = [] (hardcoded empty)
   = No records displayed, comment says "Waiting for real data"

Debugging:
- Create and complete a few records first
- Watch Network for /api/history/{userId} call
- Check response contains records array
- Verify table populates with data
```

---

## 🛠️ Common Fixes During Testing

### Fix 1: Backend Not Running
```bash
# In backend folder:
cd backend
python -m venv venv
.\venv\Scripts\Activate  # Windows
python main.py
# Should see: Uvicorn running on http://0.0.0.0:8000
```

### Fix 2: Python Dependencies Missing
```bash
cd backend
pip install -r requirements.txt
# Then: python main.py
```

### Fix 3: Firebase Credentials Missing
```bash
# Check file exists:
backend/config/firebase_credentials.json
# If missing: Get from Firebase Console and save it there
```

### Fix 4: Frontend API URL Wrong
```typescript
// src/services/api.ts (or wherever you define API calls)
// Should be:
const API_BASE_URL = "http://localhost:8000";
// NOT: "http://localhost:3000" (that's frontend)
// NOT: "http://localhost:5173" (that's Vite dev server)
```

### Fix 5: Token Not Being Sent
```typescript
// ✅ Correct:
fetch(url, {
  headers: {
    "Authorization": `Bearer ${localStorage.getItem("access_token")}`
  }
})

// ❌ Wrong (missing authorization):
fetch(url, {
  headers: {}
})
```

### Fix 6: PIN Mismatch
```typescript
// ❌ Current (VerifyPage):
if (pin === "1234") { ... }

// ✅ Should be:
if (pin === "0000") { ... }

// Backend in verification.py:
if req.pin == "0000": # Backend expects this
```

### Fix 7: CORS Errors
```
Error in console: "Access to XMLHttpRequest blocked by CORS policy"

Cause: Origin not allowed

Solution (if still having issues):
Update backend/main.py:
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 📊 Testing Workflow Summary

### Workflow for Complete End-to-End Test

```
1. START ✅ Pre-flight checks
   ↓
2. Backend running? ✅ (port 8000, no errors)
   ↓
3. Frontend running? ✅ (port 5173 or 3000, no errors)
   ↓
4. Test Auth Flow
   → Signup (Test 1) ✅
   → Login (Test 2) ✅
   → Token saved to LocalStorage ✅
   ↓
5. Test Recording Flow
   → Upload audio (Test 3) ✅
   → Record_id returned ✅
   → Poll status (Test 4) ✅
   → Status changes: uploading → transcribing → generating → completed ✅
   → Get full summary (Test 5) ✅
   ↓
6. Test Verification Flow
   → Verify PIN "0000" (Test 6) ✅
   → Authorize record (Test 7) ✅
   → Backend queues PDF + Email ✅
   ↓
7. Test Utility Endpoints
   → Fetch history (Test 8) ✅
   → Download PDF (Test 9) ✅
   ↓
8. ✅ All tests passing = Full communication working!
```

---

## 📝 Troubleshooting Template

Use this for each failed test:

```
Failed Test: [Test Name]

Expected: [What should happen]
Actual: [What actually happened]

Network Evidence:
- Request URL: [copy from Network tab]
- Method: [GET/POST/etc]
- Status: [200/404/500/other]
- Response: [paste response body]

Console Errors: [paste any errors]

hypothesis: [what do you think is wrong]

Next Steps: [what to check]
```

---

## 🎯 Success Criteria

✅ **All API communication is working when:**
1. Every frontend action triggers corresponding backend API call (visible in Network tab)
2. Every backend response is valid JSON with expected fields
3. No 404/401/CORS errors in Network tab
4. Status codes are 200 for successful operations
5. UI updates match the data returned from backend
6. No hanging/infinite loading states
7. Error messages display when backend returns errors
8. Token is properly stored and sent with each request

---

**Last Update**: April 3, 2026  
**Created For**: Complete API Communication Verification
