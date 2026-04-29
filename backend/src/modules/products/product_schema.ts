import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  sku: z.string().min(3),
  description: z.string().min(10).optional(),
  price: z.number().positive(),
  categoryId: z.string().uuid().optional(),
});

export const updateProductSchema = createProductSchema.partial();
