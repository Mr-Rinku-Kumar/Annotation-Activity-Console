// components/TaskFilters/index.tsx
'use client';

import { useDispatch, useSelector } from '@/app/store';
import { setFilters } from '@/app/store/tasksSlice';
import { selectFilters } from '@/app/store/selectors';
import { memo, useState } from 'react';
import { FiFilter, FiX, FiSearch } from 'react-icons/fi';

function TaskFilters() {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const [isExpanded, setIsExpanded] = useState(true);

  const handleFilterChange = (key: string, value: string) => {
    dispatch(setFilters({ [key]: value || undefined }));
  };

  const clearFilters = () => {
    dispatch(setFilters({ type: undefined, status: undefined, search: undefined }));
  };

  const hasFilters = !!(filters.type || filters.status || filters.search);

  return (
    <div className="card p-4 sticky top-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiFilter className="h-4 w-4 text-gray-500" />
          <h2 className="font-semibold text-gray-700">Filters</h2>
          {hasFilters && (
            <span className="ml-2 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">
              Active
            </span>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
        >
          {isExpanded ? '−' : '+'}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4 animate-fade-in">
          {/* Search */}
          <div>
            <label htmlFor="task-search" className="block text-sm font-medium text-gray-700 mb-1.5">
              Search
            </label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="task-search"
                type="text"
                className="input pl-9"
                placeholder="Search by title or ID..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>
          </div>

          {/* Type Filter */}
          <div>
            <label htmlFor="task-type" className="block text-sm font-medium text-gray-700 mb-1.5">
              Task Type
            </label>
            <select
              id="task-type"
              className="select"
              value={filters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value)}
            >
              <option value="">All Types</option>
              <option value="image">🖼️ Image</option>
              <option value="audio">🎵 Audio</option>
              <option value="text">📝 Text</option>
              <option value="video">🎬 Video</option>
              <option value="unknown">❓ Unknown</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label htmlFor="task-status" className="block text-sm font-medium text-gray-700 mb-1.5">
              Status
            </label>
            <select
              id="task-status"
              className="select"
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="todo">📋 To Do</option>
              <option value="in_progress">🔄 In Progress</option>
              <option value="qa">✅ QA</option>
              <option value="done">🎯 Done</option>
              <option value="blocked">🚫 Blocked</option>
              <option value="unknown">❓ Unknown</option>
            </select>
          </div>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="w-full btn btn-secondary text-sm flex items-center justify-center gap-2"
            >
              <FiX className="h-4 w-4" />
              Clear all filters
            </button>
          )}

          {/* Active Filters Summary */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
              {filters.type && (
                <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-lg">
                  Type: {filters.type}
                  <button
                    onClick={() => handleFilterChange('type', '')}
                    className="hover:text-primary-900"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.status && (
                <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-lg">
                  Status: {filters.status}
                  <button
                    onClick={() => handleFilterChange('status', '')}
                    className="hover:text-primary-900"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.search && (
                <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-lg">
                  Search: {filters.search}
                  <button
                    onClick={() => handleFilterChange('search', '')}
                    className="hover:text-primary-900"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(TaskFilters);