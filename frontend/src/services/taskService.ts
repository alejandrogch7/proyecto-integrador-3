import apiClient from '../config/api';
import type { Task } from '../types'; 

export const fetchTasksByProject = (projectId: number) => {
  return apiClient.get<Task[]>(`/api/tasks/?project=${projectId}`);
};

export const createTask = (taskData: Omit<Task, 'id' | 'created_at'>) => {
  return apiClient.post<Task>('/api/tasks/', taskData);
};

export const updateTask = (id: number, taskData: Partial<Omit<Task, 'id' | 'created_at'>>) => {
  return apiClient.patch<Task>(`/api/tasks/${id}/`, taskData); // ← .patch en vez de .put
};

export const deleteTask = (id: number) => {
  return apiClient.delete(`/api/tasks/${id}/`);
};