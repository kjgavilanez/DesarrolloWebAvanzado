import { Router } from 'express';
import { dashboard, sales, topProducts, recentUsers, customers, updateCustomerHandler, deleteCustomerHandler } from './admin_controller';
import { authorize } from '../../common/middlewares/authorize';

const router = Router();

router.get('/dashboard', authorize('users.view'), dashboard);
router.get('/sales', authorize('orders.view'), sales);
router.get('/top-products', authorize('orders.view'), topProducts);
router.get('/recent-users', authorize('users.view'), recentUsers);
router.get('/customers', authorize('customers.view'), customers);
router.put('/customers/:id', authorize('customers.edit'), updateCustomerHandler);
router.delete('/customers/:id', authorize('customers.delete'), deleteCustomerHandler);

export default router;
