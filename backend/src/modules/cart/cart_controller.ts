import { Request, Response } from 'express';
import { addToCart, getCart, removeItem, updateCartItem, clearCart } from './cart_service';

const requireUser = (req: Request): Express.User => {
  if (!req.user) {
    throw new Error('Usuario no autenticado');
  }
  return req.user;
};

const getParam = (value: string | string[] | undefined): string => {
  if (typeof value === 'string') return value;
  throw new Error('Parámetro inválido');
};

export const viewCart = async (req: Request, res: Response) => {
  const user = requireUser(req);
  const cart = await getCart(user.userId);
  res.json(cart);
};

export const createCartItem = async (req: Request, res: Response) => {
  try {
    const user = requireUser(req);
    const { productId, quantity } = req.body as {
      productId: string;
      quantity: number;
    };
    const item = await addToCart(user.userId, productId, quantity);
    res.status(201).json(item);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(400).json({ message });
  }
};

export const updateCartItemController = async (
  req: Request,
  res: Response,
) => {
  try {
    const user = requireUser(req);
    const productId = getParam(req.params.productId);
    const { quantity } = req.body as { quantity: number };

    if (quantity == null || quantity <= 0) {
      return res.status(400).json({ message: 'Quantity inválida' });
    }

    const item = await updateCartItem(user.userId, productId, quantity);
    res.status(200).json(item);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(400).json({ message });
  }
};

export const removeCartItem = async (
  req: Request,
  res: Response,
) => {
  const user = requireUser(req);
  const productId = getParam(req.params.productId);

  await removeItem(user.userId, productId);
  res.json({ message: 'Producto eliminado del carrito' });
};

export const clearCartController = async (req: Request, res: Response) => {
  const user = requireUser(req);
  await clearCart(user.userId);
  res.json({ message: 'Carrito vaciado' });
};
