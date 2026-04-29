import { z } from 'zod';
import { validateEcuadorianDNI, validateEcuadorianRUC } from '../utils/validators';

export const updateCustomerSchema = z.object({
  firstName: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .optional(),
  lastName: z
    .string()
    .min(2, 'El apellido debe tener al menos 2 caracteres')
    .optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-]{7,15}$/, 'Teléfono inválido')
    .optional(),
  birthDate: z
    .string()
    .optional(),
  dni: z
    .string()
    .length(10, 'La cédula debe tener exactamente 10 dígitos')
    .refine(validateEcuadorianDNI, 'Cédula ecuatoriana inválida')
    .optional()
    .or(z.literal('')),
  taxId: z
    .string()
    .length(13, 'El RUC debe tener exactamente 13 dígitos')
    .refine(validateEcuadorianRUC, 'RUC inválido')
    .optional()
    .or(z.literal('')),
});

export type UpdateCustomerFormData = z.infer<typeof updateCustomerSchema>;