import { api } from './axios';
import type { PaginatedResponse, User } from '../types';

interface UpdateUserRequest {
  name?: string;
  email?: string;
  address?: string;
}

export interface CustomerProfile {
  id: string;
  dni: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  birthDate: string | null;
  taxId: string | null;
  whatsappOptIn: boolean;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export const getMe = () => api.get<User>('/users/me');

export const getCustomerByDni = (dni: string) =>
  api.get<CustomerProfile>('/users/customer/lookup', { params: { dni } });

export const getUsers = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<User>>('/users', { params });

export const getUserById = (id: string) => api.get<User>(`/users/${id}`);

export const updateUser = (id: string, data: UpdateUserRequest) =>
  api.put<User>(`/users/${id}`, data);

export const createUser = (data: {
  name: string;
  email: string;
  password: string;
  roleName: string;
}) => api.post<User>('/users', data);

export const changeUserRole = (id: string, roleName: string) =>
  api.patch<User>(`/users/${id}/role`, { roleName });

export const toggleUserActive = (id: string) =>
  api.patch<User>(`/users/${id}/toggle`);