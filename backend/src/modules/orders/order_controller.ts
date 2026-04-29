import { Request, Response, NextFunction } from 'express';
import {
  checkout,
  getAllOrders,
  getUserOrders,
  getOrderByIdForRole,
  cancelOrder,
  completeOrder,
  payOrder,
} from './order_service';
import { AppError } from '../../common/errors/AppError';
import { normalizePagination } from '../../common/utils/pagination';

const requireUser = (req: Request): Express.User => {
  if (!req.user) {
    throw new AppError('Usuario no autenticado', 401);
  }
  return req.user;
};

// Helper para asegurar que los parámetros de ruta son strings
const getParam = (value: string | string[] | undefined): string => {
  if (typeof value === 'string') return value;
  throw new AppError('Parámetro inválido', 400);
};

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = requireUser(req);
    const order = await checkout(user.userId);
    res.status(201).json(order);
  } catch (error: unknown) {
    next(error);
  }
};

export const listOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = requireUser(req);
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    if (user.roleName === 'customer') {
      const orders = await getUserOrders(user.userId, page, limit);
      return res.json(orders);
    }

    const orders = await getAllOrders(page, limit);
    res.json(orders);
  } catch (error: unknown) {
    next(error);
  }
};

export const getOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = requireUser(req);
    const orderId = getParam(req.params.orderId);

    const order = await getOrderByIdForRole(orderId, user.roleName, user.userId);
    if (!order) {
      throw new AppError('Orden no encontrada', 404);
    }

    res.json(order);
  } catch (error: unknown) {
    next(error);
  }
};

export const cancel = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = requireUser(req);
    const orderId = getParam(req.params.orderId);
    const order = await cancelOrder(orderId, user.userId, user.roleName);
    res.json(order);
  } catch (error: unknown) {
    next(error);
  }
};

export const complete = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = requireUser(req);
    const orderId = getParam(req.params.orderId);
    const order = await completeOrder(orderId, user.userId, user.roleName);
    res.json(order);
  } catch (error: unknown) {
    next(error);
  }
};

export const pay = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {    
    const user = requireUser(req);
    const orderId = getParam(req.params.orderId);
    const order = await payOrder(orderId, user.userId, user.roleName);
    res.json(order);
  } catch (error: unknown) {
    next(error);
  }
};
