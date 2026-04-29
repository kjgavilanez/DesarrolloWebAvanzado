import { Router } from 'express';
import {
  getUsers,
  getUser,
  update,
  getMe,
  createUserHandler,
  changeRoleHandler,
  toggleActiveHandler,
  getMyCustomerProfileHandler,
  updateMyCustomerProfileHandler,
  findCustomerByDniHandler,
} from './user_controller';
import { authMiddleware } from '../../common/middlewares/auth_middleware';
import { authorize } from '../../common/middlewares/authorize';

const router = Router();

router.get('/me', authMiddleware, getMe);
router.get('/customer/me', authMiddleware, getMyCustomerProfileHandler);
router.get('/customer/lookup', authMiddleware, findCustomerByDniHandler);
router.put('/customer/me', authMiddleware, updateMyCustomerProfileHandler);
router.get('/', authMiddleware, authorize('users.view'), getUsers);
router.get('/:id', authMiddleware, authorize('users.view'), getUser);
router.put('/:id', authMiddleware, authorize('users.edit'), update);
router.post('/', authMiddleware, authorize('users.create'), createUserHandler);
router.patch('/:id/role', authMiddleware, authorize('users.roles.assign'), changeRoleHandler);
router.patch('/:id/toggle', authMiddleware, authorize('users.edit'), toggleActiveHandler);


export default router;