import { prisma } from '../../database/prisma';
import { AppError } from '../../common/errors/AppError';
import { buildPaginatedResult, normalizePagination } from '../../common/utils/pagination';

const getCustomerByUserId = async (userId: string) => {
  const customer = await prisma.customer.findUnique({ where: { userId } });
  if (!customer) throw new AppError('Cliente no encontrado', 404);
  return customer;
};

const getOrderByIdAndUser = async (orderId: string, userId: string) => {
  const customer = await getCustomerByUserId(userId);
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.customerId !== customer.id) {
    throw new AppError('Orden no encontrada', 404);
  }
  return order;
};

export const checkout = async (userId: string) => {
  const customer = await getCustomerByUserId(userId);

  const cart = await prisma.cart.findFirst({
    where: { customerId: customer.id },
    include: { items: { include: { product: true } } },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError('El carrito está vacío', 400);
  }

  const address = await prisma.address.findFirst({
    where: { customerId: customer.id, isDefault: true },
  });

  if (!address) {
    throw new AppError('Se requiere una dirección predeterminada para completar la compra', 400);
  }

  // Validar stock de cada producto ANTES de crear la orden
  for (const item of cart.items) {
    const inventory = await prisma.inventory.findUnique({
      where: { productId: item.productId }
    });

    if (!inventory) {
      throw new AppError(
        `El producto "${item.product.name}" no tiene inventario registrado`, 400
      );
    }

    const available = inventory.stock - inventory.reservedStock;

    if (available < item.quantity) {
      throw new AppError(
        `Stock insuficiente para "${item.product.name}". Disponible: ${available}, solicitado: ${item.quantity}`, 400
      );
    }

    if (!item.product.isActive) {
      throw new AppError(
        `El producto "${item.product.name}" ya no está disponible`, 400
      );
    }
  }

  const subtotal = cart.items.reduce(
    (sum, item) => sum + Number(item.priceSnapshot) * item.quantity, 0
  );
  const tax = Number((subtotal * 0.15).toFixed(2)); // IVA Ecuador 15%
  const shippingCost = 0;
  const total = Number((subtotal + tax + shippingCost).toFixed(2));

  // Todo en una sola transacción — si algo falla, todo se revierte
  const order = await prisma.$transaction(async (tx) => {

    // 1. Crear la orden
    const newOrder = await tx.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}`,
        customerId: customer.id,
        addressId: address.id,
        status: 'pending',
        subtotal,
        tax,
        shippingCost,
        total,
        currency: 'USD',
        placedAt: new Date(),
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            sku: item.product.sku,
            price: item.priceSnapshot,
            quantity: item.quantity,
            total: Number((Number(item.priceSnapshot) * item.quantity).toFixed(2)),
          })),
        },
      },
      include: { items: true },
    });

    // 2. Reservar stock de cada producto
    for (const item of cart.items) {
      await tx.inventory.update({
        where: { productId: item.productId },
        data: { reservedStock: { increment: item.quantity } }
      });

      // 3. Registrar movimiento de inventario
      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          type: 'reserve',
          quantity: item.quantity,
          referenceType: 'order',
          referenceId: newOrder.id,
        }
      });
    }

    // 4. Vaciar el carrito
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    // 5. Registrar historial de estado
    await tx.orderStatusHistory.create({
      data: { orderId: newOrder.id, status: 'pending' }
    });

    return newOrder;
  });

  return order;
};

export const getUserOrders = async (userId: string, page = 1, limit = 20) => {
  const customer = await getCustomerByUserId(userId);
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where: { customerId: customer.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.order.count({ where: { customerId: customer.id } }),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getAllOrders = async (page = 1, limit = 20) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      include: {
        items: { include: { product: true } },
        customer: { include: { user: true } },
        address: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.order.count(),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getOrderByIdForRole = async (
  orderId: string,
  roleName: string,
  userId: string,
) => {
  if (roleName === 'customer') {
    const order = await getOrderByIdAndUser(orderId, userId);
    return prisma.order.findUnique({
      where: { id: order.id },
      include: { items: { include: { product: true } } },
    });
  }
  return prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } } },
  });
};

export const cancelOrder = async (
  orderId: string,
  userId: string,
  roleName: string,
) => {
  const order = roleName === 'customer'
    ? await getOrderByIdAndUser(orderId, userId)
    : await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) throw new AppError('Orden no encontrada', 404);
  if (order.status !== 'pending') {
    throw new AppError('Solo se pueden cancelar órdenes pendientes', 400);
  }

  // Transacción para cancelar y liberar stock
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: { status: 'cancelled' },
    });

    // Liberar stock reservado
    const orderItems = await tx.orderItem.findMany({ where: { orderId } });

    for (const item of orderItems) {
      await tx.inventory.update({
        where: { productId: item.productId },
        data: { reservedStock: { decrement: item.quantity } }
      });

      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          type: 'release',
          quantity: item.quantity,
          referenceType: 'order',
          referenceId: orderId,
        }
      });
    }

    await tx.orderStatusHistory.create({
      data: { orderId, status: 'cancelled' }
    });

    return updated;
  });
};

export const completeOrder = async (
  orderId: string,
  userId: string,
  roleName: string,
) => {
  const order = roleName === 'customer'
    ? await getOrderByIdAndUser(orderId, userId)
    : await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) throw new AppError('Orden no encontrada', 404);
  if (order.status !== 'paid') {
    throw new AppError('Solo se pueden completar órdenes pagadas', 400);
  }

  // Transacción para completar y descontar stock definitivamente
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: { status: 'completed' },
    });

    const orderItems = await tx.orderItem.findMany({ where: { orderId } });

    for (const item of orderItems) {
      // Descontar stock real y liberar reserva
      await tx.inventory.update({
        where: { productId: item.productId },
        data: {
          stock: { decrement: item.quantity },
          reservedStock: { decrement: item.quantity }
        }
      });

      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          type: 'out',
          quantity: item.quantity,
          referenceType: 'order',
          referenceId: orderId,
        }
      });
    }

    await tx.orderStatusHistory.create({
      data: { orderId, status: 'completed' }
    });

    return updated;
  });
};

export const payOrder = async (
  orderId: string,
  userId: string,
  roleName: string,
) => {
  const order = roleName === 'customer'
    ? await getOrderByIdAndUser(orderId, userId)
    : await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) throw new AppError('Orden no encontrada', 404);
  if (order.status !== 'pending') {
    throw new AppError('Solo se pueden pagar órdenes pendientes', 400);
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: { status: 'paid' },
    });

    await tx.orderStatusHistory.create({
      data: { orderId, status: 'paid' }
    });

    return updated;
  });
};