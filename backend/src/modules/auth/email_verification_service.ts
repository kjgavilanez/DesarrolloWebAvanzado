import crypto from 'crypto';
import { prisma } from '../../database/prisma';
import { AppError } from '../../common/errors/AppError';
import { sendVerificationEmail } from '../../config/email';

export const sendVerification = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });
  if (!user) throw new AppError('Usuario no encontrado', 404);
  if (user.emailVerifiedAt) throw new AppError('Email ya verificado', 400);

  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

  await prisma.user.update({
    where: { id: userId },
    data: {
      emailVerificationToken: token,
      emailVerificationExpires: expires,
    }
  });

  await sendVerificationEmail(user.email, user.name, token);
};

export const verifyEmail = async (token: string) => {
  const user = await prisma.user.findUnique({
    where: { emailVerificationToken: token }
  });

  if (!user) throw new AppError('Token inválido', 400);

  if (!user.emailVerificationExpires || user.emailVerificationExpires < new Date()) {
    throw new AppError('Token expirado', 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerifiedAt: new Date(),
      emailVerificationToken: null,
      emailVerificationExpires: null,
    }
  });

  return { message: 'Email verificado correctamente' };
};