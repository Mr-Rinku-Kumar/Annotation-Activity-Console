// app/store/tasksSlice.ts
import { createSlice, createEntityAdapter, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task, TaskStatus, RawTask } from '@/types/task';
import { normalizeTasks, normalizeTask } from '@/lib/normalize';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface TasksState {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  filters: {
    type?: string;
    status?: string;
    search?: string;
  };
  sortBy: 'updatedAt' | 'title';
  sortOrder: 'asc' | 'desc';
}

const tasksAdapter = createEntityAdapter<Task>({
  sortComparer: (a, b) => b.updatedAt - a.updatedAt,
});

const initialState = tasksAdapter.getInitialState<TasksState>({
  status: 'idle',
  error: null,
  pagination: {
    page: 1,
    pageSize: 20,
    total: 0,
  },
  filters: {},
  sortBy: 'updatedAt',
  sortOrder: 'desc',
});

export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (params: { page?: number; pageSize?: number; type?: string; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.set('page', String(params.page));
    if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
    if (params.type) searchParams.set('type', params.type);
    if (params.status) searchParams.set('status', params.status);

    const response = await fetch(`${API_BASE}/api/tasks?${searchParams}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch tasks: ${response.status}`);
    }
    const data = await response.json();
    return data;
  }
);

export const fetchTask = createAsyncThunk(
  'tasks/fetchTask',
  async (id: string) => {
    const response = await fetch(`${API_BASE}/api/tasks/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch task ${id}: ${response.status}`);
    }
    const data = await response.json();
    return data;
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    taskUpdated: (state, action: PayloadAction<{ id: string; status: TaskStatus; updatedAt: number }>) => {
      const task = state.entities[action.payload.id];
      if (task) {
        task.status = action.payload.status;
        task.updatedAt = action.payload.updatedAt;
        tasksAdapter.updateOne(state, {
          id: action.payload.id,
          changes: {
            status: action.payload.status,
            updatedAt: action.payload.updatedAt,
          },
        });
      }
    },
    taskAssigned: (state, action: PayloadAction<{ id: string; assignee: { id: string; name: string } | null }>) => {
      const task = state.entities[action.payload.id];
      if (task) {
        task.assignee = action.payload.assignee;
        tasksAdapter.updateOne(state, {
          id: action.payload.id,
          changes: { assignee: action.payload.assignee },
        });
      }
    },
    annotationCreated: (state, action: PayloadAction<{ taskId: string; by: string; at: number }>) => {
      const task = state.entities[action.payload.taskId];
      if (task) {
        task.annotationCount += 1;
        tasksAdapter.updateOne(state, {
          id: action.payload.taskId,
          changes: { annotationCount: task.annotationCount },
        });
      }
    },
    setFilters: (state, action: PayloadAction<{ type?: string; status?: string; search?: string }>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1;
    },
    setSort: (state, action: PayloadAction<{ sortBy: 'updatedAt' | 'title'; sortOrder: 'asc' | 'desc' }>) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        const { items, page, pageSize, total } = action.payload;
        const normalized = normalizeTasks(items);
        tasksAdapter.setAll(state, normalized);
        state.status = 'succeeded';
        state.pagination = { page, pageSize, total };
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch tasks';
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        const normalized = normalizeTask(action.payload);
        tasksAdapter.upsertOne(state, normalized);
      });
  },
});

export const {
  taskUpdated,
  taskAssigned,
  annotationCreated,
  setFilters,
  setSort,
  setPage,
} = tasksSlice.actions;

export default tasksSlice.reducer;