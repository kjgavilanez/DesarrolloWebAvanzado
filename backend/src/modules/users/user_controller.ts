import { Request, Response, NextFunction } from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  createUser,
  changeUserRole,
  toggleUserActive,
  findCustomerByDni,
} from './user_service';
import { updateUserSchema } from './user_schema';
import { AppError } from '../../common/errors/AppError';
import { getMyCustomerProfile, updateMyCustomerProfile } from './user_service';
import { normalizePagination } from '../../common/utils/pagination';

const requireUser = (req: Request): Express.User => {
  if (!req.user) throw new AppError('Usuario no autenticado', 401);
  return req.user;
};

const getParam = (value: string | string[] | undefined): string => {
  if (typeof value === 'string') return value;
  throw new AppError('Parámetro inválido', 400);
};

export const getUsers = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const user = requireUser(req);
    if (user.roleName === 'customer') {
      const userData = await getUserById(user.userId);
      return res.status(200).json({
        items: [userData],
        pagination: {
          page: 1,
          limit: 1,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      });
    }
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const users = await getAllUsers(page, limit);
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

export const getUser = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = getParam(req.params.id);
    const user = requireUser(req);
    if (user.roleName === 'customer' && user.userId !== userId) {
      throw new AppError('Acceso denegado', 403);
    }
    const userData = await getUserById(userId);
    res.status(200).json(userData);
  } catch (error) {
    next(error);
  }
};

export const update = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = getParam(req.params.id);
    const user = requireUser(req);
    if (user.roleName === 'customer' && user.userId !== userId) {
      throw new AppError('No puedes editar otro usuario', 403);
    }
    const data = updateUserSchema.parse(req.body);
    const userData = await updateUser(userId, data);
    res.status(200).json(userData);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const userData = await getUserById(user.userId);
    res.status(200).json(userData);
  } catch (error) {
    next(error);
  }
};

export const createUserHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const { name, email, password, roleName } = req.body as {
      name: string;
      email: string;
      password: string;
      roleName: string;
    };
    const user = await createUser({ name, email, password, roleName });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const changeRoleHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = getParam(req.params.id);
    const { roleName } = req.body as { roleName: string };
    const user = await changeUserRole(userId, roleName);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const toggleActiveHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = getParam(req.params.id);
    const user = await toggleUserActive(userId);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const getMyCustomerProfileHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError('No autenticado', 401);
    const profile = await getMyCustomerProfile(userId);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const updateMyCustomerProfileHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError('No autenticado', 401);
    const profile = await updateMyCustomerProfile(userId, req.body);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const findCustomerByDniHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const dni = typeof req.query.dni === 'string' ? req.query.dni : '';
    if (!dni) {
      throw new AppError('Cédula requerida', 400);
    }

    const customer = await findCustomerByDni(dni);
    res.json(customer);
  } catch (error) {
    next(error);
  }
};