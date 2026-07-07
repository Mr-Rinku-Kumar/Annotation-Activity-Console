// hooks/useSummaryStream.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { getCachedSummary, cacheSummary } from '@/lib/cache';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function useSummaryStream(taskId: string | null) {
  const [summary, setSummary] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  const fetchSummary = useCallback(async () => {
    if (!taskId) {
      setSummary('');
      setIsStreaming(false);
      setError(null);
      return;
    }

    // Check cache first
    const cachedSummary = await getCachedSummary(taskId);
    if (cachedSummary) {
      setSummary(cachedSummary);
      setIsStreaming(false);
      setError(null);
      return;
    }

    // Cancel any ongoing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setSummary('');
    setIsStreaming(true);
    setError(null);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(`${API_BASE}/api/tasks/${taskId}/summary`, {
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch summary: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedSummary = '';
      let isComplete = false;

      while (!isComplete) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        // Parse SSE events
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const event of events) {
          const lines = event.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === 'end') {
                isComplete = true;
                // Stream done - cache the summary
                await cacheSummary(taskId, accumulatedSummary);
                setIsStreaming(false);
                break;
              }
              try {
                const chunk = JSON.parse(data);
                if (typeof chunk === 'string') {
                  accumulatedSummary += chunk;
                  if (isMountedRef.current) {
                    setSummary(accumulatedSummary);
                  }
                }
              } catch (e) {
                console.warn('Failed to parse chunk:', e);
              }
            }
          }
        }
      }

      setIsStreaming(false);
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          // Stream was cancelled, this is expected
          return;
        }
        if (isMountedRef.current) {
          setError(err.message);
        }
      } else if (isMountedRef.current) {
        setError('An unknown error occurred');
      }
      setIsStreaming(false);
    }
  }, [taskId]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchSummary();

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [fetchSummary]);

  return { summary, isStreaming, error };
}