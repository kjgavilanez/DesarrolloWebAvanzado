import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder } from '../../api/orders';
import { viewCart } from '../../api/cart';

export default function Checkout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasItems, setHasItems] = useState(false);

  useEffect(() => {
    const loadCart = async () => {
      try {
        const { data } = await viewCart();
        setHasItems(Boolean(data.items.length));
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar el carrito');
      } finally {
        setLoading(false);
      }
    };

    void loadCart();
  }, []);

  const handleCheckout = async () => {
    setSubmitting(true);
    setError(null);

    try {
      await createOrder();
      navigate('/orders', { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo completar la compra');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 py-12">
        <p className="text-sm font-medium text-slate-500">Preparando checkout...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Checkout</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Confirmar compra</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Esta acción generará una orden con el contenido actual de tu carrito.
        </p>

        {error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {!hasItems ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            No hay productos en el carrito.
            <Link to="/shop" className="ml-1 font-semibold underline">
              Volver a la tienda
            </Link>
          </div>
        ) : null}

        <div className="mt-8 flex justify-end gap-3">
          <Link to="/cart" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">
            Revisar carrito
          </Link>
          <button
            onClick={handleCheckout}
            disabled={!hasItems || submitting}
            className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? 'Confirmando...' : 'Confirmar compra'}
          </button>
        </div>
      </div>
    </div>
  );
}