// lib/normalize.ts
import { RawTask, Task, TaskType, TaskStatus, User } from '@/types/task';

function normalizeType(type: unknown): TaskType {
  if (type === 'image' || type === 'audio' || type === 'text' || type === 'video') {
    return type;
  }
  return 'unknown';
}

export function normalizeStatus(status: unknown): TaskStatus {
  const normalized = typeof status === 'string' ? status.toLowerCase().trim() : '';
  switch (normalized) {
    case 'todo':
      return 'todo';
    case 'in_progress':
    case 'inprogress':
      return 'in_progress';
    case 'qa':
      return 'qa';
    case 'done':
      return 'done';
    case 'blocked':
      return 'blocked';
    default:
      return 'unknown';
  }
}

function normalizeTimestamp(timestamp: unknown): number {
  if (typeof timestamp === 'number' && Number.isFinite(timestamp)) {
    return timestamp;
  }
  if (typeof timestamp === 'string') {
    const parsed = Date.parse(timestamp);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return Date.now();
}

function normalizeAnnotationCount(count: unknown): number {
  if (typeof count === 'number' && Number.isFinite(count)) {
    return count;
  }
  if (typeof count === 'string') {
    const parsed = Number.parseInt(count, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function normalizeAssignee(assignee: unknown): User | null {
  if (!assignee || typeof assignee !== 'object') {
    return null;
  }
  const candidate = assignee as { id?: unknown; name?: unknown };
  if (typeof candidate.id !== 'string' || typeof candidate.name !== 'string') {
    return null;
  }
  return { id: candidate.id, name: candidate.name };
}

function normalizeMeta(meta: unknown): Record<string, unknown> {
  return meta && typeof meta === 'object' && !Array.isArray(meta) ? meta as Record<string, unknown> : {};
}

export function normalizeTask(raw: RawTask): Task {
  const type = normalizeType(raw.type);
  const status = normalizeStatus(raw.status);
  const assignee = normalizeAssignee(raw.assignee);
  const annotationCount = normalizeAnnotationCount(raw.annotationCount);
  const updatedAt = normalizeTimestamp(raw.updatedAt);
  const id = typeof raw.id === 'string' ? raw.id : `task-${String(raw.id)}`;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title : `Task ${id}`;

  const base = {
    id,
    title,
    type,
    status,
    assignee,
    annotationCount,
    updatedAt,
    meta: normalizeMeta(raw.meta),
  };

  return { ...base, type } as Task;
}

export function normalizeTasks(rawTasks: RawTask[]): Task[] {
  return rawTasks.map(normalizeTask);
}