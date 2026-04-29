import { Request, Response, NextFunction } from 'express';
import {
  getSupportOrders,
  updateOrderStatus,
  getSupportCustomers,
  getSupportPayments,
  getSupportInventory,
  getSupportReports,
} from './support_service';
import { updateCustomer } from '../admin/admin_service';
import { normalizePagination } from '../../common/utils/pagination';
import { updateCustomerSchema } from '../users/user_schema';

export const getOrders = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const orders = await getSupportOrders(page, limit);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const patchOrderStatus = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const id = String(req.params.id);
    const { status } = req.body as { status: string };

    if (!id) {
      res.status(400).json({ message: 'ID de orden requerido' });
      return;
    }

    const order = await updateOrderStatus(id, status);
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const customers = await getSupportCustomers(page, limit);
    res.json(customers);
  } catch (error) {
    next(error);
  }
};

export const updateCustomerHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const customerId = String(req.params.id);
    const data = updateCustomerSchema.parse(req.body);
    const customer = await updateCustomer(customerId, data);
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

export const getPayments = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const payments = await getSupportPayments(page, limit);
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

export const getInventory = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const inventory = await getSupportInventory(page, limit);
    res.json(inventory);
  } catch (error) {
    next(error);
  }
};

export const getReports = async (
  _req: Request, res: Response, next: NextFunction
) => {
  try {
    const reports = await getSupportReports();
    res.json(reports);
  } catch (error) {
    next(error);
  }
};