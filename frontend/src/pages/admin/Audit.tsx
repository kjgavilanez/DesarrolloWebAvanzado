import { useEffect, useMemo, useState } from 'react';
import { listOrders } from '../../api/orders';
import { getUsers } from '../../api/users';
import Pagination from '../../components/ui/Pagination';
import type { Order, User } from '../../types';
import type { PaginationMeta } from '../../types';

const PAGE_SIZE = 10;

export default function AdminAudit() {
	const [orders, setOrders] = useState<Order[]>([]);
	const [users, setUsers] = useState<User[]>([]);
	const [pagination, setPagination] = useState<PaginationMeta | null>(null);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const loadAuditData = async () => {
			try {
				setLoading(true);
				const [ordersResponse, usersResponse] = await Promise.all([
					listOrders({ page, limit: PAGE_SIZE }),
					getUsers({ page, limit: PAGE_SIZE }),
				]);
				setOrders(ordersResponse.data.items);
				setUsers(usersResponse.data.items);
				setPagination(ordersResponse.data.pagination);
			} catch (requestError) {
				setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar auditoría');
			} finally {
				setLoading(false);
			}
		};

		void loadAuditData();
	}, [page]);

	const timeline = useMemo(() => {
		const orderEvents = orders.slice(0, 6).map((order) => ({
			id: `order-${order.id}`,
			type: 'Orden',
			title: `Orden ${order.orderNumber}`,
			detail: `Estado: ${order.status} · Total: $${Number(order.total).toFixed(2)}`,
			date: order.createdAt,
		}));

		const userEvents = users.slice(0, 6).map((user) => ({
			id: `user-${user.id}`,
			type: 'Usuario',
			title: `Alta de ${user.name}`,
			detail: user.email,
			date: user.createdAt,
		}));

		return [...orderEvents, ...userEvents]
			.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
			.slice(0, 10);
	}, [orders, users]);

	if (loading) {
		return <div className="px-4 py-10 text-slate-500">Cargando auditoría...</div>;
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Auditoría</p>
				<h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Bitácora del sistema</h1>
				<p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
					Trazabilidad de actividad reciente sobre órdenes y usuarios para control operativo.
				</p>
			</div>

			{error ? (
				<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
			) : null}

			<div className="grid gap-4 md:grid-cols-3">
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Eventos mostrados</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{timeline.length}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Órdenes analizadas</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{orders.length}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Usuarios analizados</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{users.length}</p>
				</div>
			</div>

			<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
				<h2 className="mb-4 text-lg font-semibold text-slate-900">Actividad reciente</h2>
				<div className="space-y-3">
					{timeline.map((event) => (
						<article key={event.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{event.type}</p>
								<p className="text-xs text-slate-500">{new Date(event.date).toLocaleString()}</p>
							</div>
							<h3 className="mt-1 text-base font-semibold text-slate-900">{event.title}</h3>
							<p className="mt-1 text-sm text-slate-600">{event.detail}</p>
						</article>
					))}
				</div>
				{pagination ? (
					<div className="mt-6">
						<Pagination
							page={pagination.page}
							totalPages={pagination.totalPages}
							total={pagination.total}
							limit={pagination.limit}
							onPageChange={setPage}
							label="registros"
						/>
					</div>
				) : null}
			</div>
		</div>
	);
}
