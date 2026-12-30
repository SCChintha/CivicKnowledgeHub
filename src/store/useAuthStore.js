import { create } from 'zustand';
import { authApi } from '../services/api';

const storedToken =
  typeof window !== 'undefined' ? window.localStorage.getItem('kyc_token') : null;

export const useAuthStore = create((set, get) => ({
  user: null,
  token: storedToken,
  initializing: Boolean(storedToken),
  loading: false,
  error: null,

  initialize: async () => {
    const token = get().token;
    if (!token) {
      set({ initializing: false, user: null });
      return;
    }
    try {
      const res = await authApi.me();
      set({ user: res.user, initializing: false, error: null });
    } catch {
      if (typeof window !== 'undefined') window.localStorage.removeItem('kyc_token');
      set({ user: null, token: null, initializing: false });
    }
  },

  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.login(credentials);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('kyc_token', res.token);
      }
      set({ user: res.user, token: res.token, loading: false, error: null });
      return res;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  register: async (payload) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.register(payload);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('kyc_token', res.token);
      }
      set({ user: res.user, token: res.token, loading: false, error: null });
      return res;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('kyc_token');
    }
    set({ user: null, token: null, error: null });
  },

  updateUser: (patch) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...patch } : null,
    }));
  },

  clearError: () => set({ error: null }),
}));
