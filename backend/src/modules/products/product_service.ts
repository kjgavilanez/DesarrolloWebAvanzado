import { prisma } from '../../database/prisma';
import { Product, Prisma } from '@prisma/client';
import cloudinary from '../../config/cloudinary';
import { AppError } from '../../common/errors/AppError';
import { buildPaginatedResult, normalizePagination } from '../../common/utils/pagination';

// Configurar Cloudinary


export const createProduct = async (
  data: Prisma.ProductCreateInput,
): Promise<Product> => {
  return prisma.product.create({ data });
};

export const addProductImage = async (productId: string, file: Buffer) => {
  const imageCount = await prisma.productImage.count({
    where: { productId }
  });

  if (imageCount >= 4) {
    throw new AppError('Máximo 4 imágenes por producto', 400);
  }

  // Cloudinary no acepta Buffer directo — necesita base64 o stream
  const base64 = `data:image/jpeg;base64,${file.toString('base64')}`;

  const result = await cloudinary.uploader.upload(base64, {
    folder: `tienda/products/${productId}`,
    transformation: [
      { width: 800, height: 800, crop: 'limit' },
      { quality: 'auto' },
      { format: 'webp' }
    ]
  });

  return prisma.productImage.create({
    data: {
      productId,
      url: result.secure_url,
      publicId: result.public_id,
      isMain: imageCount === 0
    }
  });
};

export const deleteProductImage = async (imageId: string) => {
  const image = await prisma.productImage.findUnique({
    where: { id: imageId }
  });

  if (!image) throw new AppError('Imagen no encontrada', 404);

  // Eliminar de Cloudinary primero
  await cloudinary.uploader.destroy(image.publicId);

  // Luego eliminar de la BD
  return prisma.productImage.delete({
    where: { id: imageId }
  });
};

export const getProducts = async (page = 1, limit = 20, search?: string) => {
  const { skip, limit: normalizedLimit, page: normalizedPage } = normalizePagination({ page, limit });

  const normalizedSearch = search?.trim();
  const where = {
    deletedAt: null,
    ...(normalizedSearch
      ? {
          OR: [
            {
              name: {
                contains: normalizedSearch,
                mode: 'insensitive' as const,
              },
            },
            {
              sku: {
                contains: normalizedSearch,
                mode: 'insensitive' as const,
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: {
          orderBy: { isMain: 'desc' }
        },
        inventory: true,
        category: true
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: normalizedLimit,
    }),
    prisma.product.count({ where }),
  ]);

  return buildPaginatedResult(items, total, normalizedPage, normalizedLimit);
};

export const getProductById = async (id: string): Promise<Product> => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: true,
      inventory: true,
      category: true
    }
  });

  if (!product) throw new AppError('Producto no encontrado', 404);
  return product;
};

export const updateProduct = async (
  id: string,
  data: Prisma.ProductUpdateInput,
): Promise<Product> => {
  return prisma.product.update({
    where: { id },
    data
  });
};

export const deleteProduct = async (id: string): Promise<Product> => {
  return prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() }  // soft delete
  });
};