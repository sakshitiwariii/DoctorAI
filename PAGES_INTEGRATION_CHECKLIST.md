# Pages Integration Checklist

**Status**: LoginPage ✅ Complete | 5 Pages Pending

---

## 1. ✅ LoginPage (COMPLETE)

**File**: `src/pages/LoginPage.tsx`

**Status**: ✅ Complete - API integrated and tested

**Changes Made**:
- ✅ Import `useAuth` hook from `@/contexts/AuthContext`
- ✅ Import `useState` for email/password
- ✅ Add state management for form inputs
- ✅ Call `login()` from `useAuth()` on form submit
- ✅ Display error messages from auth context
- ✅ Show loading state during request
- ✅ Disable inputs during submission
- ✅ Navigate to `/dashboard` on success

**Current Code**:
```typescript
const { login, isLoading, error } = useAuth();
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    await login(email, password);
    navigate("/dashboard");
  } catch (err) {
    // Error handled by useAuth
  }
};
```

**Testing**: 
```
Test credentials:
- Email: doctor@hospital.com
- Password: password123
```

---

## 2. 🔴 SignupPage (PENDING)

**File**: `src/pages/SignupPage.tsx`

**Requirements**:
- [ ] Import `useAuth` hook
- [ ] Import `useState` for form fields
- [ ] Add state for: name, email, password, role, plan
- [ ] Call `signup()` from `useAuth()` on submit
- [ ] Display error message
- [ ] Show loading state during submission
- [ ] Navigate to `/dashboard` on success
- [ ] Add link to LoginPage

**Reference Pattern** (from LoginPage):
```typescript
const { signup, isLoading, error } = useAuth();
const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [role, setRole] = useState("doctor");
const [plan, setPlan] = useState("basic");

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!name || !email || !password) {
    setError("Please fill all fields");
    return;
  }
  
  try {
    await signup({ name, email, password, role, plan });
    navigate("/dashboard");
  } catch (err) {
    // Error handled by useAuth
  }
};
```

**Form Structure**:
```
Name: <input>
Email: <input type="email">
Password: <input type="password">
Role: <select> options: doctor, admin, staff
Plan: <select> options: basic, pro, enterprise
[Sign Up Button]
```

---

## 3. 🔴 RecordPage (PENDING)

**File**: `src/pages/RecordPage.tsx`

**Requirements**:
- [ ] Implement audio recording functionality (or file upload)
- [ ] Call `apiService.audio.upload()` with file
- [ ] Show upload status (uploading, processing, completed, failed)
- [ ] Call `apiService.summary.pollStatus()` to check progress
- [ ] Update UI based on status changes
- [ ] Once completed, navigate to SummaryPage with record_id
- [ ] Show error messages
- [ ] Display loading animations

**Reference Pattern**:
```typescript
const { user } = useAuth();
const [status, setStatus] = useState<string>("idle");
const [recordId, setRecordId] = useState<string | null>(null);

const handleUpload = async (file: File) => {
  try {
    setStatus("uploading");
    
    // 1. Upload audio
    const uploadResponse = await apiService.audio.upload(
      file,
      user!.user_id,
      user!.user_id
    );
    
    setRecordId(uploadResponse.record_id);
    
    // 2. Poll status
    const statusResponse = await apiService.summary.pollStatus(
      uploadResponse.record_id,
      "uploading",
      30,   // max attempts
      2000  // poll interval
    );
    
    setStatus(statusResponse.status);
    
    if (statusResponse.status === "completed") {
      navigate("/summary", { state: { recordId: uploadResponse.record_id } });
    }
  } catch (error) {
    setStatus("failed");
    console.error("Upload failed:", error);
  }
};
```

**UI States**:
```
States: idle → uploading → processing → completed/failed
Display: Progress bar, status text, error messages
```

---

## 4. 🔴 SummaryPage (PENDING)

**File**: `src/pages/SummaryPage.tsx`

**Requirements**:
- [ ] Get `record_id` from URL params or navigation state
- [ ] Call `apiService.summary.get(record_id)` to fetch data
- [ ] Display transcription text
- [ ] Display three summary types:
  - [ ] General Summary
  - [ ] Clinical Summary
  - [ ] Technical Summary
- [ ] Show loading state while fetching
- [ ] Show error message if fetch fails
- [ ] Add buttons for: Share, Download PDF, Edit, Delete
- [ ] Implement plan-based access (Pro plan = all summaries, Free = general only)

**Reference Pattern**:
```typescript
const { user } = useAuth();
const { recordId } = useParams();  // or from navigation state
const [summary, setSummary] = useState<SummaryResponse | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const fetchSummary = async () => {
    try {
      const data = await apiService.summary.get(recordId!);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load summary");
    } finally {
      setLoading(false);
    }
  };

  if (recordId) {
    fetchSummary();
  }
}, [recordId]);

// Check plan access
const canViewClinical = user?.plan !== "free";
const canViewTechnical = user?.plan === "pro" || user?.plan === "enterprise";
```

**Display Layout**:
```
[Back] [Share] [Download] [Edit] [Delete]

Transcription:
<full transcription text>

General Summary:
<summary>

Clinical Summary: (Pro+)
<summary>

Technical Summary: (Pro+)
<summary>
```

---

## 5. 🔴 VerifyPage (PENDING)

**File**: `src/pages/VerifyPage.tsx`

**Requirements**:
- [ ] Fix hardcoded PIN "1234" → "0000" (backend expects "0000")
- [ ] Call `apiService.verification.verify(pin)` instead of local check
- [ ] On success, call `apiService.verification.authorize()`
- [ ] Pass: recordId, doctorId, doctorEmail to authorize()
- [ ] Show loading state during verification
- [ ] Show error message if verification fails
- [ ] Navigate to appropriate page after successful authorization
- [ ] Display 4-digit PIN input field

**Current Issue**:
```typescript
// WRONG - hardcoded local check
if (pin === "1234") {  // ❌ Should be "0000"
  setVerified(true);
}

// CORRECT - API verification
const response = await apiService.verification.verify("0000");
```

**Reference Pattern**:
```typescript
const { user } = useAuth();
const [pin, setPin] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

const handleVerify = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (pin.length !== 4) {
    setError("PIN must be 4 digits");
    return;
  }
  
  try {
    setLoading(true);
    
    // 1. Verify PIN
    const verifyResponse = await apiService.verification.verify(pin);
    
    // 2. Authorize with backend
    await apiService.verification.authorize({
      recordId: "record_id_here",
      doctorId: user!.user_id,
      doctorEmail: user!.email,
    });
    
    // Success - navigate
    navigate("/dashboard");
  } catch (err) {
    setError(err instanceof Error ? err.message : "Verification failed");
  } finally {
    setLoading(false);
  }
};
```

**PIN Input**:
```
[PIN: ____] (4 digits only)
[Verify Button] (disabled while loading)
Error: <error message>
```

---

## 6. 🔴 HistoryPage (PENDING)

**File**: `src/pages/HistoryPage.tsx`

**Requirements**:
- [ ] Call `apiService.history.get(userId)` to fetch records
- [ ] Display records in table format
- [ ] Replace "Waiting for real data" comment with actual data
- [ ] Implement delete functionality
- [ ] Show error message if fetch fails
- [ ] Show loading state while fetching
- [ ] Add search/filter capability (optional)
- [ ] Show empty state if no records

**Current Issue**:
```typescript
// WRONG - hardcoded empty array
const records = [];  // ❌ Should fetch from API

// CORRECT - fetch from API
const records = await apiService.history.get(user.user_id);
```

**Reference Pattern**:
```typescript
const { user } = useAuth();
const [records, setRecords] = useState<HistoryRecord[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const fetchHistory = async () => {
    try {
      const data = await apiService.history.get(user!.user_id);
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  if (user?.user_id) {
    fetchHistory();
  }
}, [user?.user_id]);

const handleDelete = async (recordId: string) => {
  try {
    await apiService.history.delete(recordId);
    setRecords(records.filter(r => r.record_id !== recordId));
  } catch (err) {
    setError(err instanceof Error ? err.message : "Failed to delete");
  }
};
```

**Table Structure**:
```
| Record ID | Date Created | Status | Summary | Actions |
|-----------|--------------|--------|---------|---------|
| uuid      | Apr 1, 2026  | done   | General | View / Delete
| uuid      | Mar 31, 2026 | done   | General | View / Delete
```

---

## 7. 🔴 App.tsx Root Wrapper (PENDING)

**File**: `src/App.tsx` or `src/main.tsx`

**Requirements**:
- [ ] Import `AuthProvider` from `@/contexts/AuthContext`
- [ ] Wrap entire app with `<AuthProvider>`
- [ ] This enables `useAuth()` in all pages

**Location**: Wrap at the root level

**Reference Pattern**:
```typescript
// In main.tsx
import { AuthProvider } from '@/contexts/AuthContext';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <App />
  </AuthProvider>,
);

// OR in App.tsx
import { AuthProvider } from '@/contexts/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* all routes here */}
      </Routes>
    </AuthProvider>
  );
}
```

---

## Completion Checklist

### Tier 1 - Critical Path
- [x] LoginPage - API integrated
- [ ] SignupPage - user registration
- [ ] RecordPage - audio upload flow
- [ ] SummaryPage - display results
- [ ] VerifyPage - PIN verification
- [ ] HistoryPage - show past records
- [ ] App.tsx - wrap with AuthProvider

### Tier 2 - Enhanced Features
- [ ] Add error boundaries
- [ ] Add loading skeletons
- [ ] Add retry logic
- [ ] Add offline support
- [ ] Add analytics tracking

### Tier 3 - UI Polish
- [ ] Add animations
- [ ] Add toast notifications
- [ ] Improve error messages
- [ ] Add form validation
- [ ] Add keyboard shortcuts

---

## Testing Each Page

### Before Integration
```bash
# Backend must be running
python backend/main.py

# Check API health
curl http://localhost:8000/health
```

### After Integration
```
In browser console (F12 → Console):

1. LoginPage:
   await apiService.auth.login("doctor@hospital.com", "password123")

2. SignupPage:
   await apiService.auth.signup({
     name: "Dr. Smith",
     email: "smith@hospital.com",
     password: "password123",
     role: "doctor",
     plan: "pro"
   })

3. RecordPage:
   const file = new File(["test"], "test.mp3", {type: "audio/mp3"});
   await apiService.audio.upload(file, "user_id", "doctor_id")

4. SummaryPage:
   await apiService.summary.get("record_id_from_storage")

5. VerifyPage:
   await apiService.verification.verify("0000")

6. HistoryPage:
   await apiService.history.get("user_id")
```

---

## Expected Results

### On Completion ✅
- All 6 pages connected to backend API
- All 11 endpoints being used
- Full end-to-end flow working
- Type safety throughout
- Error handling on all requests
- Loading states on all async operations

### User Experience
```
1. User signs up via SignupPage
2. User logs in via LoginPage
3. User uploads audio via RecordPage
4. Backend processes audio (polling status)
5. User views results in SummaryPage
6. User verifies via VerifyPage
7. User views history in HistoryPage
```

---

## Quick Start

**Next immediate action**:
Update SignupPage following the pattern from LoginPage above, then repeat for remaining pages.

**Time estimate**: ~30 minutes per page × 6 pages = ~3 hours total
