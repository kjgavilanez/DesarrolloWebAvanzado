import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    roleId: string;
    roleName: string;
  };
}

export const roleMiddleware = (roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      throw new AppError('Usuario no autenticado', 401);
    }

    if (!roles.includes(user.roleName)) {
      throw new AppError('Usuario no autorizado', 403);
    }

    next();
  };
};
