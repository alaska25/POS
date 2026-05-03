import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Admin API helpers ────────────────────────────────────────────────────────
export const adminApi = {
  getDashboard:       ()           => api.get('/admin/dashboard'),
  getUsers:           ()           => api.get('/admin/users'),
  changeRole:         (id, role)   => api.put(`/admin/users/${id}/role`, { role }),
  toggleStatus:       (id)         => api.put(`/admin/users/${id}/status`),
  resetPassword:      (id, newPassword) => api.put(`/admin/users/${id}/reset-password`, { newPassword }),
  hardDelete:         (id)         => api.delete(`/admin/users/${id}`),
  getRevenueReport:   ()           => api.get('/admin/reports/revenue'),
};

export default api;