import axios from 'axios';
import type {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';
import { useAuthStore } from '../store/auth_store';
import type { ApiError } from '../types';

const STORAGE_TOKEN_KEY = 'authToken';
const STORAGE_STATE_KEY = 'auth-storage';
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

let refreshPromise: Promise<string | null> | null = null;

const getStoredToken = (): string | null => {
  const tokenFromStore = useAuthStore.getState().token;
  if (tokenFromStore) {
    return tokenFromStore;
  }

  const directToken = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (directToken) {
    return directToken;
  }

  const persistedState = localStorage.getItem(STORAGE_STATE_KEY);
  if (!persistedState) {
    return null;
  }

  try {
    const parsed = JSON.parse(persistedState) as {
      state?: {
        token?: string | null;
      };
    };

    return parsed.state?.token ?? null;
  } catch {
    return null;
  }
};

const normalizeError = (error: AxiosError<ApiError>): Error & {
  statusCode?: number;
} => {
  const statusCode = error.response?.status;
  const responseMessage = error.response?.data?.message;

  let message = responseMessage ?? error.message;

  if (statusCode === 403) {
    message = 'Sin permisos';
  } else if (error.message === 'Network Error') {
    message = 'No se pudo conectar con el backend';
  }

  const normalized = new Error(message) as Error & { statusCode?: number };
  normalized.statusCode = statusCode;
  return normalized;
};

const isAuthEndpoint = (url?: string) =>
  Boolean(url && AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint)));

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();

    if (token) {
      if (typeof config.headers?.set === 'function') {
        config.headers.set('Authorization', `Bearer ${token}`);
      } else {
        (config.headers as Record<string, string | undefined>)['Authorization'] = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshClient
            .post<{ token: string; user: NonNullable<ReturnType<typeof useAuthStore.getState>['user']> }>('/auth/refresh')
            .then((response) => {
              const { token, user } = response.data;
              useAuthStore.getState().login(token, user);
              return token;
            })
            .catch(() => null)
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;

        if (newToken) {
          if (typeof originalRequest.headers?.set === 'function') {
            originalRequest.headers.set('Authorization', `Bearer ${newToken}`);
          } else {
            (originalRequest.headers as Record<string, string | undefined>)['Authorization'] = `Bearer ${newToken}`;
          }

          return apiClient(originalRequest);
        }
      } catch {
        // handled below
      }

      useAuthStore.getState().logout();

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    return Promise.reject(normalizeError(error));
  },
);

export { apiClient };
export default apiClient;
