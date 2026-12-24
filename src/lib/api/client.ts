import axios, { AxiosError, AxiosInstance } from 'axios';
import { ApiError } from '@/types';
import { isDemoMode } from '@/lib/demoMode';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (isDemoMode()) {
      config.headers['X-Demo-Mode'] = '1';
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    // A 401 from a sign-in request means wrong credentials, not an expired session
    const isAuthRequest = /^\/auth\/(login|register|github|google)$/.test(error.config?.url ?? '');
    if (error.response?.status === 401 && !isAuthRequest) {
      if (isDemoMode()) {
        return Promise.reject(error);
      }

      // Clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('auth-storage');
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;

// A 4xx answer will not change by asking again
export const shouldRetry = (maxRetries: number) => (failureCount: number, error: unknown): boolean => {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  return failureCount < maxRetries && !(status && status < 500);
};

// Helper function to handle API errors
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Could not reach the server. Please try again.';
    const apiError = error.response.data as ApiError;
    return apiError?.details?.[0] || apiError?.message || error.message || 'An error occurred';
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred';
};
