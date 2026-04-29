import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth_store';

const adminLinks = [
  { label: 'Dashboard', to: '/admin/dashboard' },
  { label: 'Productos', to: '/admin/products' },
  { label: 'Inventario', to: '/admin/inventory' },
  { label: 'Órdenes', to: '/admin/orders' },
  { label: 'Clientes', to: '/admin/customers' },
  { label: 'Usuarios', to: '/admin/users' },
  { label: 'Pagos', to: '/admin/payments' },
  { label: 'Reportes', to: '/admin/reports' },
  { label: 'Auditoría', to: '/admin/audit' },
];

const supportLinks = [
  { label: 'Órdenes', to: '/support/orders' },
  { label: 'Clientes', to: '/support/customers' },
  { label: 'Inventario', to: '/support/inventory' },
  { label: 'Pagos', to: '/support/payments' },
  //{ label: 'WhatsApp', to: '/support/whatsapp' },
  { label: 'Reportes', to: '/support/reports' },
];

export default function Sidebar() {
  const location = useLocation();
  const { user, isAdmin, isSupport } = useAuthStore();

  const links = isSupport && !isAdmin ? supportLinks : adminLinks;

  return (
    <aside className="hidden w-72 shrink-0 border-r border-[#e2ddd6] bg-[#fbf8f3] px-4 py-6 text-[#1a1a1a] lg:flex lg:flex-col">
      <div className="mb-8 rounded-2xl border border-[#e2ddd6] bg-white p-4 shadow-sm">
        <p className="text-xs uppercase tracking-[0.24em] text-[#6b6b6b]">Panel</p>
        <h2 className="mt-2 text-xl font-semibold text-[#1a1a1a]">
          {isSupport && !isAdmin ? 'Soporte' : 'Administración'}
        </h2>
        <p className="mt-1 text-sm text-[#6b6b6b]">{user?.name ?? 'Usuario'}</p>
      </div>

      <nav className="space-y-2">
        {links.map((link) => {
          const active = location.pathname === link.to;

          return (
            <Link
              key={link.to}
              to={link.to}
              className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#fff0f1] text-[#b82d38] border border-[#f1c6cb]'
                  : 'text-[#6b6b6b] hover:bg-[#faf8f5] hover:text-[#1a1a1a]'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}