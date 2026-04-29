import { prisma } from '../../database/prisma';

const getCustomerByUserId = async (userId: string) => {
  const customer = await prisma.customer.findUnique({ where: { userId } });
  if (!customer) {
    throw new Error('Cliente no encontrado para el usuario');
  }
  return customer;
};

export const getOrCreateCart = async (userId: string) => {
  const customer = await getCustomerByUserId(userId);

  let cart = await prisma.cart.findFirst({
    where: { customerId: customer.id, status: 'active' },
    include: { items: { include: { product: true } } },
  });

  if (!cart) {
    const cartExpiration = new Date();
    cartExpiration.setDate(cartExpiration.getDate() + 1);

    cart = await prisma.cart.create({
      data: { customerId: customer.id, expiresAt: cartExpiration },
      include: { items: { include: { product: true } } },
    });
  }

  return cart;
};

export const addToCart = async (
  userId: string,
  productId: string,
  quantity: number,
) => {
  const cart = await getOrCreateCart(userId);
  const product = await prisma.product.findUnique({ where: { id: productId } });

  if (!product) {
    throw new Error('Producto no existe');
  }
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  if (existingItem) {
    return await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
      include: { product: true },
    });
  }
  return prisma.cartItem.create({
    data: {
      cartId: cart.id,
      productId,
      quantity,
      priceSnapshot: product.price,
    },
    include: { product: true },
  });
};

export const getCart = async (userId: string) => {
  const customer = await getCustomerByUserId(userId);
  return prisma.cart.findFirst({
    where: { customerId: customer.id },
    include: { items: { include: { product: true } } },
  });
};

export const updateCartItem = async (
  userId: string,
  productId: string,
  quantity: number,
) => {
  const cart = await getOrCreateCart(userId);
  if (quantity <= 0) {
    throw new Error('La cantidad debe ser mayor que 0');
  }

  const item = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  if (!item) {
    throw new Error('El producto no está en el carrito');
  }

  return prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
    include: { product: true },
  });
};

export const removeItem = async (userId: string, productId: string) => {
  const cart = await getOrCreateCart(userId);
  return prisma.cartItem.delete({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });
};

export const clearCart = async (userId: string) => {
  const cart = await getOrCreateCart(userId);
  return prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
};
