export type UserRole = 'admin' | 'support' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  roleId?: string | null;
  roleName?: UserRole | null;  
  role?: {                      
    id: string;
    name: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  emailVerifiedAt?: string | null;
}

export interface Customer {
  id: string;
  userId: string | null;
  phone: string | null;
  whatsappOptIn: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  sku: string;
  isActive: boolean;
  categoryId?: string;
  createdAt: string;
  updatedAt: string;
  images: ProductImage[];    
  inventory?: {
    stock: number;
    reservedStock: number;
  };
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  sku: string;
  price: number;
  quantity: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  items?: OrderItem[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
  statusCode: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  priceSnapshot: number;
  product: Pick<Product, 'id' | 'name' | 'price' | 'sku'>;
}

export interface Cart {
  id: string;
  customerId: string;
  status: string;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  publicId: string;
  isMain: boolean;
  order: number;
}