import { useEffect, useState } from 'react';
import { getSupportCustomers, updateSupportCustomer } from '../../api/support';
import CustomerEditModal, { type CustomerEditableData } from '../../components/ui/CustomerEditModal';
import Pagination from '../../components/ui/Pagination';
import type { PaginationMeta } from '../../types';
import type { SupportCustomer } from '../../api/support';

const PAGE_SIZE = 10;

export default function SupportCustomers() {
  const [customers, setCustomers] = useState<SupportCustomer[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerEditableData | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await getSupportCustomers({ page, limit: PAGE_SIZE });
        setCustomers(data.items);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar los clientes');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [page]);

  const handleEditCustomer = (customer: SupportCustomer) => {
    setSelectedCustomer({
      id: customer.id,
      dni: customer.dni,
      firstName: customer.firstName,
      lastName: customer.lastName,
      phone: customer.phone,
      birthDate: customer.birthDate,
      taxId: customer.taxId,
    });
    setIsEditOpen(true);
  };

  const handleSaveCustomer = async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    dni?: string;
    taxId?: string;
    birthDate?: string;
  }) => {
    if (!selectedCustomer) {
      throw new Error('No hay cliente seleccionado');
    }

    await updateSupportCustomer(selectedCustomer.id, data);

    const { data: response } = await getSupportCustomers({ page, limit: PAGE_SIZE });
    setCustomers(response.items);
    setPagination(response.pagination);
  };

  if (loading) return <div className="px-4 py-10 text-slate-500">Cargando clientes...</div>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Clientes</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Listado de clientes</h1>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 text-left text-sm text-slate-600">
              <tr>
                <th className="px-6 py-4">Nombre</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">DNI</th>
                <th className="px-6 py-4">Teléfono</th>
                <th className="px-6 py-4 text-right">Órdenes</th>
                <th className="px-6 py-4 text-right">Estado</th>
                <th className="px-6 py-4 text-right">Alta</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-400">
                    No hay clientes registrados aún
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {customer.user?.name ?? '—'}
                    </td>
                    <td className="px-6 py-4">{customer.user?.email ?? '—'}</td>
                    <td className="px-6 py-4">{customer.dni ?? '—'}</td>
                    <td className="px-6 py-4">{customer.phone ?? '—'}</td>
                    <td className="px-6 py-4 text-right">{customer.orders.length}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        customer.user?.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {customer.user?.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleEditCustomer(customer)}
                        className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))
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
          label="clientes"
        />
      ) : null}

      <CustomerEditModal
        isOpen={isEditOpen}
        title="Soporte"
        subtitle="Editar datos del cliente para resolver incidencias o corregir información."
        customer={selectedCustomer}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleSaveCustomer}
      />
    </div>
  );
}