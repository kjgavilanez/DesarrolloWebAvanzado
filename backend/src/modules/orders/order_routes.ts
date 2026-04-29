import { Router } from 'express';
import {
  createOrder,
  listOrders,
  getOrder,
  cancel,
  complete,
  pay,
} from './order_controller';
import { authMiddleware } from '../../common/middlewares/auth_middleware';
import { authorize } from '../../common/middlewares/authorize';

const router = Router();

router.post('/checkout', authMiddleware, authorize('orders.create'), createOrder);
router.get('/', authMiddleware, authorize('orders.view'), listOrders);
router.get('/:orderId', authMiddleware, authorize('orders.view'), getOrder);
router.post('/:orderId/cancel', authMiddleware, authorize('orders.cancel'), cancel);
router.post('/:orderId/complete', authMiddleware, authorize('orders.edit'), complete);
router.post('/:orderId/pay', authMiddleware, authorize('payments.view'), pay);

export default router;
