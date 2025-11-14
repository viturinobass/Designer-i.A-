import axios from 'axios';
import useAuthStore from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor para adicionar token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor para tratar erros e refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Se erro 401 e não é retry
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;

        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Tenta renovar token
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/auth/refresh`,
          { refreshToken }
        );

        const { token } = response.data;

        // Atualiza token no store
        useAuthStore.getState().updateToken(token);

        // Retry request original
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Logout se falhar
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Funções de API específicas

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  getMe: () => api.get('/auth/me')
};

export const identityApi = {
  create: (data) => api.post('/identity/upload', data),
  getAll: (clientId) => api.get('/identity', { params: { clientId } }),
  getById: (id) => api.get(`/identity/${id}`),
  update: (id, data) => api.put(`/identity/${id}`, data),
  delete: (id) => api.delete(`/identity/${id}`),
  autoDetect: (data) => api.post('/identity/auto-detect', data)
};

export const contentApi = {
  generate: (data) => api.post('/content/generate', data),
  getAll: (params) => api.get('/content', { params }),
  getById: (id) => api.get(`/content/${id}`),
  update: (id, data) => api.put(`/content/${id}`, data),
  delete: (id) => api.delete(`/content/${id}`),
  generateVariation: (contentId, count) => api.post('/content/variation', { contentId, count }),
  improve: (contentId, improvements) => api.post('/content/improve', { contentId, improvements })
};

export const calendarApi = {
  generate: (data) => api.post('/calendar/generate', data),
  getAll: (params) => api.get('/calendar', { params }),
  getById: (id) => api.get(`/calendar/${id}`),
  delete: (id) => api.delete(`/calendar/${id}`)
};
