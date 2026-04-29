import { api } from './axios';
import type { PaginatedResponse, Order, Product } from '../types';

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export const getSupportOrders = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<Order>>('/support/orders', { params });

export const updateSupportOrderStatus = (id: string, status: string) =>
  api.patch(`/support/orders/${id}/status`, { status });

export interface SupportCustomer {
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

export interface SupportPayment {
  id: string;
  orderId: string;
  amount: number;
  status: string;
  createdAt: string;
  order: {
    id: string;
    orderNumber: string;
    customerId: string;
  };
}

export interface SupportInventoryItem {
  id: string;
  productId: string;
  stock: number;
  reservedStock: number;
  updatedAt: string;
  product: Product;
}

export const getSupportCustomers = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<SupportCustomer>>('/support/customers', { params });

export const updateSupportCustomer = (id: string, data: {
  firstName?: string;
  lastName?: string;
  phone?: string;
  dni?: string;
  taxId?: string;
  birthDate?: string;
}) => api.put<SupportCustomer>(`/support/customers/${id}`, data);

export const getSupportPayments = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<SupportPayment>>('/support/payments', { params });

export const getSupportInventory = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<SupportInventoryItem>>('/support/inventory', { params });

export const getSupportReports = () =>
  api.get('/support/reports');