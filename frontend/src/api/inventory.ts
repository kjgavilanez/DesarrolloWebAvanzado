import { api } from './axios';

export interface InventoryItem {
  id: string;
  productId: string;
  stock: number;
  reservedStock: number;
  product: {
    id: string;
    name: string;
    sku: string;
    price: number;
  };
}

export const getInventory = () =>
  api.get<InventoryItem[]>('/inventory');

export const updateInventory = (productId: string, stock: number) =>
  api.patch<InventoryItem>(`/inventory/${productId}`, { stock });