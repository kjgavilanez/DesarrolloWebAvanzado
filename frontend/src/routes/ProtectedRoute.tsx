import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { UserRole } from '../types';
import { useAuthStore } from '../store/auth_store';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles?.length && (!user?.roleName || !allowedRoles.includes(user.roleName))) {
    return <Navigate to="/unauthorized" replace/>;
  }

  return <Outlet />;
}