import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, register, verifyEmailHandler, resendVerificationHandler, refreshTokenHandler, logoutHandler } from './auth_controller';
import { authMiddleware } from '../../common/middlewares/auth_middleware';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Demasiados intentos. Espera 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { message: 'Demasiados registros desde esta IP. Espera 1 hora.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();

router.post('/register', registerLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refreshTokenHandler);
router.post('/logout', logoutHandler);
router.get('/verify-email', verifyEmailHandler);
router.post('/resend-verification', authMiddleware, resendVerificationHandler);

export default router;