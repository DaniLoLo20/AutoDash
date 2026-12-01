import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/services/api.client';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  avatarUrl?: string;
}

interface AuthState {
  user:         User | null;
  accessToken:  string | null;
  refreshToken: string | null;
  isLoading:    boolean;

  login:    (email: string, password: string) => Promise<void>;
  logout:   () => Promise<void>;
  refresh:  () => Promise<void>;
  setUser:  (user: User) => void;
  isAuth:   () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user:         null,
      accessToken:  null,
      refreshToken: null,
      isLoading:    false,

      isAuth: () => !!get().accessToken && !!get().user,

      setUser: (user) => set({ user }),

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await apiClient.post('/auth/login', { email, password });
          set({
            user:         res.data.user,
            accessToken:  res.data.accessToken,
            refreshToken: res.data.refreshToken,
          });
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        const { refreshToken } = get();
        if (refreshToken) {
          await apiClient.post('/auth/logout', { refreshToken }).catch(() => {});
        }
        set({ user: null, accessToken: null, refreshToken: null });
      },

      refresh: async () => {
        const { refreshToken } = get();
        if (!refreshToken) throw new Error('No refresh token');
        const res = await apiClient.post('/auth/refresh', { refreshToken });
        set({ accessToken: res.data.accessToken, refreshToken: res.data.refreshToken });
      },
    }),
    {
      name: 'autodash-auth',
      partialize: (state) => ({
        user:         state.user,
        accessToken:  state.accessToken,
        refreshToken: state.refreshToken,
      }),
    },
  ),
);
