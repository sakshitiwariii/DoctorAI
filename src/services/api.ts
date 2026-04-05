import axiosClient from '@/lib/axios-client';
import { AxiosError } from 'axios';

// ==========================================
// Type Definitions
// ==========================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  role: string;
  plan: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    user_id: string;
    email: string;
    name: string;
    role: string;
    plan: string;
  };
}

export interface AudioUploadResponse {
  record_id: string;
  message: string;
  status: string;
}

export interface SummaryStatusResponse {
  record_id: string;
  status: string;
}

export interface SummaryResponse {
  record_id: string;
  user_id: string;
  doctor_id: string;
  // Identity
  patient_name?: string;
  // Transcription
  transcript?: string;
  // Summaries
  patient_summary?: string;
  clinical_summary?: string;
  technical_summary?: string;
  // Structured fields
  symptoms?: string[];
  medications?: string[];
  advice?: string[];
  diagnosis?: string[];
  // Metadata
  status: string;
  verification_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HistoryRecord {
  record_id: string;
  user_id: string;
  status: string;
  created_at: string;
  patient_name?: string;
}

export interface VerifyPinRequest {
  pin: string;
}

export interface AuthorizeRequest {
  record_id: string;
  doctor_id: string;
  doctor_email: string;
}

// ==========================================
// Error Handler Utility
// ==========================================

function handleError(error: unknown): string {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.detail || error.message;
    return typeof message === 'string' ? message : 'An error occurred';
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred';
}

// ==========================================
// API Service
// ==========================================

export const apiService = {
  // ==========================================
  // Authentication Endpoints
  // ==========================================
  auth: {
    signup: async (data: SignupRequest): Promise<AuthResponse> => {
      try {
        const response = await axiosClient.post<AuthResponse>('/api/auth/signup', data);
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },

    login: async (email: string, password: string): Promise<AuthResponse> => {
      try {
        const response = await axiosClient.post<AuthResponse>('/api/auth/login', {
          email,
          password,
        });
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },

    logout: async (): Promise<void> => {
      try {
        await axiosClient.post('/api/auth/logout');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      } catch (error) {
        throw new Error(handleError(error));
      }
    },
  },

  // ==========================================
  // Audio Upload Endpoints
  // ==========================================
  audio: {
    upload: async (
      file: File,
      userId: string,
      doctorId: string
    ): Promise<AudioUploadResponse> => {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('user_id', userId);
        formData.append('doctor_id', doctorId);

        const response = await axiosClient.post<AudioUploadResponse>('/api/audio/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },
  },

  // ==========================================
  // Summary Endpoints
  // ==========================================
  summary: {
    getStatus: async (recordId: string): Promise<SummaryStatusResponse> => {
      try {
        const response = await axiosClient.get<SummaryStatusResponse>(
          `/api/summary/status/${recordId}`
        );
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },

    get: async (recordId: string): Promise<SummaryResponse> => {
      try {
        const response = await axiosClient.get<SummaryResponse>(`/api/summary/${recordId}`);
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },

    // Polls status until it changes from provided status or times out
    pollStatus: async (
      recordId: string,
      initialStatus: string,
      maxAttempts: number = 30,
      intervalMs: number = 2000
    ): Promise<SummaryStatusResponse> => {
      let attempts = 0;

      return new Promise((resolve, reject) => {
        const poll = async () => {
          attempts++;

          try {
            const status = await apiService.summary.getStatus(recordId);

            if (status.status !== initialStatus || attempts >= maxAttempts) {
              resolve(status);
              return;
            }

            setTimeout(poll, intervalMs);
          } catch (error) {
            reject(error);
          }
        };

        poll();
      });
    },
  },

  // ==========================================
  // History Endpoints
  // ==========================================
  history: {
    get: async (userId: string): Promise<HistoryRecord[]> => {
      try {
        const response = await axiosClient.get<HistoryRecord[]>(`/api/history/${userId}`);
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },

    delete: async (recordId: string): Promise<{ message: string }> => {
      try {
        const response = await axiosClient.delete<{ message: string }>(
          `/api/history/${recordId}`
        );
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },
  },

  // ==========================================
  // Verification Endpoints
  // ==========================================
  verification: {
    verify: async (pin: string): Promise<{ message: string; status: string }> => {
      try {
        const response = await axiosClient.post<{ message: string; status: string }>(
          '/api/verification/verify',
          { pin }
        );
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },

    authorize: async (data: AuthorizeRequest): Promise<{ message: string }> => {
      try {
        const response = await axiosClient.post<{ message: string }>(
          '/api/verification/authorize',
          data
        );
        return response.data;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },
  },

  // ==========================================
  // PDF Endpoints
  // ==========================================
  pdf: {
    download: async (recordId: string): Promise<Blob> => {
      try {
        const response = await axiosClient.get(`/api/pdf/download/${recordId}`, {
          responseType: 'blob',
        });
        return response.data as Blob;
      } catch (error) {
        throw new Error(handleError(error));
      }
    },
  },
};

export default apiService;
