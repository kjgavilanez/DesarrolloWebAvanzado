import { prisma } from '../../database/prisma';
import bcrypt from 'bcrypt';
import { AppError } from '../../common/errors/AppError';
import { validateEcuadorianDNI } from '../../common/utils/validators';
import { buildPaginatedResult, normalizePagination } from '../../common/utils/pagination';

export const getAllUsers = async (page = 1, limit = 20) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        emailVerifiedAt: true,
        role: {
          select: { id: true, name: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.user.count({ where: { deletedAt: null } }),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
      emailVerifiedAt: true,
      role: {
        select: { id: true, name: true }
      }
    }
  });

  if (!user) throw new AppError('Usuario no encontrado', 404);
  return user;
};

export const updateUser = async (
  id: string,
  data: { name?: string; email?: string },
) => {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
      role: { select: { id: true, name: true } }
    }
  });
};

export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
  roleName: string;
}) => {
  const existing = await prisma.user.findUnique({
    where: { email: data.email }
  });
  if (existing) throw new AppError('El email ya está registrado', 409);

  const role = await prisma.role.findUnique({
    where: { name: data.roleName }
  });
  if (!role) throw new AppError('Rol no encontrado', 404);

  const hashedPassword = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      roleId: role.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
      role: { select: { id: true, name: true } }
    }
  });
};

export const changeUserRole = async (userId: string, roleName: string) => {
  const role = await prisma.role.findUnique({
    where: { name: roleName }
  });
  if (!role) throw new AppError('Rol no encontrado', 404);

  return prisma.user.update({
    where: { id: userId },
    data: { roleId: role.id },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      role: { select: { id: true, name: true } }
    }
  });
};

export const toggleUserActive = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isActive: true }
  });
  if (!user) throw new AppError('Usuario no encontrado', 404);

  return prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      role: { select: { id: true, name: true } }
    }
  });
};

export const getMyCustomerProfile = async (userId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { userId }
  });
  if (!customer) throw new AppError('Perfil no encontrado', 404);
  return customer;
};

export const findCustomerByDni = async (dni: string) => {
  const normalizedDni = dni.trim();

  if (!validateEcuadorianDNI(normalizedDni)) {
    throw new AppError('Cédula ecuatoriana inválida', 400);
  }

  const customer = await prisma.customer.findUnique({
    where: { dni: normalizedDni },
  });

  if (!customer) {
    throw new AppError('Cliente no encontrado', 404);
  }

  return customer;
};

export const updateMyCustomerProfile = async (
  userId: string,
  data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    dni?: string;
    taxId?: string;
    birthDate?: string;
  }
) => {
  const customer = await prisma.customer.findUnique({
    where: { userId }
  });
  if (!customer) throw new AppError('Perfil no encontrado', 404);

  return prisma.customer.update({
    where: { userId },
    data: {
      ...data,
      birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
      dni: data.dni || null,
      taxId: data.taxId || null,
    }
  });
};