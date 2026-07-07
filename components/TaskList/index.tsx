// components/TaskList/index.tsx
'use client';

import { useSelector } from '@/app/store';
import { selectTaskById } from '@/app/store/selectors';
import { memo, useMemo } from 'react';
import { createSelector } from '@reduxjs/toolkit';
import { FiChevronLeft, FiChevronRight, FiUser, FiHash } from 'react-icons/fi';
import { FaRegClock } from 'react-icons/fa';
import { Task } from '@/types/task';

interface TaskListProps {
  taskIds: string[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  pagination: { page: number; pageSize: number; total: number };
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const makeVisibleTasksSelector = (taskIds: string[]) => createSelector(
  [(state: any) => state.tasks.entities],
  (entities) => taskIds
    .map((id) => entities[id])
    .filter((task): task is Task => task !== undefined)
);

function TaskList({ taskIds, selectedId, onSelect, pagination, onPageChange, isLoading = false }: TaskListProps) {
  const statusColors: Record<string, string> = {
    done: 'status-badge-done',
    in_progress: 'status-badge-in_progress',
    blocked: 'status-badge-blocked',
    qa: 'status-badge-qa',
    todo: 'status-badge-todo',
    unknown: 'status-badge-unknown',
  };

  const typeColors: Record<string, string> = {
    image: 'type-badge-image',
    audio: 'type-badge-audio',
    text: 'type-badge-text',
    video: 'type-badge-video',
    unknown: 'type-badge-unknown',
  };

  const totalPages = useMemo(() => Math.ceil(pagination.total / pagination.pageSize), [pagination]);

  const tasks = useSelector(useMemo(() => makeVisibleTasksSelector(taskIds), [taskIds]));

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // Loading skeleton
  if (isLoading && taskIds.length === 0) {
    return (
      <div className="card overflow-hidden">
        <div className="divide-y divide-gray-100">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="px-4 py-4">
              <div className="flex items-center gap-4">
                <div className="skeleton skeleton-text w-32" />
                <div className="skeleton skeleton-text w-20" />
                <div className="skeleton skeleton-text w-24 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (taskIds.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="p-4 bg-gray-100 rounded-full">
            <FiHash className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No tasks found</h3>
          <p className="text-sm text-gray-500">
            Try adjusting your filters or search criteria
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      {/* Task List */}
      <ul className="divide-y divide-gray-100">
        {tasks.map((task) => {
          const timeAgo = formatTimeAgo(task.updatedAt);

          return (
            <li
              key={task.id}
              onClick={() => onSelect(task.id)}
              className={`group px-4 py-3 cursor-pointer transition-all duration-150 hover:bg-gray-50 ${
                selectedId === task.id ? 'bg-primary-50 border-l-4 border-primary-500' : 'border-l-4 border-transparent'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Task Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {task.title}
                    </h3>
                    {task.assignee && (
                      <span className="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                        <FiUser className="h-3 w-3" />
                        {task.assignee.name}
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className={`type-badge ${typeColors[task.type] || typeColors.unknown}`}>
                      {task.type}
                    </span>
                    <span className={`status-badge ${statusColors[task.status] || statusColors.unknown}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-400">
                      {task.annotationCount} annotations
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <FaRegClock className="h-3 w-3" />
                      {timeAgo}
                    </span>
                  </div>
                </div>

                {/* Chevron indicator */}
                <div className={`text-gray-400 transition-opacity ${selectedId === task.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex flex-wrap justify-between items-center gap-3">
          <div className="text-sm text-gray-600">
            Showing <span className="font-medium">{taskIds.length}</span> of{' '}
            <span className="font-medium">{pagination.total}</span> tasks
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="btn btn-outline px-3 py-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiChevronLeft className="h-4 w-4" />
            </button>
            
            <span className="text-sm font-medium text-gray-700 px-3 py-1 bg-white rounded-lg border border-gray-200">
              {pagination.page} / {totalPages}
            </span>
            
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= totalPages}
              className="btn btn-outline px-3 py-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(TaskList);