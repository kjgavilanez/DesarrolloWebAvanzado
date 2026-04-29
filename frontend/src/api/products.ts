import { api } from './axios';
import type { PaginatedResponse, Product } from '../types';

export interface ProductInput {
  name: string;
  slug: string;
  sku: string;
  description?: string;
  price: number;
  categoryId?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const getProducts = (params: PaginationParams = {}) =>
  api.get<PaginatedResponse<Product>>('/products', { params });

export const getProductById = (id: string) =>
  api.get<Product>(`/products/${id}`);

export const createProduct = (data: ProductInput) =>
  api.post<Product>('/products', data);

export const updateProduct = (id: string, data: Partial<ProductInput>) =>
  api.put<Product>(`/products/${id}`, data);

export const deleteProduct = (id: string) =>
  api.delete<{ message: string }>(`/products/${id}`);

export const uploadProductImage = (productId: string, file: File) => {
  const formData = new FormData();
  formData.append('image', file);
  return api.post(`/products/${productId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const deleteProductImage = (productId: string, imageId: string) =>
  api.delete(`/products/${productId}/images/${imageId}`);