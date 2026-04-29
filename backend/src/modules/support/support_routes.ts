import { Router } from 'express';
import { authorize } from '../../common/middlewares/authorize';
import {
  getOrders,
  patchOrderStatus,
  getCustomers,
  getPayments,
  getInventory,
  getReports,
  updateCustomerHandler,
} from './support_controller';

const router = Router();

router.get('/orders', authorize('orders.view'), getOrders);
router.patch('/orders/:id/status', authorize('orders.edit'), patchOrderStatus);
router.get('/customers', authorize('customers.view'), getCustomers);
router.put('/customers/:id', authorize('customers.edit'), updateCustomerHandler);
router.get('/payments', authorize('payments.view'), getPayments);
router.get('/inventory', authorize('inventory.view'), getInventory);
router.get('/reports', authorize('reports.view'), getReports);

export default router;