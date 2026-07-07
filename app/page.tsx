// app/page.tsx
'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from '@/app/store';
import { fetchTasks, setFilters, setSort, setPage } from '@/app/store/tasksSlice';
import {
  selectFilteredAndSortedTaskIds,
  selectTasksStatus,
  selectTasksError,
  selectPagination,
  selectFilters,
  selectSort,
} from '@/app/store/selectors';
import { useTaskFeed } from '@/hooks/useTaskFeed';
import { getCachedTasks, cacheTasks } from '@/lib/cache';
import TaskList from '@/components/TaskList';
import TaskFilters from '@/components/TaskFilters';
import TaskDetail from '@/components/TaskDetail';
import { FiActivity, FiRefreshCw } from 'react-icons/fi';
import { IoMdStats } from 'react-icons/io';

export default function Home() {
  const dispatch = useDispatch();
  const taskIds = useSelector(selectFilteredAndSortedTaskIds);
  const status = useSelector(selectTasksStatus);
  const error = useSelector(selectTasksError);
  const pagination = useSelector(selectPagination);
  const filters = useSelector(selectFilters);
  const sort = useSelector(selectSort);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasCachedData, setHasCachedData] = useState(false);

  // Connect to WebSocket
  const { isConnected } = useTaskFeed();

  // Set mounted flag
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Load tasks
  useEffect(() => {
    if (!isMounted) return;

    async function loadTasks() {
      try {
        const cached = await getCachedTasks();
        if (cached && isInitialLoad) {
          dispatch({
            type: 'tasks/fetchTasks/fulfilled',
            payload: {
              items: cached.tasks,
              page: cached.pagination.page,
              pageSize: cached.pagination.pageSize,
              total: cached.pagination.total,
            },
          });
          setHasCachedData(true);
          setIsInitialLoad(false);
        }

        const result = await dispatch(fetchTasks({
          page: pagination.page,
          pageSize: pagination.pageSize,
          type: filters.type,
          status: filters.status,
        })).unwrap();

        await cacheTasks({
          tasks: result.items,
          pagination: {
            page: result.page,
            pageSize: result.pageSize,
            total: result.total,
          },
          timestamp: Date.now(),
        });
        setHasCachedData(false);
      } catch (err) {
        console.error('Failed to fetch tasks:', err);
      }
    }

    loadTasks();
  }, [dispatch, pagination.page, pagination.pageSize, filters.type, filters.status, isInitialLoad, isMounted]);

  const handleTaskSelect = useCallback((taskId: string) => {
    setSelectedTaskId(taskId);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    dispatch(setPage(page));
  }, [dispatch]);

  const handleRetry = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await dispatch(fetchTasks({
        page: pagination.page,
        pageSize: pagination.pageSize,
      })).unwrap();
    } finally {
      setIsRefreshing(false);
    }
  }, [dispatch, pagination.page, pagination.pageSize]);

  const handleCloseDetail = useCallback(() => {
    setSelectedTaskId(null);
  }, []);

  const isLoading = status === 'loading' && taskIds.length === 0;

  if (!isMounted) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block animate-spin-slow rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600 font-medium">Loading console...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-100 rounded-xl">
            <FiActivity className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Annotation Console
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage and review AI training tasks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Connection Status */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg shadow-sm border border-gray-200/50">
            <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
            <span className="text-xs font-medium text-gray-600">
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRetry}
            disabled={isRefreshing}
            className="btn btn-secondary"
          >
            <FiRefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Tasks"
          value={pagination.total}
          icon={<IoMdStats className="h-5 w-5 text-primary-600" />}
          color="primary"
        />
        <StatCard
          label="Visible"
          value={taskIds.length}
          icon={<IoMdStats className="h-5 w-5 text-gray-600" />}
          color="gray"
        />
        <StatCard
          label="Page"
          value={`${pagination.page}/${Math.ceil(pagination.total / pagination.pageSize)}`}
          icon={<IoMdStats className="h-5 w-5 text-gray-600" />}
          color="gray"
        />
        <StatCard
          label="Status"
          value={isConnected ? 'Online' : 'Offline'}
          icon={<IoMdStats className={`h-5 w-5 ${isConnected ? 'text-green-600' : 'text-red-600'}`} />}
          color={isConnected ? 'green' : 'red'}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <TaskFilters />
        </div>

        <div className="lg:col-span-3 space-y-4">
          {hasCachedData && !error && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700">
              Showing cached tasks while the latest data refreshes.
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-fade-in">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-800">{error}</p>
                  <button
                    onClick={handleRetry}
                    className="mt-2 text-sm text-red-600 hover:text-red-800 font-medium underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          <TaskList
            taskIds={taskIds}
            selectedId={selectedTaskId}
            onSelect={handleTaskSelect}
            pagination={pagination}
            onPageChange={handlePageChange}
            isLoading={isLoading}
          />

          <TaskDetail taskId={selectedTaskId} onClose={handleCloseDetail} />
        </div>
      </div>
    </main>
  );
}

// Stat Card Component
function StatCard({ label, value, icon, color }: any) {
  const colors: Record<string, string> = {
    primary: 'bg-primary-50 border-primary-100',
    gray: 'bg-gray-50 border-gray-100',
    green: 'bg-green-50 border-green-100',
    red: 'bg-red-50 border-red-100',
  };

  return (
    <div className={`card p-4 border ${colors[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className="p-2 bg-white rounded-lg shadow-sm">
          {icon}
        </div>
      </div>
    </div>
  );
}