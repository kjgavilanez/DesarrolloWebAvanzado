import multer from 'multer';
import { AppError } from '../errors/AppError';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
    fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError('Tipo de archivo no permitido. Solo se permiten imágenes JPEG, JPG, PNG y WEBP.', 400));
    }
    }
});