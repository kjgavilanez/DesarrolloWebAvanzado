import { useEffect, useState } from 'react';
import { listOrders } from '../../api/orders';
import Pagination from '../../components/ui/Pagination';
import type { PaginationMeta, Order } from '../../types';

const PAGE_SIZE = 10;

export default function AdminOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadOrders = async () => {
            setLoading(true);
            try {
                const { data } = await listOrders({ page, limit: PAGE_SIZE });
                setOrders(data.items);
                setPagination(data.pagination);
            } catch (requestError) {
                setError(requestError instanceof Error ? requestError.message : 'No se pudieron cargar las órdenes');
            } finally {
                setLoading(false);
            }
        };

        void loadOrders();
    }, [page]);

    if (loading) {
        return <div className="px-4 py-10 text-slate-500">Cargando órdenes...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Órdenes</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Gestión de órdenes</h1>
            </div>

            {error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            ) : null}

            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50 text-left text-sm text-slate-600">
                            <tr>
                                <th className="px-6 py-4">Número</th>
                                <th className="px-6 py-4">Cliente</th>
                                <th className="px-6 py-4 text-right">Total</th>
                                <th className="px-6 py-4 text-right">Estado</th>
                                <th className="px-6 py-4 text-right">Fecha</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {orders.map((order) => (
                                <tr key={order.id}>
                                    <td className="px-6 py-4 font-medium text-slate-900">{order.orderNumber}</td>
                                    <td className="px-6 py-4">{order.customerId}</td>
                                    <td className="px-6 py-4 text-right">${Number(order.total).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right capitalize">{order.status}</td>
                                    <td className="px-6 py-4 text-right">{new Date(order.createdAt).toLocaleString()}</td>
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