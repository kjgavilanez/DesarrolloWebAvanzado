import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma';
import { AppError } from '../errors/AppError';

export const authorize = (permission: string) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    (async () => {
      try {
        const userId = req.user?.userId;
        if (!userId) throw new AppError('Usuario no autenticado', 401);

        // Usa roleId del JWT en lugar de consultar la BD
        const roleId = req.user?.roleId;
        if (!roleId) throw new AppError('Sin rol asignado', 403);

        const hasPermission = await prisma.rolePermission.findFirst({
          where: {
            roleId,
            permission: { name: permission }
          },
          include: { permission: true }
        });

        if (!hasPermission) throw new AppError('No autorizado', 403);

        next();
      } catch (error) {
        next(error);
      }
    })();
  };
};
