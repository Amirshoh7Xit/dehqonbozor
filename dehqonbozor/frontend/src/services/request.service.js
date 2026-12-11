import api from './api';

export const requestService = {
  list: (status) => api.get('/requests', { params: status ? { status } : {} }),
  create: (data) => api.post('/requests', data),
  updateStatus: (id, status, farmerReply) => api.patch(`/requests/${id}/status`, { status, farmerReply }),
  cancel: (id) => api.patch(`/requests/${id}/cancel`),
};

export const reviewService = {
  create: (data) => api.post('/reviews', data),
  canReview: (productId) => api.get(`/reviews/can-review/${productId}`),
  remove: (id) => api.delete(`/reviews/${id}`),
};

export const notificationService = {
  list: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};
