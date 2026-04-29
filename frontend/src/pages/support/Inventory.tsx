import { useEffect, useMemo, useState } from 'react';
import { getProducts } from '../../api/products';
import Pagination from '../../components/ui/Pagination';
import type { Product } from '../../types';
import type { PaginationMeta } from '../../types';

type InventoryFilter = 'all' | 'active' | 'inactive';

export default function SupportInventory() {
	const [products, setProducts] = useState<Product[]>([]);
	const [pagination, setPagination] = useState<PaginationMeta | null>(null);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [query, setQuery] = useState('');
	const [filter, setFilter] = useState<InventoryFilter>('all');

	useEffect(() => {
		const loadProducts = async () => {
			try {
				setLoading(true);
				const { data } = await getProducts({ page, limit: 10, search: query });
				setProducts(data.items);
				setPagination(data.pagination);
			} catch (requestError) {
				setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar inventario');
			} finally {
				setLoading(false);
			}
		};

		void loadProducts();
	}, [page, query]);

	const filtered = useMemo(() => {
		return products.filter((product) => {
			const matchesFilter =
				filter === 'all' ||
				(filter === 'active' && product.isActive) ||
				(filter === 'inactive' && !product.isActive);

			const normalized = query.trim().toLowerCase();
			if (!normalized) {
				return matchesFilter;
			}

			const searchable = `${product.name} ${product.sku} ${product.slug}`.toLowerCase();
			return matchesFilter && searchable.includes(normalized);
		});
	}, [products, query, filter]);

	const activeCount = products.filter((product) => product.isActive).length;

	if (loading) {
		return <div className="px-4 py-10 text-slate-500">Cargando inventario...</div>;
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Soporte</p>
				<h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Inventario</h1>
				<p className="mt-2 text-sm text-slate-600">Consulta rápida de productos para atención y validación de catálogo.</p>
			</div>

			{error ? (
				<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
			) : null}

			<div className="grid gap-4 md:grid-cols-3">
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Productos</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{products.length}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Activos</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{activeCount}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Mostrando</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{filtered.length}</p>
				</div>
			</div>

			<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
				<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<input
						value={query}
						onChange={(event) => {
							setPage(1);
							setQuery(event.target.value);
						}}
						placeholder="Buscar por nombre o SKU"
						className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 md:max-w-md"
					/>
					<select
						value={filter}
						onChange={(event) => setFilter(event.target.value as InventoryFilter)}
						className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
					>
						<option value="all">Todos</option>
						<option value="active">Solo activos</option>
						<option value="inactive">Solo inactivos</option>
					</select>
				</div>
			</div>

			<div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
				<div className="overflow-x-auto">
					<table className="min-w-full divide-y divide-slate-200">
						<thead className="bg-slate-50 text-left text-sm text-slate-600">
							<tr>
								<th className="px-6 py-4">Producto</th>
								<th className="px-6 py-4">SKU</th>
								<th className="px-6 py-4">Slug</th>
								<th className="px-6 py-4 text-right">Precio</th>
								<th className="px-6 py-4 text-right">Estado</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100 text-sm text-slate-700">
							{filtered.map((product) => (
								<tr key={product.id}>
									<td className="px-6 py-4 font-medium text-slate-900">{product.name}</td>
									<td className="px-6 py-4">{product.sku}</td>
									<td className="px-6 py-4">{product.slug}</td>
									<td className="px-6 py-4 text-right">${Number(product.price).toFixed(2)}</td>
									<td className="px-6 py-4 text-right">
										<span
											className={`rounded-full px-3 py-1 text-xs font-semibold ${
												product.isActive
													? 'bg-emerald-100 text-emerald-700'
													: 'bg-slate-200 text-slate-600'
											}`}
										>
											{product.isActive ? 'Activo' : 'Inactivo'}
										</span>
									</td>
								</tr>
							))}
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
