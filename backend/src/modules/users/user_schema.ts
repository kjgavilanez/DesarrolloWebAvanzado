import { z } from 'zod';
import { validateEcuadorianDNI, validateEcuadorianRUC } from '../../common/utils/validators';

export const updateUserSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
});

export const updateCustomerSchema = z.object({
  firstName: z.string().min(2, 'Nombre muy corto').optional(),
  lastName: z.string().min(2, 'Apellido muy corto').optional(),
  phone: z.string().regex(/^\+?[\d\s\-]{7,15}$/, 'Teléfono inválido').optional(),
  birthDate: z.string().optional(),
  dni: z
    .string()
    .length(10, 'La cédula debe tener 10 dígitos')
    .refine(validateEcuadorianDNI, 'Cédula ecuatoriana inválida')
    .optional(),
  taxId: z
    .string()
    .length(13, 'El RUC debe tener 13 dígitos')
    .refine(validateEcuadorianRUC, 'RUC ecuatoriano inválido')
    .optional(),
});