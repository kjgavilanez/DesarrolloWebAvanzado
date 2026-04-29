import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { User } from '../types';

const STORAGE_TOKEN_KEY = 'authToken';
const STORAGE_NAME = 'auth-storage';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSupport: boolean;
  isCustomer: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
}

const buildFlags = (token: string | null, user: User | null) => ({
  token,
  user,
  isAuthenticated: Boolean(token && user),
  isAdmin: user?.roleName === 'admin',
  isSupport: user?.roleName === 'support',
  isCustomer: user?.roleName === 'customer',
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...buildFlags(null, null),
      login: (token, user) => {
        localStorage.setItem(STORAGE_TOKEN_KEY, token);
        set(buildFlags(token, user));
      },
      logout: () => {
        localStorage.removeItem(STORAGE_TOKEN_KEY);
        localStorage.removeItem(STORAGE_NAME);
        set(buildFlags(null, null));
      },
      setUser: (user) => {
        set((state) => buildFlags(state.token, user));
      },
    }),
    {
      name: STORAGE_NAME,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
      merge: (persistedState, currentState) => {
        const nextState = {
          ...currentState,
          ...(persistedState as Partial<AuthState>),
        };

        return {
          ...nextState,
          ...buildFlags(nextState.token ?? null, nextState.user ?? null),
        };
      },
    },
  ),
);