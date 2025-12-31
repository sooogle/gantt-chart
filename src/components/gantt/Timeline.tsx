'use client';

/**
 * タイムライン（グリッド背景と今日線）コンポーネント
 */

import * as React from 'react';

import { cn } from '@/lib/utils';
import { parseDate } from '@/lib/dateUtils';
import {
  getDayWidth,
  calculateTodayLinePosition,
  calculateTimelineWidth,
} from '@/lib/ganttUtils';
import type { TimelineUnit } from '@/types';

interface TimelineProps {
  dates: string[];
  unit: TimelineUnit;
  today: string;
  timelineStart: string;
  timelineEnd: string;
  height: number;
  className?: string;
}

export function Timeline({
  dates,
  unit,
  today,
  timelineStart,
  timelineEnd,
  height,
  className,
}: TimelineProps) {
  const dayWidth = getDayWidth(unit);
  const totalWidth = calculateTimelineWidth(timelineStart, timelineEnd, dayWidth);
  const todayPosition = calculateTodayLinePosition(today, timelineStart, dayWidth);

  // 今日がタイムライン範囲内かチェック
  const isTodayVisible = today >= timelineStart && today <= timelineEnd;

  return (
    <div
      className={cn('relative', className)}
      style={{ width: `${totalWidth}px`, height: `${height}px` }}
    >
      {/* グリッド線 */}
      <div className="absolute inset-0 flex">
        {dates.map((dateString, index) => {
          const date = parseDate(dateString);
          const dayOfWeek = date.getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

          return (
            <div
              key={dateString}
              style={{ width: `${dayWidth}px`, minWidth: `${dayWidth}px` }}
              className={cn(
                'h-full border-r border-border/50',
                isWeekend && unit === 'day' && 'bg-muted/30'
              )}
            />
          );
        })}
      </div>

      {/* 今日線 */}
      {isTodayVisible && (
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20"
          style={{ left: `${todayPosition}px` }}
          data-testid="today-line"
        >
          <div className="absolute -top-1 -left-2 bg-red-500 text-white text-[10px] px-1 rounded">
            今日
          </div>
        </div>
      )}
    </div>
  );
}
