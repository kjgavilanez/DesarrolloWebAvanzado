import { prisma } from '../../database/prisma';
import { AppError } from '../../common/errors/AppError';
import { validateEcuadorianDNI } from '../../common/utils/validators';
import { buildPaginatedResult, normalizePagination } from '../../common/utils/pagination';

export const getDashboardStats = async () => {
  const [totalUsers, totalOrders, totalRevenue, totalProducts] =
    await Promise.all([
      prisma.user.count(),
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
      prisma.product.count(),
    ]);

  return {
    totalUsers,
    totalOrders,
    totalRevenue: totalRevenue._sum.total || 0,
    totalProducts,
  };
};
export const getSalesByDay = async () => {
  const orders = await prisma.order.findMany({
    where: { status: 'paid' },
    select: {
      total: true,
      createdAt: true,
    },
  });
  const grouped: Record<string, number> = {};

  orders.forEach((order) => {
    const date = order.createdAt.toISOString().split('T')[0];
    if (!grouped[date]) grouped[date] = 0;
    grouped[date] += Number(order.total);
  });
  return Object.entries(grouped).map(([date, total]) => ({ date, total }));
};

//productos mas vendidos
export const getTopProducts = async () => {
  return prisma.orderItem.groupBy({
    by: ['productId'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  });
};

//usuarios recientes
export const getRecentUsers = async (page = 1, limit = 10) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.user.count(),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getCustomers = async (page = 1, limit = 20) => {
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
            createdAt: true,
            isActive: true,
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

export const updateCustomer = async (customerId: string, data: {
  firstName?: string;
  lastName?: string;
  phone?: string;
  dni?: string;
  taxId?: string;
}) => {
  if (data.dni && !validateEcuadorianDNI(data.dni)) {
    throw new AppError('Cédula ecuatoriana inválida', 400);
  }

  return prisma.customer.update({
    where: { id: customerId },
    data
  });
};

export const deleteCustomer = async (customerId: string) => {
  return prisma.customer.update({
    where: { id: customerId },
    data: { deletedAt: new Date() },
  });
};