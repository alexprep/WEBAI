// frontend/src/services/api.js
import axios from 'axios';

// Create axios instance with default config
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials),
  getCurrentUser: () => API.get('/auth/me'),
  updateProfile: (userData) => API.put('/auth/profile', userData),
  changePassword: (passwordData) => API.put('/auth/change-password', passwordData),
};

// Website API calls
export const websiteAPI = {
  createWebsite: (websiteData) => API.post('/websites', websiteData),
  getWebsites: () => API.get('/websites'),
  getWebsite: (id) => API.get(`/websites/${id}`),
  updateWebsite: (id, websiteData) => API.put(`/websites/${id}`, websiteData),
  deleteWebsite: (id) => API.delete(`/websites/${id}`),
};

// AI API calls
export const aiAPI = {
  generateWebsite: (prompt) => API.post('/ai/generate', { prompt }),
  fixElement: (elementId, instructions) => API.post('/ai/fix', { elementId, instructions }),
};

export default API;