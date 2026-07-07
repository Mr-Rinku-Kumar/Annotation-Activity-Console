// app/store/selectors.ts
import { createSelector } from '@reduxjs/toolkit';
import { RootState } from './index';
import { Task } from '@/types/task';

export const selectAllTasks = (state: RootState) => state.tasks.entities;
export const selectTaskIds = (state: RootState) => state.tasks.ids;
export const selectTasksStatus = (state: RootState) => state.tasks.status;
export const selectTasksError = (state: RootState) => state.tasks.error;
export const selectPagination = (state: RootState) => state.tasks.pagination;
export const selectFilters = (state: RootState) => state.tasks.filters;

// IMPORTANT: Memoize this selector to avoid returning new objects
export const selectSort = createSelector(
  [(state: RootState) => state.tasks.sortBy, (state: RootState) => state.tasks.sortOrder],
  (sortBy, sortOrder) => ({ sortBy, sortOrder })
);

export const selectTaskById = (state: RootState, id: string) => state.tasks.entities[id];

export const selectFilteredAndSortedTasks = createSelector(
  [selectAllTasks, selectTaskIds, selectFilters, selectSort],
  (entities, ids, filters, sort) => {
    let tasks = ids.map(id => entities[id]).filter((task): task is Task => task !== undefined);

    // Filtering
    if (filters.type) {
      tasks = tasks.filter(task => task.type === filters.type);
    }
    if (filters.status) {
      tasks = tasks.filter(task => task.status === filters.status);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      tasks = tasks.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        task.id.toLowerCase().includes(searchLower)
      );
    }

    // Sorting
    tasks.sort((a, b) => {
      let comparison = 0;
      if (sort.sortBy === 'updatedAt') {
        comparison = a.updatedAt - b.updatedAt;
      } else {
        comparison = a.title.localeCompare(b.title);
      }
      return sort.sortOrder === 'asc' ? comparison : -comparison;
    });

    return tasks;
  }
);

export const selectFilteredAndSortedTaskIds = createSelector(
  [selectFilteredAndSortedTasks],
  (tasks) => tasks.map(task => task.id)
);

export const selectTasksByStatus = createSelector(
  [selectAllTasks, selectTaskIds],
  (entities, ids) => {
    const tasks = ids.map(id => entities[id]).filter((task): task is Task => task !== undefined);
    return tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
);