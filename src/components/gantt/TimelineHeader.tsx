'use client';

/**
 * タイムラインヘッダーコンポーネント
 */

import * as React from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

import { cn } from '@/lib/utils';
import { parseDate, getDayOfWeekJapanese } from '@/lib/dateUtils';
import { getDayWidth } from '@/lib/ganttUtils';
import type { TimelineUnit } from '@/types';

interface TimelineHeaderProps {
  dates: string[];
  unit: TimelineUnit;
  className?: string;
}

export function TimelineHeader({ dates, unit, className }: TimelineHeaderProps) {
  const dayWidth = getDayWidth(unit);

  const formatLabel = (dateString: string): { primary: string; secondary?: string } => {
    const date = parseDate(dateString);

    switch (unit) {
      case 'day':
        return {
          primary: format(date, 'd', { locale: ja }),
          secondary: getDayOfWeekJapanese(dateString),
        };
      case 'week':
        return {
          primary: format(date, 'M/d', { locale: ja }),
          secondary: '週',
        };
      case 'month':
        return {
          primary: format(date, 'M月', { locale: ja }),
        };
      default:
        return { primary: format(date, 'd', { locale: ja }) };
    }
  };

  // 月表示用の月ヘッダーを生成
  const monthHeaders = React.useMemo(() => {
    if (unit !== 'day') return null;

    const months: Array<{ label: string; startIndex: number; count: number }> = [];
    let currentMonth = '';
    let startIndex = 0;
    let count = 0;

    dates.forEach((dateString, index) => {
      const date = parseDate(dateString);
      const monthLabel = format(date, 'yyyy年M月', { locale: ja });

      if (monthLabel !== currentMonth) {
        if (currentMonth) {
          months.push({ label: currentMonth, startIndex, count });
        }
        currentMonth = monthLabel;
        startIndex = index;
        count = 1;
      } else {
        count++;
      }
    });

    if (currentMonth) {
      months.push({ label: currentMonth, startIndex, count });
    }

    return months;
  }, [dates, unit]);

  return (
    <div className={cn('border-b bg-muted/30', className)}>
      {/* 月ヘッダー（日単位表示時のみ） */}
      {monthHeaders && (
        <div className="flex border-b">
          {monthHeaders.map(({ label, startIndex, count }) => (
            <div
              key={`${label}-${startIndex}`}
              style={{ width: `${count * dayWidth}px` }}
              className="text-center text-xs font-medium py-1 border-r last:border-r-0"
            >
              {label}
            </div>
          ))}
        </div>
      )}

      {/* 日付ヘッダー */}
      <div className="flex">
        {dates.map((dateString, index) => {
          const { primary, secondary } = formatLabel(dateString);
          const date = parseDate(dateString);
          const dayOfWeek = date.getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

          return (
            <div
              key={dateString}
              style={{ width: `${dayWidth}px`, minWidth: `${dayWidth}px` }}
              className={cn(
                'flex flex-col items-center justify-center py-1 border-r last:border-r-0 text-xs',
                isWeekend && unit === 'day' && 'bg-muted/50'
              )}
            >
              <span className="font-medium">{primary}</span>
              {secondary && (
                <span className="text-muted-foreground text-[10px]">
                  {secondary}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
