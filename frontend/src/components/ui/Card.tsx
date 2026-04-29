import { useState } from 'react';
import type { Product } from '../../types';
import { addToCart } from '../../api/cart';

interface CardProps {
  product: Product;
}

export default function Card({ product }: CardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const hasStock = product.inventory ? (product.inventory.stock - product.inventory?.reservedStock) > 0 : false;

  const handleAddToCart = async () => {
    if (!hasStock) return;

    setIsAdding(true);
    try {
      await addToCart({ productId: product.id, quantity: 1 });
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-[2rem] border border-[#e2ddd6] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="p-6">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold text-[#1a1a1a]">
          {product.name}
          </h3>
          <span className="rounded-full border border-[#e2ddd6] bg-[#faf8f5] px-3 py-1 text-xs font-medium text-[#6b6b6b]">
            {product.sku}
          </span>
        </div>

        {product.description && (
          <p className="mb-4 text-sm text-[#6b6b6b] line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="mb-4 flex items-center justify-between">
          <span className="text-2xl font-bold text-[#1a1a1a]">
            ${Number(product.price).toFixed(2)}
          </span>
          <span className={`text-sm font-medium ${hasStock ? 'text-emerald-600' : 'text-rose-600'}`}>
            {hasStock 
              ? `${product.inventory!.stock - product.inventory!.reservedStock} disponibles` 
              : 'Sin stock'
            }
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={!hasStock || isAdding}
          className="w-full rounded-full bg-[#e63946] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#b82d38] disabled:cursor-not-allowed disabled:bg-[#d7cfc6]"
        >
          {isAdding
            ? 'Agregando...'
            : !hasStock
            ? 'Sin stock'
            : 'Agregar al carrito'
          }
        </button>
      </div>
    </div>
  );
}