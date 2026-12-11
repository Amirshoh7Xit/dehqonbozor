import api from './api';

export const publicService = {
  stats: () => api.get('/stats'),
  todayPrices: (limit) => api.get('/prices/today', { params: { limit } }),
  farmer: (id) => api.get(`/farmers/${id}`),
};

export const adminService = {
  stats: () => api.get('/admin/stats'),
  users: (params) => api.get('/admin/users', { params }),
  approve: (id, approved = true) => api.patch(`/admin/users/${id}/approve`, { approved }),
  block: (id, blocked = true) => api.patch(`/admin/users/${id}/block`, { blocked }),
  products: (params) => api.get('/admin/products', { params }),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
};
