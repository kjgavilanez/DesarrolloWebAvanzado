import { prisma } from '../../database/prisma';
import { buildPaginatedResult, normalizePagination } from '../../common/utils/pagination';

export const getSupportOrders = async (page = 1, limit = 20) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      include: {
        customer: { include: { user: true } },
        items: { include: { product: true } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.order.count(),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const updateOrderStatus = async (orderId: string, status: string) => {
  return prisma.order.update({
    where: { id: orderId },
    data: { status: status as any },
  });
};

export const getSupportCustomers = async (page = 1, limit = 20) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const where = {
    deletedAt: null,
    user: {
      role: { name: 'customer' },
    },
  };

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      select: {
        id: true,
        userId: true,
        dni: true,
        firstName: true,
        lastName: true,
        phone: true,
        birthDate: true,
        taxId: true,
        whatsappOptIn: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
            createdAt: true,
          },
        },
        orders: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.customer.count({ where }),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getSupportPayments = async (page = 1, limit = 20) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      include: { order: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.payment.count(),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getSupportInventory = async (page = 1, limit = 20) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.inventory.findMany({
      where: {
        product: {
          deletedAt: null,
        },
      },
      include: { product: true },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.inventory.count({
      where: {
        product: {
          deletedAt: null,
        },
      },
    }),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getSupportReports = async () => {
  const [totalOrders, totalRevenue, totalCustomers] = await Promise.all([
    prisma.order.count(),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: 'completed' },
    }),
    prisma.customer.count(),
  ]);

  return {
    totalOrders,
    totalRevenue: totalRevenue._sum.amount ?? 0,
    totalCustomers,
  };
};