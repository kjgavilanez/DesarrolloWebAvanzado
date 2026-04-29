import { api } from './axios';
import type { PaginatedResponse, Order } from '../types';

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export const createOrder = () => api.post<Order>('/orders/checkout', {});

export const listOrders = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<Order>>('/orders', { params });

export const getOrder = (orderId: string) => api.get<Order>(`/orders/${orderId}`);

export const cancelOrder = (orderId: string) =>
  api.post<{ message: string }>(`/orders/${orderId}/cancel`, {});

export const completeOrder = (orderId: string) => api.post<Order>(`/orders/${orderId}/complete`, {});

export const payOrder = (orderId: string, paymentData?: Record<string, unknown>) =>
  api.post<Order>(`/orders/${orderId}/pay`, paymentData ?? {});
