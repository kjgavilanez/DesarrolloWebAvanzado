import { useEffect, useMemo, useState } from 'react';
import { getSupportPayments } from '../../api/support';
import Pagination from '../../components/ui/Pagination';
import type { PaginationMeta } from '../../types';
import type { SupportPayment } from '../../api/support';

const paymentStatus = (status: string) => {
	if (status === 'paid' || status === 'completed' || status === 'shipped') {
		return 'Pagado';
	}
	if (status === 'cancelled') {
		return 'Cancelado';
	}
	return 'Pendiente';
};

export default function SupportPayments() {
	const [payments, setPayments] = useState<SupportPayment[]>([]);
	const [pagination, setPagination] = useState<PaginationMeta | null>(null);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const loadPayments = async () => {
			try {
				setLoading(true);
				const { data } = await getSupportPayments({ page, limit: 10 });
				setPayments(data.items);
				setPagination(data.pagination);
			} catch (requestError) {
				setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar el módulo de pagos');
			} finally {
				setLoading(false);
			}
		};

		void loadPayments();
	}, [page]);

	const metrics = useMemo(() => {
		let paidAmount = 0;
		let pendingCount = 0;
		let cancelledCount = 0;

		for (const payment of payments) {
			const status = paymentStatus(payment.status);
			if (status === 'Pagado') {
				paidAmount += Number(payment.amount);
			}
			if (status === 'Pendiente') {
				pendingCount += 1;
			}
			if (status === 'Cancelado') {
				cancelledCount += 1;
			}
		}

		return {
			totalOrders: payments.length,
			paidAmount,
			pendingCount,
			cancelledCount,
		};
	}, [payments]);

	if (loading) {
		return <div className="px-4 py-10 text-slate-500">Cargando pagos...</div>;
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Soporte</p>
				<h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Pagos</h1>
				<p className="mt-2 text-sm text-slate-600">Vista operativa de estado de pago por órdenes.</p>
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

			<div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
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
							{payments.map((payment) => (
								<tr key={payment.id}>
									<td className="px-6 py-4 font-medium text-slate-900">{payment.order?.orderNumber ?? '—'}</td>
									<td className="px-6 py-4">{payment.order?.customerId ?? '—'}</td>
									<td className="px-6 py-4 text-right">${Number(payment.amount).toFixed(2)}</td>
									<td className="px-6 py-4 text-right">
										<span
											className={`rounded-full px-3 py-1 text-xs font-semibold ${
												paymentStatus(payment.status) === 'Pagado'
													? 'bg-emerald-100 text-emerald-700'
												: paymentStatus(payment.status) === 'Cancelado'
													? 'bg-rose-100 text-rose-700'
													: 'bg-amber-100 text-amber-700'
											}`}
										>
											{paymentStatus(payment.status)}
										</span>
									</td>
									<td className="px-6 py-4 text-right">{new Date(payment.createdAt).toLocaleString()}</td>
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
					label="órdenes"
				/>
			) : null}
		</div>
	);
}
