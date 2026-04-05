import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

// ==========================================
// Axios Client Configuration
// ==========================================

// Order of precedence for the API base URL:
// 1. `VITE_API_URL` (set per-environment)
// 2. `VITE_FALLBACK_API_URL` (optional fallback, e.g. Render/production URL)
// 3. local development `http://localhost:8000`
const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_FALLBACK_API_URL || 'http://localhost:8000';
const API_TIMEOUT = 30000; // 30 seconds

// Create axios instance with defaults
export const axiosClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==========================================
// Request Interceptor - Add Auth Token
// ==========================================

axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('access_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log(`📤 [${config.method?.toUpperCase()}] ${config.url}`);
    return config;
  },
  (error: AxiosError) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// ==========================================
// Response Interceptor - Handle Errors & Tokens
// ==========================================

axiosClient.interceptors.response.use(
  (response) => {
    console.log(`✅ [${response.status}] ${response.config.url}`);
    return response;
  },
  (error: AxiosError) => {
    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401) {
      console.warn('⚠️ Token expired or invalid');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      // Optionally redirect to login
      window.location.href = '/login';
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error('❌ Access forbidden');
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.error('❌ Resource not found');
    }

    // Handle 500 Server Error
    if (error.response?.status === 500) {
      console.error('❌ Server error');
    }

    // Handle network errors (often CORS or server down)
    if (!error.response) {
      console.error('❌ Network error or server unreachable. This often indicates:');
      console.error('1. The backend is not running at:', API_BASE_URL);
      console.error('2. CORS is blocking the request (current origin is NOT in allowed list)');
      console.error('3. The request was blocked by a browser extension or firewall');
    }

    const status = error.response?.status;
    const url = error.config?.url;
    const method = error.config?.method?.toUpperCase();
    
    console.error(`❌ [${status || 'NETWORK_ERROR'}] ${method} ${url} - ${error.message}`);
    
    if (error.response?.data) {
      console.error('📦 Error Details:', error.response.data);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
