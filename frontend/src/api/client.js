import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
};

export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  getTasks: () => api.get('/admin/tasks'),
  createTask: (data) => api.post('/admin/task', data),
  updateTask: (id, data) => api.put(`/admin/task/${id}`, data),
  deleteTask: (id) => api.delete(`/admin/task/${id}`),
  getTaskById: (id) => api.get(`/admin/task/${id}`),
  searchTasks: (title) => api.get(`/admin/tasks/search/${encodeURIComponent(title)}`),
  getComments: (taskId) => api.get(`/admin/comments/${taskId}`),
  addComment: (taskId, content) =>
    api.post(`/admin/task/comment/${taskId}`, null, { params: { content } }),
};

export const employeeApi = {
  getTasks: () => api.get('/employee/tasks'),
  updateStatus: (id, status) => api.get(`/employee/task/${id}/${status}`),
  getTaskById: (id) => api.get(`/employee/task/${id}`),
  getComments: (taskId) => api.get(`/employee/comments/${taskId}`),
  addComment: (taskId, content) =>
    api.post(`/employee/task/comment/${taskId}`, null, { params: { content } }),
};

export default api;
