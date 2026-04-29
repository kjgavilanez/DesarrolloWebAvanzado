import { api } from './axios';
import type { Cart, CartItem } from '../types';

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export const viewCart = () => api.get<Cart>('/cart/view');

export const addToCart = (data: AddToCartRequest) =>
  api.post<CartItem>('/cart/create', data);

export const updateCartItem = (productId: string, quantity: number) =>
  api.put<CartItem>(`/cart/update/${productId}`, { quantity });

export const removeFromCart = (productId: string) =>
  api.delete<{ message: string }>(`/cart/remove/${productId}`);

export const clearCart = () =>
  api.post<{ message: string }>('/cart/clear', {});
