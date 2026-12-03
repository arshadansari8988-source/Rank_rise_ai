import axios from 'axios';
import store from '../redux/store';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

if (import.meta.env.PROD && !rawApiUrl) {
  console.error('[RankRise Client] VITE_API_URL is not set in production build.');
}

const api = axios.create({
  baseURL: import.meta.env.PROD ? rawApiUrl : rawApiUrl || '',
});

api.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthEndpoint = url.includes('/api/auth/login') || url.includes('/api/auth/register');
      const isAuthPage =
        window.location.pathname === '/login' || window.location.pathname === '/register';

      if (!isAuthEndpoint && !isAuthPage) {
        store.dispatch({ type: 'auth/logout' });
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
