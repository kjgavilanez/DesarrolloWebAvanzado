import { api } from './axios';
import type { PaginatedResponse } from '../types';

export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
}

export interface SalesData {
  date: string;
  total: number;
  count?: number;
}

export interface TopProduct {
  id: string;
  name: string;
  sales: number;
  revenue: number;
}

export interface RecentUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AdminCustomer {
  id: string;
  userId: string | null;
  dni: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  birthDate: string | null;
  taxId: string | null;
  whatsappOptIn: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
  } | null;
  orders: { id: string }[];
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export const getDashboard = () =>
  api.get<DashboardStats>('/admin/dashboard');

export const getSales = () =>
  api.get<SalesData[]>('/admin/sales');

export const getTopProducts = () =>
  api.get<TopProduct[]>('/admin/top-products');

export const getRecentUsers = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<RecentUser>>('/admin/recent-users', { params });

export const getCustomers = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<AdminCustomer>>('/admin/customers', { params });

export const updateCustomer = (id: string, data: {
  firstName?: string;
  lastName?: string;
  phone?: string;
  dni?: string;
  taxId?: string;
  birthDate?: string;
}) => api.put<AdminCustomer>(`/admin/customers/${id}`, data);

export const deleteCustomer = (id: string) =>
  api.delete<{ message: string }>(`/admin/customers/${id}`);