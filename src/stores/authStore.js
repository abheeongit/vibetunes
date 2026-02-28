import { create } from 'zustand';
import { authAPI } from '../services/api';

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('vibetunes_user')) || null,
  token: localStorage.getItem('vibetunes_token') || null,
  isAuthenticated: !!localStorage.getItem('vibetunes_token'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data;
      
      localStorage.setItem('vibetunes_token', token);
      localStorage.setItem('vibetunes_user', JSON.stringify(user));
      
      set({ user, token, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed';
      set({ error: message, isLoading: false });
      return { success: false, error: message };
    }
  },

  register: async (email, password, username) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.register({ email, password, username });
      const { user, token } = response.data;
      
      localStorage.setItem('vibetunes_token', token);
      localStorage.setItem('vibetunes_user', JSON.stringify(user));
      
      set({ user, token, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed';
      set({ error: message, isLoading: false });
      return { success: false, error: message };
    }
  },

  logout: () => {
    localStorage.removeItem('vibetunes_token');
    localStorage.removeItem('vibetunes_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateProfile: async (data) => {
    try {
      const response = await authAPI.updateProfile(data);
      const user = response.data.user;
      localStorage.setItem('vibetunes_user', JSON.stringify(user));
      set({ user });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error };
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
