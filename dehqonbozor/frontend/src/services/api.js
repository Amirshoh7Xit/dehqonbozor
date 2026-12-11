import axios from 'axios';

// Empty = same origin (Vite proxy in dev) / Bo'sh = bir xil domen
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const TOKEN_KEY = 'dehqonbozor_token';
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({ baseURL: `${API_ORIGIN}/api/v1`, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwrap data and normalize errors / Xatolarni bir xil ko'rinishga keltirish
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err.response?.status;
    const message =
      err.response?.data?.message ||
      (err.code === 'ECONNABORTED' ? "So'rov vaqti tugadi" : "Server bilan aloqa yo'q. Internetni tekshiring");
    if (status === 401 && tokenStore.get()) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:logout'));
    }
    const error = new Error(message);
    error.status = status;
    error.details = err.response?.data?.details;
    return Promise.reject(error);
  }
);

export default api;
