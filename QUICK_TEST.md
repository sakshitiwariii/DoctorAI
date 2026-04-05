# 🚀 Quick Start: Test Your API

## **In 5 Minutes**

### Step 1: Make Sure Servers Are Running
```bash
# Terminal 1: Backend
cd backend
python main.py
# Should show: Uvicorn running on http://0.0.0.0:8000

# Terminal 2: Frontend (from project root)
npm run dev
# Should show: Local: http://localhost:5173
```

### Step 2: Open Browser Console
1. Go to http://localhost:5173 in browser
2. Press `F12` (or Right-Click → Inspect)
3. Click **Console** tab

### Step 3: Paste & Run Test Script

Copy Everything below the `---` and paste into console. Then run:

```javascript
testFullFlow()
```

Watch the console output. Green ✅ = working, Red ❌ = broken.

---

```javascript
// ========== COPY FROM HERE ==========

const API_BASE = "http://localhost:8000";

async function testSignup() {
  console.log("🔄 Testing Signup...");
  try {
    const response = await fetch(`${API_BASE}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `test${Date.now()}@test.com`,
        password: "testpass123",
        name: "Dr. Test",
        role: "doctor",
        plan: "free"
      })
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ Signup SUCCESS");
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_id", data.user.user_id);
      localStorage.setItem("test_email", data.user.email);
      return data;
    } else {
      console.error("❌ Signup FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Signup ERROR:", error.message);
    return null;
  }
}

async function testLogin(email, password) {
  console.log("🔄 Testing Login...");
  try {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ Login SUCCESS");
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_id", data.user.user_id);
      return data;
    } else {
      console.error("❌ Login FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Login ERROR:", error.message);
    return null;
  }
}

async function testAudioUpload() {
  console.log("🔄 Testing Audio Upload...");
  const token = localStorage.getItem("access_token");
  const userId = localStorage.getItem("user_id");
  if (!token || !userId) {
    console.error("❌ No token/user - run testSignup first");
    return null;
  }
  try {
    const audioBlob = new Blob(["dummy"], { type: "audio/mp3" });
    const formData = new FormData();
    formData.append("file", audioBlob, "test.mp3");
    formData.append("user_id", userId);
    formData.append("doctor_id", userId);
    const response = await fetch(`${API_BASE}/api/audio/upload`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` },
      body: formData
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ Audio Upload SUCCESS");
      localStorage.setItem("record_id", data.record_id);
      return data;
    } else {
      console.error("❌ Audio Upload FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Audio Upload ERROR:", error.message);
    return null;
  }
}

async function testSummaryStatus() {
  console.log("🔄 Testing Summary Status...");
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  if (!token || !recordId) {
    console.error("❌ No token/recordId");
    return null;
  }
  try {
    const response = await fetch(`${API_BASE}/api/summary/status/${recordId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ Status CHECK SUCCESS - Status:", data.status);
      return data;
    } else {
      console.error("❌ Status CHECK FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Status CHECK ERROR:", error.message);
    return null;
  }
}

function startPolling(intervalMs = 2000) {
  console.log("🔄 Starting Status Polling...");
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  if (!token || !recordId) {
    console.error("❌ No token/recordId");
    return;
  }
  
  window.pollInterval = setInterval(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/summary/status/${recordId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      const now = new Date().toLocaleTimeString();
      if (response.ok) {
        console.log(`[${now}] Status: ${data.status}`);
        if (data.status === "completed") {
          clearInterval(window.pollInterval);
          console.log("✅ Processing COMPLETED! Run: testGetSummary()");
        }
      }
    } catch (error) {
      console.error("Polling ERROR:", error);
    }
  }, intervalMs);
}

async function testGetSummary() {
  console.log("🔄 Fetching Summary...");
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  if (!token || !recordId) {
    console.error("❌ No token/recordId");
    return null;
  }
  try {
    const response = await fetch(`${API_BASE}/api/summary/${recordId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ Summary RETRIEVED:");
      console.log("  Status:", data.status);
      console.log("  Transcription:", data.transcription?.substring(0, 100));
      console.log("  General:", data.general_summary?.substring(0, 100));
      return data;
    } else {
      console.error("❌ Summary FETCH FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Summary FETCH ERROR:", error.message);
    return null;
  }
}

async function testVerifyPin(pin = "0000") {
  console.log(`🔄 Verifying PIN: ${pin}...`);
  const token = localStorage.getItem("access_token");
  if (!token) {
    console.error("❌ No token");
    return null;
  }
  try {
    const response = await fetch(`${API_BASE}/api/verification/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ pin })
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ PIN VERIFIED");
      return data;
    } else {
      console.error("❌ PIN VERIFICATION FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ PIN ERROR:", error.message);
    return null;
  }
}

async function testGetHistory() {
  console.log("🔄 Fetching History...");
  const token = localStorage.getItem("access_token");
  const userId = localStorage.getItem("user_id");
  if (!token || !userId) {
    console.error("❌ No token/userId");
    return null;
  }
  try {
    const response = await fetch(`${API_BASE}/api/history/${userId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      console.log("✅ History RETRIEVED - Found", data.length, "records");
      console.log(data);
      return data;
    } else {
      console.error("❌ History FETCH FAILED:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ History ERROR:", error.message);
    return null;
  }
}

async function testFullFlow() {
  console.log("\n════════════════════════════════════════════");
  console.log("   FULL END-TO-END API TEST");
  console.log("════════════════════════════════════════════\n");

  console.log("\n→ STEP 1: Signup");
  let result = await testSignup();
  if (!result) return;
  await new Promise(r => setTimeout(r, 1000));

  const email = localStorage.getItem("test_email");
  console.log("\n→ STEP 2: Login with", email);
  result = await testLogin(email, "testpass123");
  if (!result) return;
  await new Promise(r => setTimeout(r, 1000));

  console.log("\n→ STEP 3: Upload Audio");
  result = await testAudioUpload();
  if (!result) return;
  await new Promise(r => setTimeout(r, 1000));

  console.log("\n→ STEP 4: Check Initial Status");
  result = await testSummaryStatus();
  if (!result) return;

  console.log("\n→ STEP 5: Start Polling Status (check every 2s)");
  console.log("   Note: Recording takes time. Will poll for ~15 attempts.");
  console.log("   Once 'completed', run: testGetSummary()");
  startPolling(2000);

  console.log("\n✅ Test sequence started!");
  console.log("\nWhen status = 'completed', run these:");
  console.log("  - testGetSummary()");
  console.log("  - testVerifyPin()");
  console.log("  - testGetHistory()");
}

// ========== COPY TO HERE ==========
```

## What the Test Does

| Step | Endpoint | Should | Result |
|------|----------|--------|--------|
| 1 | POST /api/auth/signup | Create account | ✅ or ❌ |
| 2 | POST /api/auth/login | Login | ✅ or ❌ |
| 3 | POST /api/audio/upload | Upload audio | ✅ or ❌ |
| 4 | GET /api/summary/status | Poll status | ✅ or ❌ |
| 5 | GET /api/summary | Get full summary | ✅ or ❌ |

## What Good Output Looks Like

```
════════════════════════════════════════════
   FULL END-TO-END API TEST
════════════════════════════════════════════

→ STEP 1: Signup
🔄 Testing Signup...
✅ Signup SUCCESS
💾 Token saved to localStorage

→ STEP 2: Login
🔄 Testing Login...
✅ Login SUCCESS

→ STEP 3: Upload Audio
🔄 Testing Audio Upload...
✅ Audio Upload SUCCESS
💾 Record ID saved: 550e8400-e29b-41d4-a7...

→ STEP 4: Check Initial Status
🔄 Testing Summary Status...
✅ Status CHECK SUCCESS - Status: uploading

→ STEP 5: Start Polling Status
🔄 Starting Status Polling...
[14:30:05] Status: uploading
[14:30:07] Status: transcribing
[14:30:09] Status: generating
[14:30:11] Status: completed
✅ Processing COMPLETED! Run: testGetSummary()
```

## What Bad Output Looks Like

```
❌ Signup FAILED
GET http://localhost:8000/api/auth/signup 404 Not Found
```
= Backend endpoint wrong or backend not running

---

## More Detailed Tests

Once basic test works, run individual tests:

```javascript
// Test individual functions:
testSignup()           // Create account
testLogin(email, pwd)  // Login
testAudioUpload()      // Upload audio
testSummaryStatus()    // Check status once
startPolling()         // Poll status every 2s
testGetSummary()       // Get full summary
testVerifyPin()        // Verify PIN "0000"
testGetHistory()       // Get all records
```

---

## Troubleshooting

### Backend not running?
```bash
cd backend
python main.py
# Should show: Uvicorn running on http://0.0.0.0:8000
```

### Getting "Cannot find module"?
```bash
cd backend
pip install -r requirements.txt
```

### 401 Unauthorized?
= Token not set. Run signup first to get token.

### 404 Not Found?
= Backend not running or endpoint wrong.

### CORS error in console?
= Background tab, should be ok. Backend allows all origins.

---

## Success = When You See ✅ Markers

Each ✅ means that part of the system is working.

- ✅ Signup = User auth working
- ✅ Login = Authentication working  
- ✅ Upload = File handling working
- ✅ Status = Background job started
- ✅ Summary = AI processing completed
- ✅ History = Database retrieval working

**All ✅ = Frontend and Backend are communicating perfectly!** 🎉

---

## Files to Read After Testing

1. **`FRONTEND_BACKEND_STATUS_REPORT.md`** - Current state overview
2. **`API_COMMUNICATION_GUIDE.md`** - Complete integration guide  
3. **`DEBUGGING_CHECKLIST.md`** - Step-by-step debugging

---

**Ready to test?** Copy the script above and run `testFullFlow()` now! 🚀
