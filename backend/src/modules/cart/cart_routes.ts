import { Router } from 'express';
import {
  viewCart,
  createCartItem,
  updateCartItemController,
  removeCartItem,
  clearCartController,
} from './cart_controller';
import { authMiddleware } from '../../common/middlewares/auth_middleware';

const router = Router();

// Rutas protegidas por autenticación
router.get('/view', authMiddleware, viewCart);          // Ver carrito
router.post('/create', authMiddleware, createCartItem);  // Agregar item al carrito
router.put('/update/:productId', authMiddleware, updateCartItemController); // Actualizar qty
router.delete('/delete/:productId', authMiddleware, removeCartItem); // Eliminar item
router.post('/clear', authMiddleware, clearCartController); // Vaciar carrito

// Mantener compatibilidad (alias)
router.get('/', authMiddleware, viewCart);
router.post('/add', authMiddleware, createCartItem);
router.delete('/remove/:productId', authMiddleware, removeCartItem);

export default router;
