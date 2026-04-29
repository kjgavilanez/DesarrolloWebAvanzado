import { useEffect, useMemo, useState } from 'react';
import { getDashboard, getRecentUsers, getSales, getTopProducts } from '../../api/admin';
import type { DashboardStats, RecentUser, SalesData, TopProduct } from '../../api/admin';
import Pagination from '../../components/ui/Pagination';
import type { PaginationMeta } from '../../types';

const RECENT_USERS_PAGE_SIZE = 5;

export default function AdminReports() {
	const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
	const [sales, setSales] = useState<SalesData[]>([]);
	const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
	const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
	const [recentUsersPagination, setRecentUsersPagination] = useState<PaginationMeta | null>(null);
	const [recentUsersPage, setRecentUsersPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const loadReports = async () => {
			try {
				const [dashboardRes, salesRes, topProductsRes, usersRes] = await Promise.all([
					getDashboard(),
					getSales(),
					getTopProducts(),
					getRecentUsers({ page: recentUsersPage, limit: RECENT_USERS_PAGE_SIZE }),
				]);

				setDashboard(dashboardRes.data);
				setSales(salesRes.data);
				setTopProducts(topProductsRes.data);
				setRecentUsers(usersRes.data.items);
				setRecentUsersPagination(usersRes.data.pagination);
			} catch (requestError) {
				setError(requestError instanceof Error ? requestError.message : 'No se pudieron cargar reportes');
			} finally {
				setLoading(false);
			}
		};

		void loadReports();
	}, [recentUsersPage]);

	const totalSalesRecords = sales.length;
	const totalSalesAmount = useMemo(
		() => sales.reduce((acc, entry) => acc + Number(entry.total), 0),
		[sales],
	);

	if (loading) {
		return <div className="px-4 py-10 text-slate-500">Cargando reportes...</div>;
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Reportes</p>
				<h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Analítica de negocio</h1>
			</div>

			{error ? (
				<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
			) : null}

			<div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:col-span-2">
					<p className="text-sm text-slate-500">Ventas acumuladas (serie)</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">${totalSalesAmount.toFixed(2)}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Registros de ventas</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{totalSalesRecords}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Usuarios totales</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{dashboard?.totalUsers ?? 0}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Órdenes totales</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{dashboard?.totalOrders ?? 0}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Productos totales</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{dashboard?.totalProducts ?? 0}</p>
				</div>
			</div>

			<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
				<h2 className="mb-4 text-lg font-semibold text-slate-900">Ventas por día</h2>
				<div className="overflow-x-auto">
					<table className="min-w-full divide-y divide-slate-200">
						<thead className="bg-slate-50 text-left text-sm text-slate-600">
							<tr>
								<th className="px-6 py-4">Fecha</th>
								<th className="px-6 py-4 text-right">Monto</th>
								<th className="px-6 py-4 text-right">Registros</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100 text-sm text-slate-700">
							{sales.map((entry) => (
								<tr key={entry.date}>
									<td className="px-6 py-4 font-medium text-slate-900">{entry.date}</td>
									<td className="px-6 py-4 text-right">${Number(entry.total).toFixed(2)}</td>
									<td className="px-6 py-4 text-right">{entry.count ?? 1}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			<div className="grid gap-6 xl:grid-cols-2">
				<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
					<h2 className="mb-4 text-lg font-semibold text-slate-900">Top productos</h2>
					<div className="space-y-3">
						{topProducts.map((product) => (
							<div key={product.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
								<p className="text-sm font-semibold text-slate-900">{product.name}</p>
								<p className="mt-1 text-sm text-slate-600">Ventas: {product.sales}</p>
								<p className="mt-1 text-sm text-slate-600">Ingreso: ${Number(product.revenue).toFixed(2)}</p>
							</div>
						))}
					</div>
				</div>

				<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
					<h2 className="mb-4 text-lg font-semibold text-slate-900">Usuarios recientes</h2>
					<div className="space-y-3">
						{recentUsers.map((user) => (
							<div key={user.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
								<p className="text-sm font-semibold text-slate-900">{user.name}</p>
								<p className="mt-1 text-sm text-slate-600">{user.email}</p>
								<p className="mt-1 text-xs text-slate-500">{new Date(user.createdAt).toLocaleString()}</p>
							</div>
						))}
					</div>
					{recentUsersPagination ? (
						<div className="mt-6">
							<Pagination
								page={recentUsersPagination.page}
								totalPages={recentUsersPagination.totalPages}
								total={recentUsersPagination.total}
								limit={recentUsersPagination.limit}
								onPageChange={setRecentUsersPage}
								label="usuarios"
							/>
						</div>
					) : null}
				</div>
			</div>
		</div>
	);
}
