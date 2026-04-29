import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout as apiLogout } from '../../api/auth';
import { useAuthStore } from '../../store/auth_store';

const navLinkClass =
  'rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-[#fff0f1] hover:text-[#b82d38]';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, isCustomer, logout } =
    useAuthStore();

  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch {
      // If logout fails, still clear local auth state.
    }

    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#e2ddd6] bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div>
          <Link to="/" className="text-lg font-semibold tracking-tight text-[#1a1a1a]">
            Tienda Online
          </Link>
          {isAuthenticated && user ? (
            <p className="text-xs text-[#6b6b6b]">{user.name}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              {isCustomer ? (
                <>
                  <Link className={navLinkClass} to="/shop">
                    Tienda
                  </Link>
                  <Link className={navLinkClass} to="/cart">
                    Carrito
                  </Link>
                  <Link className={navLinkClass} to="/orders">
                    Mis órdenes
                  </Link>
                  <Link className={navLinkClass} to="/profile">
                    Mi perfil
                  </Link>
                </>
              ) : null}

              {isAdmin ? (
                <Link className={navLinkClass} to="/admin/dashboard">
                  Dashboard
                </Link>
              ) : null}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-[#1a1a1a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#b82d38]"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link className={navLinkClass} to="/login">
                Iniciar sesión
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#e63946] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#b82d38]"
              >
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}