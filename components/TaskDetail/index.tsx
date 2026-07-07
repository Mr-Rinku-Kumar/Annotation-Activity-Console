// components/TaskDetail/index.tsx
'use client';

import { useSelector } from '@/app/store';
import { selectTaskById } from '@/app/store/selectors';
import { useSummaryStream } from '@/hooks/useSummaryStream';
import ReactMarkdown from 'react-markdown';
import { sanitizeHtml } from '@/lib/sanitize';
import { memo, useEffect, useRef } from 'react';
import { FiX, FiUser, FiClock, FiHash, FiActivity, FiFileText } from 'react-icons/fi';
import { FaRegCalendarAlt } from 'react-icons/fa';

interface TaskDetailProps {
  taskId: string | null;
  onClose: () => void;
}

function TaskDetail({ taskId, onClose }: TaskDetailProps) {
  const task = useSelector((state) => taskId ? selectTaskById(state, taskId) : undefined);
  const { summary, isStreaming, error } = useSummaryStream(taskId);
  const detailRef = useRef<HTMLDivElement>(null);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Prevent body scroll when detail is open
  useEffect(() => {
    if (!taskId) return;
    
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [taskId]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (detailRef.current && !detailRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    
    if (taskId) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [taskId, onClose]);

  if (!taskId || !task) {
    return null;
  }

  const statusColors: Record<string, string> = {
    done: 'bg-green-100 text-green-800 border-green-200',
    in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
    blocked: 'bg-red-100 text-red-800 border-red-200',
    qa: 'bg-purple-100 text-purple-800 border-purple-200',
    todo: 'bg-gray-100 text-gray-800 border-gray-200',
    unknown: 'bg-gray-100 text-gray-500 border-gray-200',
  };

  const typeColors: Record<string, string> = {
    image: 'bg-pink-100 text-pink-800 border-pink-200',
    audio: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    text: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    video: 'bg-red-100 text-red-800 border-red-200',
    unknown: 'bg-gray-100 text-gray-500 border-gray-200',
  };

  return (
    <div 
      ref={detailRef}
      className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl overflow-y-auto z-50 animate-slide-in"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 truncate">{task.title}</h2>
            <p className="text-sm text-gray-500 mt-0.5">Task ID: {task.id}</p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 ml-3 p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close details"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Status & Type Badges */}
        <div className="flex flex-wrap gap-2 mb-6">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusColors[task.status] || statusColors.unknown}`}>
            <FiActivity className="h-3 w-3 mr-1.5" />
            {task.status.replace('_', ' ')}
          </span>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${typeColors[task.type] || typeColors.unknown}`}>
            <FiFileText className="h-3 w-3 mr-1.5" />
            {task.type}
          </span>
        </div>

        {/* Task Details Grid */}
        <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6">
          <div className="flex items-center gap-2 text-sm">
            <FiUser className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Assignee:</span>
            <span className="font-medium text-gray-900 truncate">
              {task.assignee?.name || 'Unassigned'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FiHash className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Annotations:</span>
            <span className="font-medium text-gray-900">{task.annotationCount}</span>
          </div>
          <div className="flex items-center gap-2 text-sm col-span-2">
            <FaRegCalendarAlt className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Updated:</span>
            <span className="font-medium text-gray-900">
              {new Date(task.updatedAt).toLocaleString()}
            </span>
          </div>
        </div>

        {/* AI Summary */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">AI Summary</h3>
            {isStreaming && (
              <span className="text-xs text-blue-500 flex items-center gap-1.5">
                <span className="inline-block animate-spin rounded-full h-3 w-3 border-2 border-blue-500 border-t-transparent"></span>
                Generating...
              </span>
            )}
          </div>

          <div className="prose prose-sm max-w-none">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600 flex items-start gap-2">
                <FiX className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {summary ? (
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 max-h-96 overflow-y-auto">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => <h1 className="text-xl font-bold text-gray-900 mb-2">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-lg font-bold text-gray-900 mb-2">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-base font-semibold text-gray-900 mb-1">{children}</h3>,
                    p: ({ children }) => <p className="text-gray-700 mb-2">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-gray-700">{children}</li>,
                    code: ({ children }) => (
                      <code className="bg-gray-200 px-1.5 py-0.5 rounded text-sm font-mono">
                        {children}
                      </code>
                    ),
                    pre: ({ children }) => (
                      <pre className="bg-gray-800 text-gray-100 p-3 rounded-lg overflow-x-auto text-sm">
                        {children}
                      </pre>
                    ),
                    img: ({ node, ...props }) => {
                      const sanitized = sanitizeHtml(props.src || '');
                      return <img {...props} src={sanitized} alt={props.alt || ''} className="max-w-full rounded-lg" />;
                    },
                    a: ({ node, ...props }) => {
                      const sanitized = sanitizeHtml(props.href || '');
                      return <a {...props} href={sanitized} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline" />;
                    },
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600">
                        {children}
                      </blockquote>
                    ),
                  }}
                >
                  {summary}
                </ReactMarkdown>
              </div>
            ) : !isStreaming ? (
              <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-xl border border-gray-200">
                <FiFileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No summary available</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(TaskDetail);