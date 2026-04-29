import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres"),

  slug: z
    .string()
    .min(3, "El slug debe tener al menos 3 caracteres"),

  sku: z
    .string()
    .min(3, "El SKU debe tener al menos 3 caracteres"),

  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .optional()
    .or(z.literal("")),

  price: z
    .coerce.number()
    .min(0.01, "El precio debe ser mayor a 0"),

  categoryId: z
    .string()
    .uuid("La categoría debe ser un UUID válido")
    .optional()
    .or(z.literal("")),
});

export type ProductFormData = z.infer<typeof productSchema>;