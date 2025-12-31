'use client';

/**
 * ガントチャートコンテナコンポーネント
 */

import * as React from 'react';
import { useAtom, useAtomValue } from 'jotai';

import { cn } from '@/lib/utils';
import { timelineUnitAtom, todayAtom } from '@/stores/uiAtoms';
import { isDelayedTask } from '@/lib/dateUtils';
import {
  calculateTimelineRange,
  getTimelineDates,
  getDayWidth,
  calculateTaskBarStyle,
  calculateTimelineWidth,
} from '@/lib/ganttUtils';
import { TimelineHeader } from './TimelineHeader';
import { TimelineUnitSelector } from './TimelineUnitSelector';
import { Timeline } from './Timeline';
import { TaskBar } from './TaskBar';
import type { Task, TimelineUnit } from '@/types';

interface GanttChartProps {
  tasks: Task[];
  onTaskClick?: (taskId: string) => void;
  selectedTaskId?: string | null;
  className?: string;
}

const TASK_ROW_HEIGHT = 48;
const TASK_NAME_WIDTH = 200;

export function GanttChart({
  tasks,
  onTaskClick,
  selectedTaskId,
  className,
}: GanttChartProps) {
  const [timelineUnit, setTimelineUnit] = useAtom(timelineUnitAtom);
  const today = useAtomValue(todayAtom);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  // タイムライン範囲を計算（前後に7日のパディング）
  const timelineRange = React.useMemo(
    () => calculateTimelineRange(tasks, { paddingDays: 7 }),
    [tasks]
  );

  // タイムライン日付配列
  const timelineDates = React.useMemo(
    () => getTimelineDates(timelineRange.startDate, timelineRange.endDate, timelineUnit),
    [timelineRange, timelineUnit]
  );

  const dayWidth = getDayWidth(timelineUnit);
  const timelineWidth = calculateTimelineWidth(
    timelineRange.startDate,
    timelineRange.endDate,
    dayWidth
  );
  const contentHeight = Math.max(tasks.length * TASK_ROW_HEIGHT, 200);

  // タスクをorder順にソート
  const sortedTasks = React.useMemo(
    () => [...tasks].sort((a, b) => a.order - b.order),
    [tasks]
  );

  // 今日線が見えるように自動スクロール
  React.useEffect(() => {
    if (scrollContainerRef.current && today >= timelineRange.startDate && today <= timelineRange.endDate) {
      const todayOffset = getTimelineDates(timelineRange.startDate, today, 'day').length * dayWidth;
      const containerWidth = scrollContainerRef.current.clientWidth - TASK_NAME_WIDTH;
      const scrollPosition = Math.max(0, todayOffset - containerWidth / 2);
      scrollContainerRef.current.scrollLeft = scrollPosition;
    }
  }, [today, timelineRange, dayWidth]);

  const handleTimelineUnitChange = (unit: TimelineUnit) => {
    setTimelineUnit(unit);
  };

  return (
    <div className={cn('flex flex-col border rounded-lg bg-background', className)}>
      {/* ヘッダー */}
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="text-lg font-semibold">ガントチャート</h3>
        <TimelineUnitSelector
          value={timelineUnit}
          onChange={handleTimelineUnitChange}
        />
      </div>

      {/* チャート本体 */}
      <div className="flex overflow-hidden">
        {/* タスク名列（固定） */}
        <div
          className="flex-shrink-0 border-r bg-muted/30"
          style={{ width: `${TASK_NAME_WIDTH}px` }}
        >
          {/* ヘッダー部分のスペーサー */}
          <div className="h-[60px] border-b flex items-center px-4">
            <span className="text-sm font-medium text-muted-foreground">タスク</span>
          </div>
          {/* タスク名リスト */}
          <div>
            {sortedTasks.map((task) => (
              <div
                key={task.id}
                className={cn(
                  'h-12 flex items-center px-4 border-b',
                  'hover:bg-accent/50 cursor-pointer transition-colors',
                  selectedTaskId === task.id && 'bg-primary/10'
                )}
                onClick={() => onTaskClick?.(task.id)}
              >
                <span className="text-sm truncate">{task.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* タイムライン部分（スクロール可能） */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-x-auto overflow-y-hidden"
        >
          <div style={{ width: `${timelineWidth}px` }}>
            {/* タイムラインヘッダー */}
            <TimelineHeader dates={timelineDates} unit={timelineUnit} />

            {/* タスクバー領域 */}
            <div className="relative" style={{ height: `${contentHeight}px` }}>
              {/* グリッド背景と今日線 */}
              <Timeline
                dates={timelineDates}
                unit={timelineUnit}
                today={today}
                timelineStart={timelineRange.startDate}
                timelineEnd={timelineRange.endDate}
                height={contentHeight}
              />

              {/* タスクバー */}
              {sortedTasks.map((task, index) => {
                const { left, width } = calculateTaskBarStyle(
                  task,
                  timelineRange.startDate,
                  dayWidth
                );
                const isDelayed = isDelayedTask(task.endDate, task.progress, today);

                return (
                  <div
                    key={task.id}
                    className="absolute w-full"
                    style={{
                      top: `${index * TASK_ROW_HEIGHT + 8}px`,
                      height: `${TASK_ROW_HEIGHT}px`,
                    }}
                  >
                    <TaskBar
                      task={task}
                      left={left}
                      width={width}
                      isDelayed={isDelayed}
                      isSelected={selectedTaskId === task.id}
                      onClick={() => onTaskClick?.(task.id)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 空の状態 */}
      {tasks.length === 0 && (
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          <p>タスクがありません。タスクを追加してください。</p>
        </div>
      )}
    </div>
  );
}
