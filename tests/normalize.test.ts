// tests/normalize.test.ts
import { normalizeTask, normalizeTasks } from '@/lib/normalize';
import { RawTask } from '@/types/task';

describe('Normalization', () => {
  test('normalizes messy data correctly', () => {
    const raw: RawTask = {
      id: 't1',
      title: 'Test Task',
      type: 'video',
      status: 'InProgress',
      assignee: { id: 'u1', name: 'Alice' },
      annotationCount: '5',
      updatedAt: '2024-01-01T00:00:00.000Z',
      meta: { priority: 'high' },
    };

    const normalized = normalizeTask(raw);
    expect(normalized.type).toBe('video');
    expect(normalized.status).toBe('in_progress');
    expect(normalized.annotationCount).toBe(5);
    expect(typeof normalized.updatedAt).toBe('number');
  });

  test('handles unknown status gracefully', () => {
    const raw: RawTask = {
      id: 't2',
      title: 'Test Task 2',
      type: 'text',
      status: 'cancelled',
      assignee: null,
      annotationCount: 0,
      updatedAt: Date.now(),
      meta: {},
    };

    const normalized = normalizeTask(raw);
    expect(normalized.status).toBe('unknown');
  });
});