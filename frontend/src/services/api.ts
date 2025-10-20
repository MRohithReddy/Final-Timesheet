import axios from 'axios';
import { 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  Project, 
  TimesheetEntry, 
  CreateTimesheetEntryRequest, 
  UpdateTimesheetEntryRequest 
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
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

// Response interceptor to handle auth errors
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
  login: (data: LoginRequest): Promise<AuthResponse> =>
    api.post('/auth/login', data).then(res => res.data),
  
  register: (data: RegisterRequest): Promise<string> =>
    api.post('/auth/register', data).then(res => res.data),
};

// Projects API
export const projectsAPI = {
  getAll: (): Promise<Project[]> =>
    api.get('/projects').then(res => res.data),
  
  getActive: (): Promise<Project[]> =>
    api.get('/projects/active').then(res => res.data),
  
  getById: (id: number): Promise<Project> =>
    api.get(`/projects/${id}`).then(res => res.data),
  
  create: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> =>
    api.post('/projects', data).then(res => res.data),
  
  update: (id: number, data: Partial<Project>): Promise<Project> =>
    api.put(`/projects/${id}`, data).then(res => res.data),
  
  delete: (id: number): Promise<void> =>
    api.delete(`/projects/${id}`).then(res => res.data),
  
  search: (name: string): Promise<Project[]> =>
    api.get(`/projects/search?name=${encodeURIComponent(name)}`).then(res => res.data),
};

// Timesheet API
export const timesheetAPI = {
  getAll: (): Promise<TimesheetEntry[]> =>
    api.get('/timesheet').then(res => res.data),
  
  getByDate: (date: string): Promise<TimesheetEntry[]> =>
    api.get(`/timesheet/date/${date}`).then(res => res.data),
  
  getByDateRange: (startDate: string, endDate: string): Promise<TimesheetEntry[]> =>
    api.get(`/timesheet/range?startDate=${startDate}&endDate=${endDate}`).then(res => res.data),
  
  getTotalHours: (startDate: string, endDate: string): Promise<number> =>
    api.get(`/timesheet/total-hours?startDate=${startDate}&endDate=${endDate}`).then(res => res.data),
  
  getById: (id: number): Promise<TimesheetEntry> =>
    api.get(`/timesheet/${id}`).then(res => res.data),
  
  create: (data: CreateTimesheetEntryRequest): Promise<TimesheetEntry> =>
    api.post('/timesheet', data).then(res => res.data),
  
  update: (id: number, data: UpdateTimesheetEntryRequest): Promise<TimesheetEntry> =>
    api.put(`/timesheet/${id}`, data).then(res => res.data),
  
  delete: (id: number): Promise<void> =>
    api.delete(`/timesheet/${id}`).then(res => res.data),
};

export default api;

