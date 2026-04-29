import { prisma } from '../../database/prisma';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { AppError } from '../../common/errors/AppError';
import { sendVerification } from './email_verification_service';


const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn']) || '1h';
const refreshTokenSecret = process.env.JWT_REFRESH_SECRET || jwtSecret;
const refreshTokenExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn']) || '7d';

if (!jwtSecret) {
  throw new Error('JWT_SECRET no está configurado');
}
if (!refreshTokenSecret) {
  throw new Error('JWT_REFRESH_SECRET no está configurado');
}

const buildTokenPayload = (user: {
  id: string;
  email: string;
  roleId: string | null;
  roleName: string | null;
}) => ({
  userId: user.id,
  email: user.email,
  roleId: user.roleId,
  roleName: user.roleName,
});

export const signAccessToken = (user: {
  id: string;
  email: string;
  roleId: string | null;
  roleName: string | null;
}) => jwt.sign(buildTokenPayload(user), jwtSecret, { expiresIn: jwtExpiresIn });

export const signRefreshToken = (user: {
  id: string;
  email: string;
  roleId: string | null;
  roleName: string | null;
}) => jwt.sign(buildTokenPayload(user), refreshTokenSecret, { expiresIn: refreshTokenExpiresIn });

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, refreshTokenSecret) as ReturnType<typeof buildTokenPayload>;

export const buildAuthCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new AppError('El usuario ya existe', 409);
  }

  const customerRole = await prisma.role.findUnique({
    where: { name: 'customer' },
  });

  if (!customerRole) {
    throw new AppError('Rol customer no encontrado. Ejecuta npm run seed', 500);
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      roleId: customerRole.id,
      customer: {
        create: {},
      },
    },
    include: {
      role: true,
    },
  });

  if (process.env.EMAIL_VERIFICATION_ENABLED === 'true') {
    await sendVerification(user.id);
  }

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    roleId: user.role?.id ?? null,
    roleName: user.role?.name ?? null,
  });
  const refreshToken = signRefreshToken({
    id: user.id,
    email: user.email,
    roleId: user.role?.id ?? null,
    roleName: user.role?.name ?? null,
  });

  return {
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.role?.id,
      roleName: user.role?.name,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
};

export const loginUser = async (data: { email: string; password: string }) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    include: { role: true },
  });

  if (!user) {
    throw new AppError('Credenciales incorrectas', 401);
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Credenciales incorrectas', 401);
  }

  //suspender cuenta
  if (!user.isActive) {
    throw new AppError('Cuenta suspendida. Contacta al soporte.', 403);
  }

  if (!user.role) {
    throw new AppError('Rol del usuario no encontrado', 403);
  }

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    roleId: user.role.id,
    roleName: user.role.name,
  });
  const refreshToken = signRefreshToken({
    id: user.id,
    email: user.email,
    roleId: user.role.id,
    roleName: user.role.name,
  });

  return {
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.role.id,
      roleName: user.role.name,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
};

export const refreshSession = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { role: true },
  });

  if (!user || !user.isActive || !user.role) {
    throw new AppError('Sesión inválida', 401);
  }

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    roleId: user.role.id,
    roleName: user.role.name,
  });

  const nextRefreshToken = signRefreshToken({
    id: user.id,
    email: user.email,
    roleId: user.role.id,
    roleName: user.role.name,
  });

  return {
    token,
    refreshToken: nextRefreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.role.id,
      roleName: user.role.name,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
};

export const clearRefreshTokenCookie = () => buildAuthCookieOptions();
