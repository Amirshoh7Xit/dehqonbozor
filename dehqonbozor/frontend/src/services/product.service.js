import api from './api';

/** Build FormData from plain object + files (multer expects multipart) */
function toFormData(values, files = [], keepPhotos) {
  const fd = new FormData();
  Object.entries(values).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, v);
  });
  files.forEach((f) => fd.append('photos', f));
  if (keepPhotos) fd.append('keepPhotos', JSON.stringify(keepPhotos));
  return fd;
}

export const productService = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  mine: () => api.get('/products/mine'),
  create: (values, files) => api.post('/products', toFormData(values, files)),
  update: (id, values, files = [], keepPhotos) => api.patch(`/products/${id}`, toFormData(values, files, keepPhotos)),
  setStatus: (id, status) => api.patch(`/products/${id}`, { status }),
  remove: (id) => api.delete(`/products/${id}`),
};
