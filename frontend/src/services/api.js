import axios from 'axios';

const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 (token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — force logout
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ===== Auth API =====
export const authAPI = {
  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
  resetPassword: (data) => api.post('/api/auth/reset-password', data),
};

// ===== Transaction API =====
export const transactionAPI = {
  getAll: (page = 0, size = 10) =>
    api.get(`/api/transactions?page=${page}&size=${size}`),
  getById: (id) => api.get(`/api/transactions/${id}`),
  create: (data) => api.post('/api/transactions', data),
  update: (id, data) => api.put(`/api/transactions/${id}`, data),
  delete: (id) => api.delete(`/api/transactions/${id}`),
  getSummary: (month, year) =>
    api.get(`/api/transactions/summary?month=${month}&year=${year}`),
};

// ===== Budget API =====
export const budgetAPI = {
  getAll: (month, year) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    return api.get(`/api/budgets?${params.toString()}`);
  },
  getStatus: (month, year) =>
    api.get(`/api/budgets/status?month=${month}&year=${year}`),
  create: (data) => api.post('/api/budgets', data),
  update: (id, data) => api.put(`/api/budgets/${id}`, data),
  delete: (id) => api.delete(`/api/budgets/${id}`),
};

// ===== Export API — blob downloads (no jspdf on frontend) =====
export const exportAPI = {
  downloadCsv: (month, year) =>
    api.get(`/api/export/csv?month=${month}&year=${year}`, {
      responseType: 'blob',
    }),
  downloadPdf: (month, year) =>
    api.get(`/api/export/pdf?month=${month}&year=${year}`, {
      responseType: 'blob',
    }),
};

export default api;
