/**
 * ガントチャート計算ユーティリティ
 */

import type { Task, TimelineUnit } from '@/types';
import {
  parseDate,
  formatDate,
  getToday,
  addDaysToDate,
  getDaysBetween,
  getDateRange,
  getWeekRange,
  getMonthRange,
} from './dateUtils';

/**
 * タイムラインの範囲
 */
export interface TimelineRange {
  startDate: string;
  endDate: string;
}

interface CalculateTimelineRangeOptions {
  paddingDays?: number;
}

/**
 * タスク群からタイムラインの範囲を計算
 */
export function calculateTimelineRange(
  tasks: Task[],
  options: CalculateTimelineRangeOptions = {}
): TimelineRange {
  const { paddingDays = 0 } = options;

  if (tasks.length === 0) {
    const today = getToday();
    return {
      startDate: today,
      endDate: addDaysToDate(today, 30),
    };
  }

  let minStart = tasks[0]!.startDate;
  let maxEnd = tasks[0]!.endDate;

  for (const task of tasks) {
    if (task.startDate < minStart) {
      minStart = task.startDate;
    }
    if (task.endDate > maxEnd) {
      maxEnd = task.endDate;
    }
  }

  return {
    startDate: paddingDays > 0 ? addDaysToDate(minStart, -paddingDays) : minStart,
    endDate: paddingDays > 0 ? addDaysToDate(maxEnd, paddingDays) : maxEnd,
  };
}

/**
 * タスクのX座標（左端からの位置）を計算
 */
export function calculateTaskPosition(
  taskStartDate: string,
  timelineStartDate: string,
  dayWidth: number
): number {
  const days = getDaysBetween(timelineStartDate, taskStartDate) - 1;
  return Math.max(0, days * dayWidth);
}

/**
 * タスクバーの幅を計算
 */
export function calculateTaskWidth(
  startDate: string,
  endDate: string,
  dayWidth: number
): number {
  const days = getDaysBetween(startDate, endDate);
  return days * dayWidth;
}

/**
 * タイムライン単位に応じた1日あたりの幅を取得
 */
export function getDayWidth(unit: TimelineUnit): number {
  switch (unit) {
    case 'day':
      return 40;
    case 'week':
      return 20;
    case 'month':
      return 5;
    default:
      return 40;
  }
}

/**
 * タイムラインの日付配列を取得
 */
export function getTimelineDates(
  startDate: string,
  endDate: string,
  unit: TimelineUnit
): string[] {
  switch (unit) {
    case 'day':
      return getDateRange(startDate, endDate);
    case 'week':
      return getWeekRange(startDate, endDate).map((date) => formatDate(date));
    case 'month':
      return getMonthRange(startDate, endDate).map((date) => formatDate(date));
    default:
      return getDateRange(startDate, endDate);
  }
}

/**
 * 今日線のX座標を計算
 */
export function calculateTodayLinePosition(
  today: string,
  timelineStartDate: string,
  dayWidth: number
): number {
  const position = calculateTaskPosition(today, timelineStartDate, dayWidth);
  // 今日の中央に線を引く
  return position + dayWidth / 2;
}

/**
 * タイムライン全体の幅を計算
 */
export function calculateTimelineWidth(
  startDate: string,
  endDate: string,
  dayWidth: number
): number {
  const days = getDaysBetween(startDate, endDate);
  return days * dayWidth;
}

/**
 * マウス位置から日付を計算
 */
export function calculateDateFromPosition(
  x: number,
  timelineStartDate: string,
  dayWidth: number
): string {
  const dayOffset = Math.floor(x / dayWidth);
  return addDaysToDate(timelineStartDate, dayOffset);
}

/**
 * タスクバーのスタイル情報を計算
 */
export function calculateTaskBarStyle(
  task: Task,
  timelineStartDate: string,
  dayWidth: number
): { left: number; width: number } {
  const left = calculateTaskPosition(task.startDate, timelineStartDate, dayWidth);
  const width = calculateTaskWidth(task.startDate, task.endDate, dayWidth);
  return { left, width };
}
