import { useEffect, useMemo, useState } from 'react';
import { getProducts } from '../../api/products';
import Pagination from '../../components/ui/Pagination';
import type { Product } from '../../types';
import type { PaginationMeta } from '../../types';

const PAGE_SIZE = 10;

export default function AdminInventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await getProducts({ page, limit: PAGE_SIZE, search });
        setProducts(data.items);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo cargar inventario');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [page, search]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive).length;
    const sinStock = products.filter((p) => 
      !p.inventory || (p.inventory.stock - p.inventory.reservedStock) <= 0
    ).length;
    return { total, active, sinStock };
  }, [products]);

  if (loading) return <div className="px-4 py-10 text-slate-500">Cargando inventario...</div>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Inventario</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Control de inventario</h1>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Productos en página</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{pagination?.limit ? Math.min(pagination.limit, stats.total) : stats.total}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Activos en página</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{stats.active}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Sin stock en página</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{stats.sinStock}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-600">Buscar por nombre o SKU</span>
          <input
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Ej. camisa, SKU-001"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 text-left text-sm text-slate-600">
              <tr>
                <th className="px-6 py-4">Producto</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4 text-right">Precio</th>
                <th className="px-6 py-4 text-right">Stock total</th>
                <th className="px-6 py-4 text-right">Reservado</th>
                <th className="px-6 py-4 text-right">Disponible</th>
                <th className="px-6 py-4 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    No hay productos registrados aún
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const stock = product.inventory?.stock ?? 0;
                  const reserved = product.inventory?.reservedStock ?? 0;
                  const available = stock - reserved;
                  return (
                    <tr key={product.id}>
                      <td className="px-6 py-4 font-medium text-slate-900">{product.name}</td>
                      <td className="px-6 py-4">{product.sku}</td>
                      <td className="px-6 py-4 text-right">${Number(product.price).toFixed(2)}</td>
                      <td className="px-6 py-4 text-right">{stock}</td>
                      <td className="px-6 py-4 text-right">{reserved}</td>
                      <td className="px-6 py-4 text-right font-semibold">{available}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          available > 0
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {available > 0 ? 'En stock' : 'Sin stock'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination ? (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
          label="productos"
        />
      ) : null}
    </div>
  );
}