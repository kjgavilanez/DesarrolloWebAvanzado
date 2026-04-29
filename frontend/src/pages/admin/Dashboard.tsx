import { useEffect, useState } from 'react';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Legend, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { getDashboard } from '../../api/admin';
import type { DashboardStats } from '../../api/admin';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data: response } = await getDashboard();
        setData(response);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar el dashboard');
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  if (loading) {
    return <div className="px-4 py-10 text-slate-500">Cargando dashboard...</div>;
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error ?? 'No hay datos disponibles'}
      </div>
    );
  }

  const chartData = {
    labels: ['Usuarios', 'Productos', 'Órdenes'],
    datasets: [
      {
        label: 'Total',
        data: [data.totalUsers, data.totalProducts, data.totalOrders],
        backgroundColor: ['#10b981', '#0f172a', '#60a5fa'],
      },
    ],
  };

  const stats = [
    { label: 'Usuarios', value: data.totalUsers },
    { label: 'Productos', value: data.totalProducts },
    { label: 'Órdenes', value: data.totalOrders },
    { label: 'Ingresos', value: `$${Number(data.totalRevenue).toFixed(2)}` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Dashboard</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Resumen general</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Resumen visual</h2>
        <div className="mt-4">
          <Bar data={chartData} />
        </div>
      </div>
    </div>
  );
}
