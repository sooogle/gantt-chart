/**
 * バリデーション関数
 */

import type { ValidationResult, Task } from '@/types';
import { isValidDateString } from './dateUtils';

/**
 * プロジェクト名のバリデーション
 */
export function validateProjectName(name: string): ValidationResult {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'プロジェクト名を入力してください' };
  }

  if (trimmed.length > 100) {
    return { valid: false, error: 'プロジェクト名は100文字以内で入力してください' };
  }

  return { valid: true };
}

/**
 * タスク名のバリデーション
 */
export function validateTaskName(name: string): ValidationResult {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'タスク名を入力してください' };
  }

  if (trimmed.length > 200) {
    return { valid: false, error: 'タスク名は200文字以内で入力してください' };
  }

  return { valid: true };
}

/**
 * タスク日付のバリデーション
 */
export function validateTaskDates(startDate: string, endDate: string): ValidationResult {
  if (!startDate) {
    return { valid: false, error: '開始日を入力してください' };
  }

  if (!endDate) {
    return { valid: false, error: '終了日を入力してください' };
  }

  if (!isValidDateString(startDate)) {
    return { valid: false, error: '開始日の形式が正しくありません' };
  }

  if (!isValidDateString(endDate)) {
    return { valid: false, error: '終了日の形式が正しくありません' };
  }

  if (startDate > endDate) {
    return { valid: false, error: '開始日は終了日以前に設定してください' };
  }

  return { valid: true };
}

/**
 * 進捗率のバリデーション
 */
export function validateProgress(progress: number): ValidationResult {
  if (typeof progress !== 'number' || isNaN(progress)) {
    return { valid: false, error: '進捗率は数値で入力してください' };
  }

  if (!Number.isInteger(progress)) {
    return { valid: false, error: '進捗率は整数で入力してください' };
  }

  if (progress < 0 || progress > 100) {
    return { valid: false, error: '進捗率は0〜100の範囲で入力してください' };
  }

  return { valid: true };
}

/**
 * 循環依存のチェック
 */
export function hasCyclicDependency(
  taskId: string,
  newDependencies: string[],
  allTasks: Task[]
): boolean {
  // 自己参照チェック
  if (newDependencies.includes(taskId)) {
    return true;
  }

  // 深さ優先探索で循環を検出
  const visited = new Set<string>();
  const stack = [...newDependencies];

  while (stack.length > 0) {
    const current = stack.pop()!;

    if (current === taskId) {
      return true;
    }

    if (visited.has(current)) {
      continue;
    }

    visited.add(current);

    const task = allTasks.find((t) => t.id === current);
    if (task) {
      stack.push(...task.dependencies);
    }
  }

  return false;
}

/**
 * 依存関係のバリデーション
 */
export function validateDependencies(
  taskId: string,
  dependencies: string[],
  allTasks: Task[]
): ValidationResult {
  // 存在チェック
  const taskIds = new Set(allTasks.map((t) => t.id));
  const invalidDeps = dependencies.filter((dep) => !taskIds.has(dep));

  if (invalidDeps.length > 0) {
    return {
      valid: false,
      error: '存在しないタスクへの依存関係が含まれています',
    };
  }

  // 循環チェック
  if (hasCyclicDependency(taskId, dependencies, allTasks)) {
    return {
      valid: false,
      error: '循環依存が検出されました。依存関係を見直してください',
    };
  }

  return { valid: true };
}
