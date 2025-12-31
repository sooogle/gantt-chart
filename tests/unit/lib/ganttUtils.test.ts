/**
 * ganttUtils のユニットテスト
 */

import { describe, it, expect } from 'vitest';
import {
  calculateTimelineRange,
  calculateTaskPosition,
  calculateTaskWidth,
  getTimelineDates,
  getDayWidth,
} from '@/lib/ganttUtils';
import type { Task } from '@/types';

const createTask = (
  id: string,
  startDate: string,
  endDate: string,
  progress = 0
): Task => ({
  id,
  projectId: 'project-1',
  name: `Task ${id}`,
  startDate,
  endDate,
  progress,
  order: 0,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
  dependencies: [],
});

describe('calculateTimelineRange', () => {
  it('タスク群の最小開始日と最大終了日を返す', () => {
    const tasks = [
      createTask('1', '2025-01-10', '2025-01-20'),
      createTask('2', '2025-01-05', '2025-01-15'),
      createTask('3', '2025-01-15', '2025-01-25'),
    ];

    const result = calculateTimelineRange(tasks);

    expect(result.startDate).toBe('2025-01-05');
    expect(result.endDate).toBe('2025-01-25');
  });

  it('タスクが1つの場合はそのタスクの期間を返す', () => {
    const tasks = [createTask('1', '2025-02-01', '2025-02-15')];

    const result = calculateTimelineRange(tasks);

    expect(result.startDate).toBe('2025-02-01');
    expect(result.endDate).toBe('2025-02-15');
  });

  it('タスクが空の場合は今日を基準にデフォルト範囲を返す', () => {
    const result = calculateTimelineRange([]);

    // 今日から1ヶ月の範囲
    expect(result.startDate).toBeDefined();
    expect(result.endDate).toBeDefined();
  });

  it('パディングを追加できる', () => {
    const tasks = [createTask('1', '2025-01-10', '2025-01-20')];

    const result = calculateTimelineRange(tasks, { paddingDays: 7 });

    expect(result.startDate).toBe('2025-01-03');
    expect(result.endDate).toBe('2025-01-27');
  });
});

describe('calculateTaskPosition', () => {
  it('タイムライン開始日からのオフセットを計算する', () => {
    const timelineStart = '2025-01-01';
    const taskStart = '2025-01-06';
    const dayWidth = 40;

    const result = calculateTaskPosition(taskStart, timelineStart, dayWidth);

    // 5日後 → 5 * 40 = 200
    expect(result).toBe(200);
  });

  it('タイムライン開始日と同じ日は0を返す', () => {
    const timelineStart = '2025-01-01';
    const taskStart = '2025-01-01';
    const dayWidth = 40;

    const result = calculateTaskPosition(taskStart, timelineStart, dayWidth);

    expect(result).toBe(0);
  });
});

describe('calculateTaskWidth', () => {
  it('タスクの期間に基づいて幅を計算する', () => {
    const startDate = '2025-01-01';
    const endDate = '2025-01-05';
    const dayWidth = 40;

    const result = calculateTaskWidth(startDate, endDate, dayWidth);

    // 5日間（両端含む） → 5 * 40 = 200
    expect(result).toBe(200);
  });

  it('同日の場合は1日分の幅を返す', () => {
    const startDate = '2025-01-10';
    const endDate = '2025-01-10';
    const dayWidth = 40;

    const result = calculateTaskWidth(startDate, endDate, dayWidth);

    expect(result).toBe(40);
  });
});

describe('getTimelineDates', () => {
  it('日単位で日付の配列を返す', () => {
    const result = getTimelineDates('2025-01-01', '2025-01-05', 'day');

    expect(result).toHaveLength(5);
    expect(result[0]).toBe('2025-01-01');
    expect(result[4]).toBe('2025-01-05');
  });

  it('週単位で週の開始日の配列を返す', () => {
    const result = getTimelineDates('2025-01-01', '2025-01-31', 'week');

    // 1月は5週間程度
    expect(result.length).toBeGreaterThanOrEqual(4);
    expect(result.length).toBeLessThanOrEqual(6);
  });

  it('月単位で月の配列を返す', () => {
    const result = getTimelineDates('2025-01-01', '2025-03-31', 'month');

    expect(result).toHaveLength(3);
  });
});

describe('getDayWidth', () => {
  it('日単位のデフォルト幅を返す', () => {
    expect(getDayWidth('day')).toBe(40);
  });

  it('週単位の幅を返す', () => {
    // 週単位は1週間=7日分
    expect(getDayWidth('week')).toBe(20);
  });

  it('月単位の幅を返す', () => {
    // 月単位は約30日分を圧縮
    expect(getDayWidth('month')).toBe(5);
  });
});
