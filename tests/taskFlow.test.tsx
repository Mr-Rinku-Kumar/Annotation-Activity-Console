import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider, useSelector } from 'react-redux';
import tasksReducer, { fetchTasks } from '@/app/store/tasksSlice';
import { selectFilteredAndSortedTaskIds } from '@/app/store/selectors';
import TaskFilters from '@/components/TaskFilters';
import TaskList from '@/components/TaskList';
import type { RootState } from '@/app/store';

function TaskListHarness() {
  const taskIds = useSelector(selectFilteredAndSortedTaskIds);
  return (
    <TaskList
      taskIds={taskIds}
      selectedId={null}
      onSelect={() => undefined}
      pagination={{ page: 1, pageSize: 20, total: taskIds.length }}
      onPageChange={() => undefined}
    />
  );
}

describe('Task filters and selectors', () => {
  test('selectFilteredAndSortedTaskIds respects the active filters', () => {
    const state = {
      tasks: {
        ids: ['t1', 't2'],
        entities: {
          t1: {
            id: 't1',
            title: 'Alpha',
            type: 'image',
            status: 'in_progress',
            assignee: null,
            annotationCount: 3,
            updatedAt: 1000,
            meta: {},
          },
          t2: {
            id: 't2',
            title: 'Beta',
            type: 'text',
            status: 'done',
            assignee: null,
            annotationCount: 1,
            updatedAt: 2000,
            meta: {},
          },
        },
        status: 'succeeded',
        error: null,
        pagination: { page: 1, pageSize: 20, total: 2 },
        filters: { type: 'image', status: '', search: '' },
        sortBy: 'updatedAt' as const,
        sortOrder: 'desc' as const,
      },
    } as RootState;

    expect(selectFilteredAndSortedTaskIds(state)).toEqual(['t1']);
  });

  test('filtering updates the visible task rows', () => {
    const store = configureStore({ reducer: { tasks: tasksReducer } });
    store.dispatch(
      fetchTasks.fulfilled(
        {
          items: [
            {
              id: 't1',
              title: 'Image Task',
              type: 'image',
              status: 'in_progress',
              assignee: null,
              annotationCount: 3,
              updatedAt: 1000,
              meta: {},
            },
            {
              id: 't2',
              title: 'Text Task',
              type: 'text',
              status: 'done',
              assignee: null,
              annotationCount: 1,
              updatedAt: 2000,
              meta: {},
            },
          ],
          page: 1,
          pageSize: 20,
          total: 2,
        },
        'request-id',
        { page: 1, pageSize: 20 }
      )
    );

    render(
      <Provider store={store}>
        <TaskFilters />
        <TaskListHarness />
      </Provider>
    );

    expect(screen.getByText('Image Task')).toBeInTheDocument();
    expect(screen.getByText('Text Task')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/task type/i), {
      target: { value: 'image' },
    });

    expect(screen.getByText('Image Task')).toBeInTheDocument();
    expect(screen.queryByText('Text Task')).not.toBeInTheDocument();
  });
});
