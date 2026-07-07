// lib/cache.ts
import localforage from 'localforage';
import { Task } from '@/types/task';

// Configure IndexedDB
const taskCache = localforage.createInstance({
  name: 'TaskCache',
  storeName: 'tasks',
});

const summaryCache = localforage.createInstance({
  name: 'SummaryCache',
  storeName: 'summaries',
});

export interface CachedTaskData {
  tasks: Task[];
  pagination: { page: number; pageSize: number; total: number };
  timestamp: number;
}

export async function cacheTasks(data: CachedTaskData): Promise<void> {
  try {
    await taskCache.setItem('tasks', data);
  } catch (error) {
    console.error('Failed to cache tasks:', error);
  }
}

export async function getCachedTasks(): Promise<CachedTaskData | null> {
  try {
    const data = await taskCache.getItem<CachedTaskData>('tasks');
    return data || null;
  } catch (error) {
    console.error('Failed to get cached tasks:', error);
    return null;
  }
}

export async function cacheSummary(taskId: string, summary: string): Promise<void> {
  try {
    await summaryCache.setItem(`summary_${taskId}`, {
      summary,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Failed to cache summary:', error);
  }
}

export async function getCachedSummary(taskId: string): Promise<string | null> {
  try {
    const data = await summaryCache.getItem<{ summary: string; timestamp: number }>(
      `summary_${taskId}`
    );
    return data?.summary || null;
  } catch (error) {
    console.error('Failed to get cached summary:', error);
    return null;
  }
}