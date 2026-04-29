import { Request, Response, NextFunction } from 'express';
import {
  getDashboardStats,
  getSalesByDay,
  getTopProducts,
  getRecentUsers,
  getCustomers,
  updateCustomer,
  deleteCustomer,
} from './admin_service';
import { normalizePagination } from '../../common/utils/pagination';
import { updateCustomerSchema } from '../users/user_schema';

export const dashboard = async (req: Request, res: Response) => {
  const stats = await getDashboardStats();
  res.json(stats);
};

//ventas
export const sales = async (req: Request, res: Response) => {
  const salesData = await getSalesByDay();
  res.json(salesData);
};

//productos mas vendidos
export const topProducts = async (req: Request, res: Response) => {
  const products = await getTopProducts();
  res.json(products);
};

//usuarios recientes
export const recentUsers = async (req: Request, res: Response) => {
  const { page, limit } = normalizePagination({
    page: Number(req.query.page),
    limit: Number(req.query.limit),
  });
  const users = await getRecentUsers(page, limit);
  res.json(users);
};

//clientes
export const customers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const data = await getCustomers(page, limit);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updateCustomerHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = String(req.params.id);
    const data = updateCustomerSchema.parse(req.body);
    const customer = await updateCustomer(customerId, data);
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

export const deleteCustomerHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = String(req.params.id);
    await deleteCustomer(customerId);
    res.json({ message: 'Cliente eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};