// ==========================================
// MedScribe API Communication Tester
// ==========================================
// 
// HOW TO USE:
// 1. Open this file in your browser's Developer Tools Console
// 2. Copy the entire code below
// 3. Paste into Console tab (F12)
// 4. Run the tests one section at a time
// 
// ==========================================

const API_BASE = "http://localhost:8000";

// ==========================================
// 1. TEST AUTH - SIGNUP
// ==========================================
async function testSignup() {
  console.log("🔄 Testing Signup...");
  try {
    const response = await fetch(`${API_BASE}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `test${Date.now()}@test.com`,
        password: "testpass123",
        name: "Dr. Test User",
        role: "doctor",
        plan: "free"
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log("✅ Signup SUCCESS");
      console.log("Response:", data);
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_id", data.user.user_id);
      localStorage.setItem("test_email", data.user.email);
      console.log("💾 Token saved to localStorage");
      return data;
    } else {
      console.error("❌ Signup FAILED");
      console.error("Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Signup ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 2. TEST AUTH - LOGIN
// ==========================================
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
      console.log("Response:", data);
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_id", data.user.user_id);
      console.log("💾 Token saved");
      return data;
    } else {
      console.error("❌ Login FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Login ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 3. TEST AUDIO UPLOAD
// ==========================================
async function testAudioUpload() {
  console.log("🔄 Testing Audio Upload...");
  
  const token = localStorage.getItem("access_token");
  const userId = localStorage.getItem("user_id");
  
  if (!token || !userId) {
    console.error("❌ Missing token or user_id. Run testSignup() or testLogin() first.");
    return null;
  }

  try {
    // Create a dummy audio file for testing
    const audioBlob = new Blob(["dummy audio"], { type: "audio/mp3" });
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
      console.log("Response:", data);
      localStorage.setItem("record_id", data.record_id);
      console.log("💾 Record ID saved:", data.record_id);
      return data;
    } else {
      console.error("❌ Audio Upload FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Audio Upload ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 4. TEST SUMMARY STATUS (ONCE)
// ==========================================
async function testSummaryStatus() {
  console.log("🔄 Testing Summary Status...");
  
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  
  if (!token || !recordId) {
    console.error("❌ Missing token or record_id. Run testAudioUpload() first.");
    return null;
  }

  try {
    const response = await fetch(`${API_BASE}/api/summary/status/${recordId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log("✅ Summary Status retrieved");
      console.log("Status:", data.status);
      return data;
    } else {
      console.error("❌ Status retrieval FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Status retrieval ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 5. TEST SUMMARY STATUS POLLING (CONTINUOUS)
// ==========================================
let statusPoll;

function testSummaryStatusPolling(intervalMs = 2000, maxAttempts = 15) {
  console.log("🔄 Starting Summary Status Polling every", intervalMs, "ms...");
  
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  
  if (!token || !recordId) {
    console.error("❌ Missing token or record_id");
    return;
  }

  let attempts = 0;
  const pollFn = async () => {
    attempts++;
    try {
      const response = await fetch(`${API_BASE}/api/summary/status/${recordId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      const data = await response.json();
      const now = new Date().toLocaleTimeString();
      
      if (response.ok) {
        console.log(`[${now}] Status: ${data.status} (Attempt ${attempts}/${maxAttempts})`);
        
        if (data.status === "completed" || attempts >= maxAttempts) {
          clearInterval(statusPoll);
          console.log("✅ Polling stopped");
        }
      } else {
        console.error(`[${now}] ERROR - Status ${response.status}`);
      }
    } catch (error) {
      console.error("Polling ERROR:", error.message);
      clearInterval(statusPoll);
    }
  };

  statusPoll = setInterval(pollFn, intervalMs);
  pollFn(); // Run immediately first
}

// Stop polling manually:
function stopStatusPolling() {
  if (statusPoll) {
    clearInterval(statusPoll);
    console.log("⏹️ Polling stopped");
  }
}

// ==========================================
// 6. TEST SUMMARY GET (AFTER COMPLETED)
// ==========================================
async function testGetSummary() {
  console.log("🔄 Testing Get Summary...");
  
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  
  if (!token || !recordId) {
    console.error("❌ Missing token or record_id");
    return null;
  }

  try {
    const response = await fetch(`${API_BASE}/api/summary/${recordId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log("✅ Summary GET SUCCESS");
      console.log("Full Record:", data);
      console.log("Transcription:", data.transcription?.substring(0, 200) + "...");
      console.log("General Summary:", data.general_summary);
      console.log("Clinical Summary:", data.clinical_summary);
      console.log("Technical Summary:", data.technical_summary);
      return data;
    } else {
      console.error("❌ Summary GET FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Summary GET ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 7. TEST VERIFICATION - PIN
// ==========================================
async function testVerifyPin(pin = "0000") {
  console.log("🔄 Testing PIN Verification with PIN:", pin);
  
  const token = localStorage.getItem("access_token");
  
  if (!token) {
    console.error("❌ Missing token");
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
      console.log("✅ PIN Verification SUCCESS");
      console.log("Response:", data);
      return data;
    } else {
      console.error("❌ PIN Verification FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ PIN Verification ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 8. TEST AUTHORIZATION
// ==========================================
async function testAuthorize() {
  console.log("🔄 Testing Authorization...");
  
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  const userId = localStorage.getItem("user_id");
  const email = localStorage.getItem("test_email");
  
  if (!token || !recordId || !userId) {
    console.error("❌ Missing token, record_id, or user_id");
    return null;
  }

  try {
    const response = await fetch(`${API_BASE}/api/verification/authorize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        record_id: recordId,
        doctor_id: userId,
        doctor_email: email || "doctor@hospital.com"
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log("✅ Authorization SUCCESS");
      console.log("Response:", data);
      console.log("ℹ️ Backend is now processing PDF generation and email sending");
      return data;
    } else {
      console.error("❌ Authorization FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Authorization ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 9. TEST HISTORY GET
// ==========================================
async function testGetHistory() {
  console.log("🔄 Testing Get History...");
  
  const token = localStorage.getItem("access_token");
  const userId = localStorage.getItem("user_id");
  
  if (!token || !userId) {
    console.error("❌ Missing token or user_id");
    return null;
  }

  try {
    const response = await fetch(`${API_BASE}/api/history/${userId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log("✅ History GET SUCCESS");
      console.log(`Found ${data.length} records`);
      console.log("Records:", data);
      return data;
    } else {
      console.error("❌ History GET FAILED - Status:", response.status);
      console.error("Error:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ History GET ERROR:", error.message);
    return null;
  }
}

// ==========================================
// 10. TEST PDF DOWNLOAD
// ==========================================
async function testDownloadPdf() {
  console.log("🔄 Testing PDF Download...");
  
  const token = localStorage.getItem("access_token");
  const recordId = localStorage.getItem("record_id");
  
  if (!token || !recordId) {
    console.error("❌ Missing token or record_id");
    return null;
  }

  try {
    const response = await fetch(`${API_BASE}/api/pdf/download/${recordId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });

    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Record_${recordId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      console.log("✅ PDF Download SUCCESS");
      return blob;
    } else {
      console.error("❌ PDF Download FAILED - Status:", response.status);
      const text = await response.text();
      console.error("Error:", text);
      return null;
    }
  } catch (error) {
    console.error("❌ PDF Download ERROR:", error.message);
    return null;
  }
}

// ==========================================
// FULL END-TO-END TEST
// ==========================================
async function testFullFlow() {
  console.log("\n\n");
  console.log("═══════════════════════════════════════════════");
  console.log("   STARTING FULL END-TO-END API TEST");
  console.log("═══════════════════════════════════════════════\n");

  console.log("STEP 1: Signup");
  const signupResult = await testSignup();
  if (!signupResult) {
    console.error("❌ Signup failed, stopping test");
    return;
  }
  
  const testEmail = localStorage.getItem("test_email");
  await new Promise(r => setTimeout(r, 1000));

  console.log("\nSTEP 2: Login");
  const loginResult = await testLogin(testEmail, "testpass123");
  if (!loginResult) {
    console.error("❌ Login failed, stopping test");
    return;
  }
  
  await new Promise(r => setTimeout(r, 1000));

  console.log("\nSTEP 3: Upload Audio");
  const uploadResult = await testAudioUpload();
  if (!uploadResult) {
    console.error("❌ Upload failed, stopping test");
    return;
  }
  
  await new Promise(r => setTimeout(r, 1000));

  console.log("\nSTEP 4: Check Initial Status");
  const statusResult = await testSummaryStatus();
  if (!statusResult) {
    console.error("❌ Status check failed");
  }

  console.log("\nSTEP 5: Start Polling (will run for ~30 seconds or until completed)");
  testSummaryStatusPolling(2000, 15);
  
  console.log("\n✅ Full test initialized!");
  console.log("Polling will continue in background...");
  console.log("Once status = 'completed', run:");
  console.log("  - testGetSummary() to view generated summaries");
  console.log("  - testVerifyPin() to verify PIN");
  console.log("  - testAuthorize() to authorize");
  console.log("  - testDownloadPdf() to download");
}

// ==========================================
// HELPER: View Stored Data
// ==========================================
function showStoredData() {
  console.log("📦 Stored in LocalStorage:");
  console.log({
    access_token: localStorage.getItem("access_token")?.slice(0, 20) + "...",
    user_id: localStorage.getItem("user_id"),
    record_id: localStorage.getItem("record_id"),
    test_email: localStorage.getItem("test_email")
  });
}

// ==========================================
// HELPER: Clear Test Data
// ==========================================
function clearTestData() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user_id");
  localStorage.removeItem("record_id");
  localStorage.removeItem("test_email");
  stopStatusPolling();
  console.log("✅ Test data cleared");
}

// ==========================================
// QUICK START GUIDE
// ==========================================
console.log(`
╔═══════════════════════════════════════════════════════════════╗
║  MedScribe API Communication Test Suite Loaded               ║
║  Ready to test frontend-backend communication!               ║
╚═══════════════════════════════════════════════════════════════╝

⚡ QUICK START:

Run this to test everything at once:
  → testFullFlow()

Or test step-by-step:
  1. testSignup()           (creates new account + logs in)
  2. testAudioUpload()      (simulates audio upload)
  3. testStatusPolling()    (polls status every 2s for 30s)
  4. testGetSummary()       (gets full summary when ready)
  5. testVerifyPin()        (verifies PIN "0000")
  6. testAuthorize()        (authorizes record)
  7. testDownloadPdf()      (downloads PDF)

Single endpoint tests:
  - testLogin(email, password)
  - testSummaryStatus()
  - testGetHistory()

Utilities:
  - showStoredData()        (see saved tokens)
  - clearTestData()         (reset everything)
  - stopStatusPolling()     (stop polling manually)

💡 TIPS:
- Each test saves tokens/IDs to localStorage for next step
- Run testFullFlow() to see everything
- Check browser console for detailed output
- Network tab shows actual HTTP requests
- API Base: ${API_BASE}

🎯 SUCCESS when you see ✅ markers and data displayed!
`);

