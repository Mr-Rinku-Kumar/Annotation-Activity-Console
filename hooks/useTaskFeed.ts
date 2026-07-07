// hooks/useTaskFeed.ts
import { useEffect, useRef, useCallback, useState } from 'react';
import { useDispatch, useSelector } from '@/app/store';
import { taskUpdated, taskAssigned, annotationCreated, fetchTask } from '@/app/store/tasksSlice';
import { RootState } from '@/app/store';
import { WSEvent } from '@/types/task';
import { normalizeStatus } from '@/lib/normalize';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000/ws';

export function useTaskFeed() {
  const dispatch = useDispatch();
  const taskById = useSelector((state: RootState) => state.tasks.entities);
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttempts = useRef(0);
  const [isConnected, setIsConnected] = useState(false);
  const MAX_RECONNECT_ATTEMPTS = 5;

  const connect = useCallback(() => {
    if (ws.current && (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      ws.current = new WebSocket(WS_URL);

      ws.current.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
        if (reconnectTimeout.current) {
          clearTimeout(reconnectTimeout.current);
          reconnectTimeout.current = null;
        }
      };

      ws.current.onmessage = (event) => {
        try {
          const data: WSEvent = JSON.parse(event.data);
          switch (data.kind) {
            case 'task.updated': {
              const existingTask = taskById[data.payload.id];
              if (existingTask) {
                dispatch(taskUpdated({
                  id: data.payload.id,
                  status: normalizeStatus(data.payload.status),
                  updatedAt: data.payload.updatedAt,
                }));
              } else {
                void dispatch(fetchTask(data.payload.id));
              }
              break;
            }
            case 'task.assigned': {
              const existingTask = taskById[data.payload.id];
              if (existingTask) {
                dispatch(taskAssigned(data.payload));
              } else {
                void dispatch(fetchTask(data.payload.id));
              }
              break;
            }
            case 'annotation.created':
              dispatch(annotationCreated(data.payload));
              break;
            default:
              console.warn('Unknown event kind:', data);
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.current.onerror = () => {
        setIsConnected(false);
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 10000);
          reconnectTimeout.current = setTimeout(() => {
            reconnectAttempts.current += 1;
            connect();
          }, delay);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }, [dispatch, taskById]);

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
        ws.current = null;
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
        reconnectTimeout.current = null;
      }
    };
  }, [connect]);

  return { isConnected };
}