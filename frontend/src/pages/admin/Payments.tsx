import { useEffect, useMemo, useState } from 'react';
import { listOrders } from '../../api/orders';
import Pagination from '../../components/ui/Pagination';
import type { Order } from '../../types';
import type { PaginationMeta } from '../../types';

const PAGE_SIZE = 10;

const paymentStatus = (orderStatus: Order['status']) => {
	if (orderStatus === 'paid' || orderStatus === 'completed' || orderStatus === 'shipped') {
		return 'Pagado';
	}
	if (orderStatus === 'cancelled') {
		return 'Cancelado';
	}
	return 'Pendiente';
};

export default function AdminPayments() {
	const [orders, setOrders] = useState<Order[]>([]);
	const [pagination, setPagination] = useState<PaginationMeta | null>(null);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [statusFilter, setStatusFilter] = useState<'all' | 'Pagado' | 'Pendiente' | 'Cancelado'>('all');

	useEffect(() => {
		const loadOrders = async () => {
			try {
				setLoading(true);
				const { data } = await listOrders({ page, limit: PAGE_SIZE });
				setOrders(data.items);
				setPagination(data.pagination);
			} catch (requestError) {
				setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar pagos');
			} finally {
				setLoading(false);
			}
		};

		void loadOrders();
	}, [page]);

	const filteredOrders = useMemo(() => {
		if (statusFilter === 'all') {
			return orders;
		}
		return orders.filter((order) => paymentStatus(order.status) === statusFilter);
	}, [orders, statusFilter]);

	const metrics = useMemo(() => {
		let paidAmount = 0;
		let pendingCount = 0;
		let cancelledCount = 0;

		for (const order of orders) {
			const status = paymentStatus(order.status);
			if (status === 'Pagado') {
				paidAmount += Number(order.total);
			}
			if (status === 'Pendiente') {
				pendingCount += 1;
			}
			if (status === 'Cancelado') {
				cancelledCount += 1;
			}
		}

		return {
			totalOrders: orders.length,
			paidAmount,
			pendingCount,
			cancelledCount,
		};
	}, [orders]);

	if (loading) {
		return <div className="px-4 py-10 text-slate-500">Cargando pagos...</div>;
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Pagos</p>
				<h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Control de pagos</h1>
			</div>

			{error ? (
				<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
			) : null}

			<div className="grid gap-4 md:grid-cols-4">
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Órdenes</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{metrics.totalOrders}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Monto pagado</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">${metrics.paidAmount.toFixed(2)}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Pendientes</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{metrics.pendingCount}</p>
				</div>
				<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
					<p className="text-sm text-slate-500">Cancelados</p>
					<p className="mt-1 text-3xl font-semibold text-slate-900">{metrics.cancelledCount}</p>
				</div>
			</div>

			<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
				<div className="flex items-center justify-end">
					<select
						value={statusFilter}
						onChange={(event) => setStatusFilter(event.target.value as 'all' | 'Pagado' | 'Pendiente' | 'Cancelado')}
						className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
					>
						<option value="all">Todos</option>
						<option value="Pagado">Pagados</option>
						<option value="Pendiente">Pendientes</option>
						<option value="Cancelado">Cancelados</option>
					</select>
				</div>
			</div>

			<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
				<div className="overflow-x-auto">
					<table className="min-w-full divide-y divide-slate-200">
						<thead className="bg-slate-50 text-left text-sm text-slate-600">
							<tr>
								<th className="px-6 py-4">Orden</th>
								<th className="px-6 py-4">Cliente</th>
								<th className="px-6 py-4 text-right">Monto</th>
								<th className="px-6 py-4 text-right">Pago</th>
								<th className="px-6 py-4 text-right">Fecha</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100 text-sm text-slate-700">
							{filteredOrders.map((order) => {
								const status = paymentStatus(order.status);
								return (
									<tr key={order.id}>
										<td className="px-6 py-4 font-medium text-slate-900">{order.orderNumber}</td>
										<td className="px-6 py-4">{order.customerId}</td>
										<td className="px-6 py-4 text-right">${Number(order.total).toFixed(2)}</td>
										<td className="px-6 py-4 text-right">
											<span
												className={`rounded-full px-3 py-1 text-xs font-semibold ${
													status === 'Pagado'
														? 'bg-emerald-100 text-emerald-700'
														: status === 'Cancelado'
														? 'bg-rose-100 text-rose-700'
														: 'bg-amber-100 text-amber-700'
												}`}
											>
												{status}
											</span>
										</td>
										<td className="px-6 py-4 text-right">{new Date(order.createdAt).toLocaleString()}</td>
									</tr>
								);
							})}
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
					label="órdenes"
				/>
			) : null}
		</div>
	);
}
