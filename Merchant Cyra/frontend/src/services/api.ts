import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token is invalid, clear localStorage and reload
      console.log('❌ Authentication failed, clearing session');
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  signup: (userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    restaurantName: string;
  }) => api.post('/auth/signup', userData),
  googleAuth: (googleData: {
    email: string;
    name: string;
    googleId: string;
  }) => api.post('/auth/google', googleData),
  googleSignup: (userData: {
    name: string;
    email: string;
    role: string;
    restaurantName: string;
    googleId: string;
  }) => api.post('/auth/google-signup', userData),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export const ordersAPI = {
  getAll: (status?: string) => api.get('/orders', { params: { status } }),
  updateStatus: (id: number, status: string) =>
    api.put(`/orders/${id}/status`, { status }),
  cancel: (id: number) => api.post(`/orders/${id}/cancel`),
};

export const menuAPI = {
  getAll: () => api.get('/menu'),
  create: (data: any) => api.post('/menu', data, {
    headers: { 'Content-Type': 'application/json' }
  }),
  update: (id: number, data: any) => api.put(`/menu/${id}`, data, {
    headers: { 'Content-Type': 'application/json' }
  }),
  delete: (id: number) => api.delete(`/menu/${id}`),
};

export default api;
