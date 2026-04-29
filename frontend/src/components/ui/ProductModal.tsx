import { useEffect, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Resolver } from 'react-hook-form';
import { productSchema, type ProductFormData } from '../../schemas/product_schema';
import type { Product, ProductImage } from '../../types';
import { uploadProductImage, deleteProductImage } from '../../api/products';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ProductFormData) => Promise<void> | void;
  product: Product | null;
}

const emptyValues: ProductFormData = {
  name: '',
  slug: '',
  sku: '',
  description: '',
  price: 0,
  categoryId: '',
};

export default function ProductModal({
  isOpen,
  onClose,
  onSubmit,
  product,
}: ProductModalProps) {
  const [images, setImages] = useState<ProductImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as Resolver<ProductFormData>,
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        description: product.description ?? '',
        price: Number(product.price),
        categoryId: product.categoryId ?? '',
      });
      setImages(product.images ?? []);
    } else {
      reset(emptyValues);
      setImages([]);
    }
    setImageError(null);
  }, [product, reset]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !product) return;

    if (images.length >= 4) {
      setImageError('Máximo 4 imágenes por producto');
      return;
    }

    setUploading(true);
    setImageError(null);

    try {
      const { data } = await uploadProductImage(product.id, file);
      setImages((prev) => [...prev, data as ProductImage]);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Error al subir imagen');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!product) return;
    try {
      await deleteProductImage(product.id, imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Error al eliminar imagen');
    }
  };

  const onSubmitForm: SubmitHandler<ProductFormData> = async (data) => {
    await onSubmit(data);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              {product ? 'Editar producto' : 'Nuevo producto'}
            </h2>
            <p className="text-sm text-slate-500">Completa los campos necesarios del catálogo.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            Cerrar
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmitForm)} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="name">
              Nombre
            </label>
            <input
              id="name"
              {...register('name')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500"
              placeholder="Producto"
              disabled={isSubmitting}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="slug">
              Slug
            </label>
            <input
              id="slug"
              {...register('slug')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500"
              placeholder="producto-ejemplo"
              disabled={isSubmitting}
            />
            {errors.slug && <p className="mt-1 text-sm text-red-600">{errors.slug.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="sku">
              SKU
            </label>
            <input
              id="sku"
              {...register('sku')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500"
              placeholder="SKU-001"
              disabled={isSubmitting}
            />
            {errors.sku && <p className="mt-1 text-sm text-red-600">{errors.sku.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="description">
              Descripción
            </label>
            <textarea
              id="description"
              rows={3}
              {...register('description')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500"
              placeholder="Descripción del producto"
              disabled={isSubmitting}
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="price">
              Precio
            </label>
            <input
              id="price"
              type="number"
              step="0.01"
              {...register('price', { valueAsNumber: true })}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500"
              placeholder="0.00"
              disabled={isSubmitting}
            />
            {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="categoryId">
              Categoría
            </label>
            <input
              id="categoryId"
              {...register('categoryId')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500"
              placeholder="UUID de categoría"
              disabled={isSubmitting}
            />
            {errors.categoryId && <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>}
          </div>

          {/* Sección de imágenes — solo disponible al editar */}
          {product && (
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Imágenes ({images.length}/4)
              </label>

              {imageError && (
                <div className="mb-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                  {imageError}
                </div>
              )}

              <div className="grid grid-cols-4 gap-3">
                {images.map((img) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={img.url}
                      alt="Imagen del producto"
                      className="h-24 w-full rounded-xl object-cover border border-slate-200"
                    />
                    {img.isMain && (
                      <span className="absolute top-1 left-1 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-semibold text-white">
                        Principal
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      className="absolute top-1 right-1 hidden group-hover:flex items-center justify-center w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold"
                    >
                      x
                    </button>
                  </div>
                ))}

                {images.length < 4 && (
                  <label className="flex h-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-emerald-400 hover:text-emerald-500 transition-colors">
                    {uploading ? (
                      <span className="text-xs">Subiendo...</span>
                    ) : (
                      <span className="text-2xl">+</span>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-400">
                JPG, PNG o WebP. Máximo 5MB por imagen. La primera imagen será la principal.
              </p>
            </div>
          )}

          {!product && (
            <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              Guarda el producto primero para poder agregar imágenes.
            </div>
          )}

          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isSubmitting || uploading}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}