import axios from 'axios';
import {
  Project,
  Task,
  User,
  Skill,
  ProjectSchedule,
  CandidateResponse,
  ProjectHealth,
  DashboardStats,
  AIPlanResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Projects API
export const getProjects = async (): Promise<Project[]> => {
  const res = await api.get<Project[]>('/projects/');
  return res.data;
};

export const getProject = async (id: number): Promise<Project> => {
  const res = await api.get<Project>(`/projects/${id}/`);
  return res.data;
};

export const createProject = async (data: Partial<Project>): Promise<Project> => {
  const res = await api.post<Project>('/projects/', data);
  return res.data;
};

export const getProjectSummary = async (id: number) => {
  const res = await api.get(`/projects/${id}/summary/`);
  return res.data;
};

// Tasks API
export const getTasks = async (projectId?: number): Promise<Task[]> => {
  const params = projectId ? { project_id: projectId } : {};
  const res = await api.get<Task[]>('/tasks/', { params });
  return res.data;
};

export const createTask = async (data: Partial<Task>): Promise<Task> => {
  const res = await api.post<Task>('/tasks/', data);
  return res.data;
};

export const updateTaskStatus = async (taskId: number, status: string): Promise<Task> => {
  const res = await api.post<Task>(`/tasks/${taskId}/update-status/`, { status });
  return res.data;
};

export const updateTaskProgress = async (taskId: number, progress: number, note: string = ''): Promise<any> => {
  const res = await api.post(`/tasks/${taskId}/update-progress/`, {
    progress_percentage: progress,
    note,
  });
  return res.data;
};

export const addTaskDependency = async (successorId: number, predecessorId: number) => {
  const res = await api.post(`/tasks/${successorId}/add-dependency/`, {
    predecessor_id: predecessorId,
  });
  return res.data;
};

// Scheduling API
export const getProjectSchedule = async (projectId: number): Promise<ProjectSchedule> => {
  const res = await api.get<ProjectSchedule>(`/projects/${projectId}/schedule/`);
  return res.data;
};

// Assignments API
export const getCandidatesForTask = async (taskId: number): Promise<CandidateResponse> => {
  const res = await api.get<CandidateResponse>(`/tasks/${taskId}/candidates/`);
  return res.data;
};

export const assignTaskToUser = async (taskId: number, userId: number, isAi: boolean = false) => {
  const res = await api.post(`/tasks/${taskId}/assign/`, {
    user_id: userId,
    is_ai_recommended: isAi,
  });
  return res.data;
};

// Monitoring & Health API
export const getProjectHealth = async (projectId: number): Promise<ProjectHealth> => {
  const res = await api.get<ProjectHealth>(`/projects/${projectId}/health/`);
  return res.data;
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const res = await api.get<DashboardStats>('/dashboard/stats/');
  return res.data;
};

// AI Engine API
export const generateWBSPlan = async (title: string, objective: string): Promise<AIPlanResponse> => {
  const res = await api.post<AIPlanResponse>('/ai/generate-plan/', {
    title,
    objective,
  });
  return res.data;
};

export const acceptWBSPlan = async (title: string, description: string, plan: AIPlanResponse): Promise<Project> => {
  const res = await api.post<Project>('/ai/accept-plan/', {
    title,
    description,
    plan,
  });
  return res.data;
};

// Users & Skills API
export const getUsers = async (): Promise<User[]> => {
  const res = await api.get<User[]>('/users/');
  return res.data;
};

export const getSkills = async (): Promise<Skill[]> => {
  const res = await api.get<Skill[]>('/skills/');
  return res.data;
};
