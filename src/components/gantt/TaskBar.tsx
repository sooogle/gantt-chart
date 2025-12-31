'use client';

/**
 * タスクバーコンポーネント
 */

import * as React from 'react';
import { AlertTriangle } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { Task } from '@/types';

interface TaskBarProps {
  task: Task;
  left: number;
  width: number;
  isDelayed: boolean;
  isSelected?: boolean;
  onClick?: () => void;
}

export function TaskBar({
  task,
  left,
  width,
  isDelayed,
  isSelected = false,
  onClick,
}: TaskBarProps) {
  const progressWidth = (width * task.progress) / 100;

  const getProgressColor = () => {
    if (isDelayed) return 'bg-destructive/80';
    if (task.progress === 100) return 'bg-green-500';
    if (task.progress >= 50) return 'bg-blue-500';
    return 'bg-primary';
  };

  return (
    <div
      data-testid={`task-bar-${task.id}`}
      role="button"
      tabIndex={0}
      aria-label={`${task.name} - ${task.progress}%完了`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      style={{
        left: `${left}px`,
        width: `${width}px`,
      }}
      className={cn(
        'absolute h-8 rounded-md cursor-pointer transition-all',
        'hover:ring-2 hover:ring-ring hover:ring-offset-1',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
        isDelayed
          ? 'bg-destructive/20 border-2 border-destructive'
          : 'bg-secondary border border-border',
        isSelected && 'ring-2 ring-primary ring-offset-1'
      )}
    >
      {/* 進捗バー */}
      <div
        className={cn(
          'absolute inset-y-0 left-0 rounded-l-md transition-all',
          getProgressColor(),
          task.progress === 100 && 'rounded-r-md'
        )}
        style={{ width: `${progressWidth}px` }}
        data-testid="progress-bar"
      />

      {/* タスク名と進捗率 */}
      <div className="relative z-10 flex items-center justify-between h-full px-2">
        <span
          className={cn(
            'text-xs font-medium truncate',
            task.progress > 50 ? 'text-white' : 'text-foreground'
          )}
        >
          {task.name}
        </span>
        <div className="flex items-center gap-1">
          {isDelayed && (
            <AlertTriangle className="h-3 w-3 text-destructive flex-shrink-0" />
          )}
          <span
            className={cn(
              'text-xs font-medium flex-shrink-0',
              task.progress > 80 ? 'text-white' : 'text-muted-foreground'
            )}
          >
            {task.progress}%
          </span>
        </div>
      </div>
    </div>
  );
}
