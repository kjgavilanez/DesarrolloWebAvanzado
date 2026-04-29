import { api } from './axios';
import type { AuthResponse, User } from '../types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export const login = (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data);

export const register = (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data);

export const getMe = () => api.get<User>('/users/me');

export const refreshSession = () =>
  api.post<AuthResponse>('/auth/refresh');

export const logout = () =>
  api.post<{ message: string }>('/auth/logout');
