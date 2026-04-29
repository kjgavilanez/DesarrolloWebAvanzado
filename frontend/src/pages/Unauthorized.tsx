import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth_store';

export default function Unauthorized() {
  const navigate = useNavigate();
  const { isAdmin, isSupport } = useAuthStore();

  const handleRedirect = () => {
    if (isAdmin) navigate('/admin/dashboard');
    else if (isSupport) navigate('/support/orders');
    else navigate('/shop');
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-red-500">
          Acceso denegado
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">
          No tienes permiso para ver esta página
        </h1>
        <p className="mt-2 text-slate-500">
          Tu rol no tiene acceso a esta sección.
        </p>
        <button
          onClick={handleRedirect}
          className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
        >
          Ir a mi sección
        </button>
      </div>
    </div>
  );
}