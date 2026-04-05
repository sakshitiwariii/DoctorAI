# Frontend-Backend API Integration Guide

**Status**: ✅ API Layer Complete & Ready  
**Last Updated**: April 3, 2026

---

## Installation

### 1. Install Axios
**Recommended Versions**: 1.13.0 or latest stable (avoid 1.14.1 and 0.30.4)

```bash
npm install axios@^1.13.0
```

Or use a specific stable version:
```bash
npm install axios@1.13.7
```

Or get the latest:
```bash
npm install axios
```

### 2. Set Environment Variables

Create `.env.local` file (already created):

```env
VITE_API_URL=http://localhost:8000
```

For production:
```env
VITE_API_URL=https://api.medscribe.com
```

---

## File Structure

```
src/
├── lib/
│   └── axios-client.ts           # Axios instance + interceptors
├── services/
│   └── api.ts                     # API service with typed endpoints
├── contexts/
│   └── AuthContext.tsx            # Authentication state management
└── pages/
    ├── LoginPage.tsx              # ✅ Updated with API integration
    ├── SignupPage.tsx             # TODO: Update with API integration
    ├── RecordPage.tsx             # TODO: Update with API integration
    ├── SummaryPage.tsx            # TODO: Update with API integration
    ├── VerifyPage.tsx             # TODO: Update with API integration
    └── HistoryPage.tsx            # TODO: Update with API integration
```

---

## How It Works

### 1. Axios Client (`src/lib/axios-client.ts`)

Configured with:
- ✅ Base URL from environment
- ✅ 30-second timeout
- ✅ Request interceptor: adds auth token automatically
- ✅ Response interceptor: handles errors & token expiration
- ✅ Console logging for debugging

```typescript
import axiosClient from '@/lib/axios-client';

// Automatically includes Authorization header
// Logs all requests/responses to console
// Handles 401 errors by clearing token & redirecting
```

### 2. API Service (`src/services/api.ts`)

Fully typed API calls with:
- ✅ Type definitions for all requests/responses
- ✅ Error handling with user-friendly messages
- ✅ Multipart form data support (audio upload)
- ✅ Polling functionality (for status checks)
- ✅ All 11 backend endpoints

```typescript
import { apiService } from '@/services/api';

// Auth
await apiService.auth.login(email, password);
await apiService.auth.signup({ email, password, name, role, plan });
await apiService.auth.logout();

// Audio
await apiService.audio.upload(file, userId, doctorId);

// Summary
await apiService.summary.getStatus(recordId);
await apiService.summary.get(recordId);
await apiService.summary.pollStatus(recordId, initialStatus);

// History
await apiService.history.get(userId);
await apiService.history.delete(recordId);

// Verification
await apiService.verification.verify(pin);
await apiService.verification.authorize({ recordId, doctorId, doctorEmail });

// PDF
await apiService.pdf.download(recordId);
```

### 3. Auth Context (`src/contexts/AuthContext.tsx`)

Global authentication state with:
- ✅ User data persistence
- ✅ Login/Signup/Logout functions
- ✅ Loading and error states
- ✅ Auto-initialization from localStorage
- ✅ TypeScript support

```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout, error, isLoading } = useAuth();

  if (!isAuthenticated) return <LoginPage />;
  
  return <div>Welcome, {user.name}</div>;
}
```

### 4. Wrap App with Provider

In `src/main.tsx`:

```typescript
import { AuthProvider } from '@/contexts/AuthContext';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <App />
  </AuthProvider>,
);
```

---

## Usage Examples

### Example 1: Login with API

```typescript
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      handleLogin(email, password);
    }}>
      {error && <p className="text-red-500">{error}</p>}
      <input type="email" placeholder="Email" />
      <input type="password" placeholder="Password" />
      <button disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
```

### Example 2: Upload Audio with Status Polling

```typescript
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

async function RecordPage() {
  const { user } = useAuth();

  const handleUpload = async (audioFile: File) => {
    try {
      // 1. Upload audio
      const uploadResponse = await apiService.audio.upload(
        audioFile,
        user!.user_id,
        user!.user_id
      );

      const recordId = uploadResponse.record_id;
      console.log('Recording ID:', recordId);

      // 2. Poll status until complete
      const statusResponse = await apiService.summary.pollStatus(
        recordId,
        'uploading',
        30,  // max attempts
        2000 // interval (2 seconds)
      );

      console.log('Final status:', statusResponse.status);

      // 3. Get full summary
      if (statusResponse.status === 'completed') {
        const summary = await apiService.summary.get(recordId);
        console.log('Summary:', summary);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };
}
```

### Example 3: Fetch History

```typescript
import { useEffect, useState } from 'react';
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { HistoryRecord } from '@/services/api';

function HistoryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await apiService.history.get(user!.user_id);
        setRecords(data);
      } catch (error) {
        console.error('Failed to fetch history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user?.user_id]);

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {records.map((record) => (
            <li key={record.record_id}>{record.record_id}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

---

## Error Handling

### Axios Interceptor Handles:

- ✅ 401 Unauthorized → clears token & redirects to login
- ✅ 403 Forbidden → logs access denied
- ✅ 404 Not Found → logs resource not found
- ✅ 500 Server Error → logs server error
- ✅ Network errors → logs connection issues

### API Service Returns:

- ✅ Typed responses with all fields
- ✅ Throws errors with user-friendly messages
- ✅ Never silently fails

### Usage:

```typescript
try {
  const user = await apiService.auth.login(email, password);
  console.log('Login successful:', user);
} catch (error) {
  if (error instanceof Error) {
    console.error('Login failed:', error.message);
    // Display error to user
  }
}
```

---

## Console Debugging

All requests and responses are logged:

```
📤 [POST] /api/auth/login
✅ [200] /api/auth/login
📤 [GET] /api/summary/status/550e8400...
✅ [200] /api/summary/status/550e8400...
```

Check browser console (F12 → Console) to verify API communication.

---

## Next Steps - Pages to Update

### Completed ✅
- [x] LoginPage - API integrated

### TODO
- [ ] SignupPage - integrate `apiService.auth.signup()`
- [ ] RecordPage - integrate `apiService.audio.upload()` + polling
- [ ] SummaryPage - integrate `apiService.summary.get()`
- [ ] VerifyPage - integrate `apiService.verification.verify()` + `authorize()`
- [ ] HistoryPage - integrate `apiService.history.get()` + delete

### Update App.tsx
Wrap app with AuthProvider:

```typescript
import { AuthProvider } from '@/contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      {/* Your routes */}
    </AuthProvider>
  );
}
```

---

## Testing the Integration

### In Browser Console (F12):

```javascript
// Test login
import { apiService } from '@/services/api';

await apiService.auth.login('doctor@hospital.com', 'password123');

// Test audio upload
const file = new File(['test'], 'test.mp3', { type: 'audio/mp3' });
await apiService.audio.upload(file, 'user_id', 'doctor_id');

// Test polling
await apiService.summary.pollStatus('record_id', 'uploading');

// Test get history
await apiService.history.get('user_id');
```

---

## Troubleshooting

### Issue: "Cannot find module '@/services/api'"

**Solution**: Check that path aliases are configured in `vite.config.ts`:

```typescript
resolve: {
  alias: {
    '@': '/src',
  },
}
```

### Issue: "Bearer token not being sent"

**Solution**: Check that axios interceptor is adding header:

```javascript
// In console:
localStorage.setItem('access_token', 'test_token');
```

### Issue: "CORS error"

**Solution**: Backend already allows all origins. Check:
- Backend is running on http://localhost:8000
- `.env.local` has correct `VITE_API_URL`

### Issue: "401 Unauthorized on every request"

**Solution**: Check that token is set:

```javascript
// In console F12:
localStorage.getItem('access_token');  // should not be null
localStorage.getItem('user');          // should have user data
```

---

## API Response Types

All responses are fully typed for autocomplete:

```typescript
interface AuthResponse {
  access_token: string;
  user: {
    user_id: string;
    email: string;
    name: string;
    role: string;
    plan: string;
  };
}

interface SummaryResponse {
  record_id: string;
  transcription: string;
  general_summary: string;
  clinical_summary: string;
  technical_summary: string;
  status: string;
}

// ... more types in src/services/api.ts
```

---

## Production Deployment

### 1. Update environment variables

Create `.env.production`:

```env
VITE_API_URL=https://api.medscribe.com
```

### 2. Build

```bash
npm run build
```

### 3. Deploy

The built files in `dist/` are ready for deployment.

---

## Additional Resources

- Axios Documentation: https://axios-http.com/
- React Hooks: https://react.dev/reference/react/hooks
- TypeScript: https://www.typescriptlang.org/

---

**All API integration is complete! Now integrate each page using the examples above.** 🚀
