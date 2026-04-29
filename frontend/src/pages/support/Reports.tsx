import { useEffect, useState } from 'react';
import { getSupportReports } from '../../api/support';

export default function SupportReports() {
  const [report, setReport] = useState<{ totalOrders: number; totalRevenue: number; totalCustomers: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReportData = async () => {
      try {
        const { data } = await getSupportReports();
        setReport(data);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'No se pudieron cargar los reportes');
      } finally {
        setLoading(false);
      }
    };

    void loadReportData();
  }, []);

  if (loading) {
    return <div className="px-4 py-10 text-slate-500">Cargando reportes...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Soporte</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Reportes operativos</h1>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Ventas acumuladas</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">${report?.totalRevenue.toFixed(2) ?? '0.00'}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Órdenes totales</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{report?.totalOrders ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Clientes totales</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{report?.totalCustomers ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Estado</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">Operativo</p>
        </div>
      </div>
    </div>
  );
}