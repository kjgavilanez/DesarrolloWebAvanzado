import { Router } from 'express';
import {
  createProductHandler,
  getProductsHandler,
  getProductByIdHandler,
  updateProductHandler,
  deleteProductHandler,
  addProductImageHandler,
  deleteProductImageHandler,
} from './product_controller';
import { authMiddleware } from '../../common/middlewares/auth_middleware';
import { authorize } from '../../common/middlewares/authorize';
import { upload } from '../../common/middlewares/upload_middleware';

const router = Router();

// Rutas públicas
router.get('/', getProductsHandler);
router.get('/:id', getProductByIdHandler);

// Rutas protegidas
router.post('/',
  authMiddleware,
  authorize('products.create'),
  createProductHandler
);

router.put('/:id',
  authMiddleware,
  authorize('products.edit'),
  updateProductHandler
);

router.delete('/:id',
  authMiddleware,
  authorize('products.delete'),
  deleteProductHandler
);

// Rutas de imágenes
router.post('/:id/images',
  authMiddleware,
  authorize('products.edit'),
  upload.single('image'),
  addProductImageHandler
);

router.delete('/:id/images/:imageId',
  authMiddleware,
  authorize('products.edit'),
  deleteProductImageHandler
);

export default router;