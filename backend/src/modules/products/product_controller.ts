import { Request, Response, NextFunction } from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  addProductImage,
  deleteProductImage,
} from './product_service';
import { AppError } from '../../common/errors/AppError';
import { normalizePagination } from '../../common/utils/pagination';

export const createProductHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const product = await createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const getProductsHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const { page, limit } = normalizePagination({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
    });
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const products = await getProducts(page, limit, search);
    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductByIdHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const product = await getProductById(String(req.params.id));
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProductHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const product = await updateProduct(String(req.params.id), req.body);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const deleteProductHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    await deleteProduct(String(req.params.id));
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

export const addProductImageHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    if (!req.file) {
      throw new AppError('No se envió ninguna imagen', 400);
    }
    const image = await addProductImage(String(req.params.id), req.file.buffer);
    res.status(201).json(image);
  } catch (error) {
    next(error);
  }
};

export const deleteProductImageHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    await deleteProductImage(String(req.params.imageId));
    res.json({ message: 'Imagen eliminada correctamente' });
  } catch (error) {
    next(error);
  }
};