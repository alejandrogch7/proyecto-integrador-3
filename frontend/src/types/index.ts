// src/types/index.ts
export interface Project {
  id: number;
  name: string;
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  project: number;
  created_at: string;
}