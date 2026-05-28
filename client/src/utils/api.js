/**
 * Axios API Client
 * Auto-attaches JWT, handles token refresh, and wraps errors
 */
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach access token ──────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// ── Response interceptor: refresh token on 401 ───────────
let isRefreshing = false;
let failedQueue  = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(p => error ? p.reject(error) : p.resolve(token));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;

    if (err.response?.status === 401 && !original._retry) {
      if (err.response?.data?.code === 'TOKEN_EXPIRED') {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(token => {
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
          }).catch(e => Promise.reject(e));
        }

        original._retry = true;
        isRefreshing = true;

        try {
          const refreshToken = localStorage.getItem('refreshToken');
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
          localStorage.setItem('accessToken',  data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          api.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
          processQueue(null, data.accessToken);
          return api(original);
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      }
    }

    return Promise.reject(err);
  }
);

// ── Convenience methods ───────────────────────────────────
export const authAPI = {
  register:       (d) => api.post('/auth/register', d),
  login:          (d) => api.post('/auth/login', d),
  logout:         ()  => api.post('/auth/logout'),
  getMe:          ()  => api.get('/auth/me'),
  forgotPassword: (e) => api.post('/auth/forgot-password', { email: e }),
  resetPassword:  (token, pwd) => api.post(`/auth/reset-password/${token}`, { password: pwd }),
};

export const healthAPI = {
  log:         (d) => api.post('/health', d),
  getToday:    ()  => api.get('/health/today'),
  getHistory:  (days = 30) => api.get(`/health/history?days=${days}`),
  getAnalytics:(days = 30) => api.get(`/health/analytics?days=${days}`),
  getSummary:  ()  => api.get('/health/summary'),
  update:      (id, d) => api.put(`/health/${id}`, d),
  delete:      (id) => api.delete(`/health/${id}`),
};

export const goalsAPI = {
  create:         (d) => api.post('/goals', d),
  getAll:         (params) => api.get('/goals', { params }),
  getOne:         (id) => api.get(`/goals/${id}`),
  update:         (id, d) => api.put(`/goals/${id}`, d),
  delete:         (id) => api.delete(`/goals/${id}`),
  updateProgress: (id, d) => api.patch(`/goals/${id}/progress`, d),
};

export const workoutAPI = {
  create:    (d) => api.post('/workout', d),
  getAll:    (params) => api.get('/workout', { params }),
  getStats:  (days = 30) => api.get(`/workout/stats?days=${days}`),
  getOne:    (id) => api.get(`/workout/${id}`),
  update:    (id, d) => api.put(`/workout/${id}`, d),
  delete:    (id) => api.delete(`/workout/${id}`),
};

export const userAPI = {
  getProfile:       () => api.get('/user/profile'),
  updateProfile:    (d) => api.put('/user/profile', d),
  uploadAvatar:     (f) => {
    const fd = new FormData();
    fd.append('avatar', f);
    return api.post('/user/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  changePassword:   (d) => api.put('/user/change-password', d),
  getUserStats:     () => api.get('/user/stats'),
};

export const aiAPI = {
  getSuggestions: () => api.get('/ai/suggestions'),
  getBMI:         (w, h) => api.get(`/ai/bmi?weight=${w}&height=${h}`),
  getWorkoutPlan: () => api.get('/ai/workout-plan'),
  getDietPlan:    () => api.get('/ai/diet-plan'),
};

export default api;
