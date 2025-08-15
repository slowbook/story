import axios from 'axios';

const API_BASE_URL = 'https://story-orku.onrender.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API calls
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/user/login', credentials);
    return response.data;
  },
  
  signup: async (credentials) => {
    const response = await api.post('/user/signup', credentials);
    return response.data;
  },

  searchUsers: async (query) => {
    const response = await api.get(`/user/search?query=${encodeURIComponent(query)}`);
    return response.data;
  },

  getUserProfile: async () => {
    const response = await api.get('/user/profile');
    return response.data;
  }
};

// Blog API calls
export const blogAPI = {
  createBlog: async (content) => {
    const response = await api.post('/blog/create', { content });
    return response.data;
  },
  
  editBlog: async (blogId, content) => {
    const response = await api.post(`/blog/edit/${blogId}`, { content });
    return response.data;
  },
  
  getBlog: async (blogId) => {
    const response = await api.get(`/blog/view/${blogId}`);
    return response.data;
  },
  
  getAllBlogs: async () => {
    const response = await api.get('/blog/get-all');
    return response.data;
  },

  assignModerator: async (blogId, username) => {
    const response = await api.post(`/blog/assign-moderator/${blogId}`, { username });
    return response.data;
  },

  removeModerator: async (blogId, username) => {
    const response = await api.post(`/blog/remove-moderator/${blogId}`, { username });
    return response.data;
  },

  getModerators: async (blogId) => {
    const response = await api.get(`/blog/moderators/${blogId}`);
    return response.data;
  }
};

export default api;
