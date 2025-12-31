/**
 * 日付ユーティリティ関数
 */

import {
  format,
  parse,
  differenceInDays,
  addDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  isValid,
} from 'date-fns';
import { ja } from 'date-fns/locale';

const DATE_FORMAT = 'yyyy-MM-dd';

/**
 * DateをYYYY-MM-DD形式の文字列に変換
 */
export function formatDate(date: Date): string {
  return format(date, DATE_FORMAT);
}

/**
 * YYYY-MM-DD形式の文字列をDateに変換
 */
export function parseDate(dateString: string): Date {
  return parse(dateString, DATE_FORMAT, new Date());
}

/**
 * 日付が有効かチェック
 */
export function isValidDateString(dateString: string): boolean {
  const date = parseDate(dateString);
  return isValid(date);
}

/**
 * 2つの日付間の日数を計算（両端を含む）
 */
export function getDaysBetween(startDate: string, endDate: string): number {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  return differenceInDays(end, start) + 1;
}

/**
 * 日付に日数を加算
 */
export function addDaysToDate(dateString: string, days: number): string {
  const date = parseDate(dateString);
  return formatDate(addDays(date, days));
}

/**
 * 今日の日付を取得（YYYY-MM-DD形式）
 */
export function getToday(): string {
  return formatDate(new Date());
}

/**
 * 日付を日本語形式でフォーマット
 */
export function formatDateJapanese(dateString: string): string {
  const date = parseDate(dateString);
  return format(date, 'M月d日', { locale: ja });
}

/**
 * 曜日を日本語で取得
 */
export function getDayOfWeekJapanese(dateString: string): string {
  const date = parseDate(dateString);
  return format(date, 'E', { locale: ja });
}

/**
 * 指定期間の日付配列を生成
 */
export function getDateRange(startDate: string, endDate: string): string[] {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  return eachDayOfInterval({ start, end }).map(formatDate);
}

/**
 * 指定期間の週配列を生成
 */
export function getWeekRange(startDate: string, endDate: string): Date[] {
  const start = startOfWeek(parseDate(startDate), { locale: ja });
  const end = endOfWeek(parseDate(endDate), { locale: ja });
  return eachWeekOfInterval({ start, end }, { locale: ja });
}

/**
 * 指定期間の月配列を生成
 */
export function getMonthRange(startDate: string, endDate: string): Date[] {
  const start = startOfMonth(parseDate(startDate));
  const end = endOfMonth(parseDate(endDate));
  return eachMonthOfInterval({ start, end });
}

/**
 * 月の日本語表記を取得
 */
export function formatMonthJapanese(date: Date): string {
  return format(date, 'yyyy年M月', { locale: ja });
}

/**
 * 週の日本語表記を取得
 */
export function formatWeekJapanese(date: Date): string {
  const weekStart = startOfWeek(date, { locale: ja });
  return format(weekStart, 'M/d週', { locale: ja });
}

/**
 * 日付を表示用にフォーマット（YYYY/MM/DD形式）
 */
export function formatDateDisplay(dateString: string): string {
  const date = parseDate(dateString);
  return format(date, 'yyyy/MM/dd');
}

/**
 * タスクが遅延しているかチェック
 * 遅延 = 終了日が今日より前 かつ 進捗率が100%未満
 */
export function isDelayedTask(endDate: string, progress: number, today: string): boolean {
  return endDate < today && progress < 100;
}
