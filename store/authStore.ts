// store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  userType: 'attendant' | 'user' | null;
  login: (access: string, refresh: string, type: 'attendant' | 'user') => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      userType: null,
      
      login: (access, refresh, type) => {
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        set({
          isAuthenticated: true,
          accessToken: access,
          refreshToken: refresh,
          userType: type,
        });
      },
      
      logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        set({
          isAuthenticated: false,
          accessToken: null,
          refreshToken: null,
          userType: null,
        });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
