import axios from 'axios';

const API_URL = '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add auth token
api.interceptors.request.use(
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

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    updatePreferences: (data) => api.put('/auth/preferences', data)
};

// Mood API
export const moodAPI = {
    create: (data) => api.post('/moods', data),
    getAll: (params) => api.get('/moods', { params }),
    getStats: (days) => api.get('/moods/stats', { params: { days } }),
    delete: (id) => api.delete(`/moods/${id}`),
    clearAll: () => api.delete('/moods/clear-all')
};

// Exercises API
export const exercisesAPI = {
    getAll: (params) => api.get('/exercises', { params }),
    getById: (id) => api.get(`/exercises/${id}`),
    seed: () => api.post('/exercises/seed')
};

// Peer Support API
export const peerAPI = {
    getRooms: () => api.get('/peer/rooms'),
    getRoom: (id) => api.get(`/peer/rooms/${id}`),
    seedRooms: () => api.post('/peer/rooms/seed')
};

// Reminders API
export const remindersAPI = {
    getAll: () => api.get('/reminders'),
    create: (data) => api.post('/reminders', data),
    update: (id, data) => api.put(`/reminders/${id}`, data),
    delete: (id) => api.delete(`/reminders/${id}`)
};

// Progress API
export const progressAPI = {
    getProgress: () => api.get('/progress'),
    updateStreak: () => api.post('/progress/streak'),
    completeExercise: () => api.post('/progress/exercise-complete')
};

export default api;
