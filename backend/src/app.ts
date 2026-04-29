import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import routes from './routes/index';
import { AppError } from './common/errors/AppError';

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Seguridad HTTP headers
app.use(helmet());
app.use(cookieParser());

// CORS
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  }),
);

// Limitar tamaño del body — evita ataques de payload gigante
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Sanitización de strings — elimina espacios extremos y caracteres peligrosos
app.use((req: Request, _res: Response, next: NextFunction) => {
  const sanitizeValue = (value: unknown): unknown => {
    if (typeof value === 'string') {
      return value
        .trim()
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<[^>]+>/g, '')
        .slice(0, 5000);
    }
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([k, v]) => [
          k,
          sanitizeValue(v),
        ])
      );
    }
    return value;
  };

  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query) as typeof req.query;

  next();
});

app.use('/api', routes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Recurso no encontrado' });
});

app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);

    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return res.status(409).json({ message: 'Ya existe un registro con ese dato' });
      }
      if (error.code === 'P2025') {
        return res.status(404).json({ message: 'Registro no encontrado' });
      }
    }

    if (error instanceof ZodError) {
      const message = error.issues.map((item) => item.message).join(', ');
      return res.status(400).json({ message });
    }

    return res.status(500).json({ message: 'Error interno del servidor' });
  },
);

export default app;