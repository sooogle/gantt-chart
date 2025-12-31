/**
 * UI状態のJotai atoms
 */

import { atom } from 'jotai';
import type { TimelineUnit } from '@/types';
import { getToday } from '@/lib/dateUtils';

/**
 * タイムライン表示単位
 */
export const timelineUnitAtom = atom<TimelineUnit>('day');

/**
 * 今日の日付（YYYY-MM-DD形式）
 */
export const todayAtom = atom<string>(getToday());

/**
 * ドラッグ中タスクID
 */
export const draggingTaskIdAtom = atom<string | null>(null);

/**
 * リサイズ中タスク情報
 */
export const resizingTaskAtom = atom<{
  taskId: string;
  edge: 'start' | 'end';
} | null>(null);

/**
 * 選択中タスクID
 */
export const selectedTaskIdAtom = atom<string | null>(null);

/**
 * 確認ダイアログ状態
 */
export const confirmDialogAtom = atom<{
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}>({
  isOpen: false,
  title: '',
  message: '',
  onConfirm: () => {},
});
