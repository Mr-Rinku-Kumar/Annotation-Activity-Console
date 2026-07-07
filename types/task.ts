// types/task.ts
export type TaskType = 'image' | 'audio' | 'text' | 'video' | 'unknown';

export type TaskStatus = 'todo' | 'in_progress' | 'qa' | 'done' | 'blocked' | 'unknown';

export interface User {
  id: string;
  name: string;
}

export interface BaseTask {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  assignee: User | null;
  annotationCount: number;
  updatedAt: number; // normalized to epoch ms
  meta: Record<string, unknown>;
}

export interface ImageTask extends BaseTask {
  type: 'image';
}

export interface AudioTask extends BaseTask {
  type: 'audio';
}

export interface TextTask extends BaseTask {
  type: 'text';
}

export interface VideoTask extends BaseTask {
  type: 'video';
}

export interface UnknownTask extends BaseTask {
  type: 'unknown';
}

export type Task = ImageTask | AudioTask | TextTask | VideoTask | UnknownTask;

// Raw API types (messy)
export interface RawTask {
  id: string | number;
  title: unknown;
  type: unknown;
  status: unknown;
  assignee: unknown;
  annotationCount: unknown;
  updatedAt: unknown;
  meta: unknown;
}

export interface ApiResponse {
  page: number;
  pageSize: number;
  total: number;
  items: RawTask[];
}

// WebSocket events
export type WSEvent = 
  | { kind: 'task.updated'; payload: { id: string; status: string; updatedAt: number } }
  | { kind: 'task.assigned'; payload: { id: string; assignee: { id: string; name: string } | null } }
  | { kind: 'annotation.created'; payload: { taskId: string; by: string; at: number } };