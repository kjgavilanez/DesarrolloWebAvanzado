import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError';

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError('Token requerido', 401);
    }

    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new AppError('Token inválido', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as Express.User;

    req.user = decoded;
    next();
  } catch (error: unknown) {
    if (error instanceof AppError) {
      return next(error);
    }
  next(new AppError('Token inválido o expirado', 401));
}
};

