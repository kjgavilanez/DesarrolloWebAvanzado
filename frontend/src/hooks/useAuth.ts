import { useAuthStore } from '../store/auth_store';

export const useAuth = () => {
  const { token, user, isAuthenticated, isAdmin, isSupport, isCustomer } = useAuthStore();

  return {
    token,
    user,
    isAuthenticated,
    isAdmin,
    isSupport,
    isCustomer,
  };
};
