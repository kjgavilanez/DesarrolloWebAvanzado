import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import authRoutes from '../modules/auth/auth_routes';
import usersRoutes from '../modules/users/user_routes';
import productRoutes from '../modules/products/product_routes';
import cartRoutes from '../modules/cart/cart_routes';
import orderRoutes from '../modules/orders/order_routes';
import adminRoutes from '../modules/admin/admin_routes';
import { authMiddleware } from '../common/middlewares/auth_middleware';
import { authorize } from '../common/middlewares/authorize';
import { roleMiddleware } from '../common/middlewares/role_middleware';
import supportRoutes from '../modules/support/support_routes';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ message: 'API TiendaOnline OK' });
});

router.use('/auth', authRoutes);
router.use('/users', authMiddleware, usersRoutes);
router.use('/products', productRoutes);         // público — cualquiera ve productos
router.use('/cart', authMiddleware, cartRoutes);
router.use('/orders', authMiddleware, orderRoutes);
router.use('/admin', authMiddleware, roleMiddleware(['admin']), adminRoutes);
router.use('/support', authMiddleware, roleMiddleware(['admin', 'support']), supportRoutes);

router.get(
  '/inventory',
  authMiddleware,
  authorize('inventory.view'),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const inventory = await prisma.inventory.findMany({
        where: {
          product: {
            deletedAt: null,
          },
        },
        include: { product: true },
      });
      res.json(inventory);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
