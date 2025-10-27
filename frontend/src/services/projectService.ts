import apiClient from '../config/api';
import type { Project } from '../types';

export const fetchProjects = () => {
  return apiClient.get<Project[]>('/api/projects/');
};

export const createProject = (name: string) => {
  return apiClient.post<Project>('/api/projects/', { name });
};

export const updateProject = (id: number, name: string) => {
  return apiClient.put<Project>(`/api/projects/${id}/`, { name });
};

export const deleteProject = (id: number) => {
  return apiClient.delete(`/api/projects/${id}/`);
};