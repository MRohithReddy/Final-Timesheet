export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'USER' | 'ADMIN';
}

export interface Project {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  active: boolean;
}

export interface TimesheetEntry {
  id: number;
  user: User;
  project: Project;
  entryDate: string;
  startTime: string;
  endTime?: string;
  totalHours?: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface CreateTimesheetEntryRequest {
  projectId: number;
  entryDate: string;
  startTime: string;
  endTime?: string;
  description: string;
}

export interface UpdateTimesheetEntryRequest {
  entryDate: string;
  startTime: string;
  endTime?: string;
  description: string;
}

