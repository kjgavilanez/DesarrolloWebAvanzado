import { Request, Response, NextFunction } from 'express';
import { registerUser, loginUser, refreshSession, buildAuthCookieOptions, clearRefreshTokenCookie } from './auth_service';
import { registerSchema, loginSchema } from './auth_schema';
import { verifyEmail, sendVerification} from './email_verification_service';
import { AppError } from '../../common/errors/AppError';
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await registerUser(data);
    res.cookie('refreshToken', result.refreshToken, buildAuthCookieOptions());
    res.status(201).json(result);
  } catch (error: unknown) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginUser(data);
    res.cookie('refreshToken', result.refreshToken, buildAuthCookieOptions());
    res.status(200).json(result);
  } catch (error: unknown) {
    next(error);
  }
};

export const refreshTokenHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      throw new AppError('Refresh token requerido', 401);
    }

    const result = await refreshSession(token);
    res.cookie('refreshToken', result.refreshToken, buildAuthCookieOptions());
    res.status(200).json(result);
  } catch (error) {
    res.clearCookie('refreshToken', clearRefreshTokenCookie());
    next(error);
  }
};

export const logoutHandler = async (
  _req: Request,
  res: Response,
) => {
  res.clearCookie('refreshToken', clearRefreshTokenCookie());
  res.status(200).json({ message: 'Sesión cerrada' });
};

export const verifyEmailHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const token = String(req.query.token);
    if (!token) throw new AppError('Token requerido', 400);
    const result = await verifyEmail(token);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const resendVerificationHandler = async (
  req: Request, res: Response, next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError('No autenticado', 401);
    await sendVerification(userId);
    res.json({ message: 'Email de verificación enviado' });
  } catch (error) {
    next(error);
  }
};