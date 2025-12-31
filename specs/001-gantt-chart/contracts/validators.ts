/**
 * ガントチャートアプリ - バリデーション契約
 *
 * このファイルはバリデーション関数の実装を定義します。
 * 実装時にこのファイルを src/lib/validators.ts にコピーして使用してください。
 */

import type { ValidationResult, Task } from './types';

// ============================================================
// プロジェクトバリデーション
// ============================================================

/**
 * プロジェクト名のバリデーション
 *
 * @param name - プロジェクト名
 * @returns バリデーション結果
 *
 * @example
 * const result = validateProjectName('マイプロジェクト');
 * if (!result.valid) {
 *   console.error(result.error);
 * }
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

// ============================================================
// タスクバリデーション
// ============================================================

/**
 * タスク名のバリデーション
 *
 * @param name - タスク名
 * @returns バリデーション結果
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
 *
 * @param startDate - 開始日（YYYY-MM-DD形式）
 * @param endDate - 終了日（YYYY-MM-DD形式）
 * @returns バリデーション結果
 */
export function validateTaskDates(
  startDate: string,
  endDate: string
): ValidationResult {
  if (!startDate) {
    return { valid: false, error: '開始日を入力してください' };
  }

  if (!endDate) {
    return { valid: false, error: '終了日を入力してください' };
  }

  // 日付形式チェック（YYYY-MM-DD）
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate)) {
    return { valid: false, error: '開始日の形式が正しくありません' };
  }

  if (!dateRegex.test(endDate)) {
    return { valid: false, error: '終了日の形式が正しくありません' };
  }

  // 日付の妥当性チェック
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime())) {
    return { valid: false, error: '開始日が無効な日付です' };
  }

  if (isNaN(end.getTime())) {
    return { valid: false, error: '終了日が無効な日付です' };
  }

  // 開始日 <= 終了日
  if (startDate > endDate) {
    return { valid: false, error: '開始日は終了日以前に設定してください' };
  }

  return { valid: true };
}

/**
 * 進捗率のバリデーション
 *
 * @param progress - 進捗率
 * @returns バリデーション結果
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

// ============================================================
// 依存関係バリデーション
// ============================================================

/**
 * 循環依存のチェック
 *
 * @param taskId - チェック対象のタスクID
 * @param newDependencies - 新しい依存関係配列
 * @param allTasks - 全タスク配列
 * @returns 循環依存がある場合はtrue
 *
 * @example
 * if (hasCyclicDependency(taskId, newDeps, tasks)) {
 *   showError('循環依存が検出されました');
 * }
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
      return true; // 循環検出
    }

    if (visited.has(current)) {
      continue; // 既に探索済み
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
 * 依存関係の存在チェック
 *
 * @param dependencies - 依存関係配列
 * @param allTasks - 全タスク配列
 * @returns 存在しないタスクIDがある場合はそのID配列
 */
export function findInvalidDependencies(
  dependencies: string[],
  allTasks: Task[]
): string[] {
  const taskIds = new Set(allTasks.map((t) => t.id));
  return dependencies.filter((dep) => !taskIds.has(dep));
}

/**
 * 依存関係のバリデーション
 *
 * @param taskId - チェック対象のタスクID
 * @param dependencies - 依存関係配列
 * @param allTasks - 全タスク配列
 * @returns バリデーション結果
 */
export function validateDependencies(
  taskId: string,
  dependencies: string[],
  allTasks: Task[]
): ValidationResult {
  // 存在チェック
  const invalidDeps = findInvalidDependencies(dependencies, allTasks);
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

// ============================================================
// 複合バリデーション
// ============================================================

/**
 * タスク作成入力のバリデーション
 *
 * @param input - タスク作成入力
 * @param allTasks - 全タスク配列
 * @returns バリデーション結果
 */
export function validateCreateTaskInput(
  input: {
    name: string;
    startDate: string;
    endDate: string;
    progress?: number;
    dependencies?: string[];
  },
  allTasks: Task[]
): ValidationResult {
  // タスク名
  const nameResult = validateTaskName(input.name);
  if (!nameResult.valid) return nameResult;

  // 日付
  const datesResult = validateTaskDates(input.startDate, input.endDate);
  if (!datesResult.valid) return datesResult;

  // 進捗率（オプション）
  if (input.progress !== undefined) {
    const progressResult = validateProgress(input.progress);
    if (!progressResult.valid) return progressResult;
  }

  // 依存関係（オプション）
  // 新規作成時はtaskIdが未定のため循環チェックはスキップ

  return { valid: true };
}

/**
 * タスク更新入力のバリデーション
 *
 * @param taskId - 更新対象タスクID
 * @param input - タスク更新入力
 * @param currentTask - 現在のタスク
 * @param allTasks - 全タスク配列
 * @returns バリデーション結果
 */
export function validateUpdateTaskInput(
  taskId: string,
  input: {
    name?: string;
    startDate?: string;
    endDate?: string;
    progress?: number;
    dependencies?: string[];
  },
  currentTask: Task,
  allTasks: Task[]
): ValidationResult {
  // タスク名
  if (input.name !== undefined) {
    const nameResult = validateTaskName(input.name);
    if (!nameResult.valid) return nameResult;
  }

  // 日付
  const startDate = input.startDate ?? currentTask.startDate;
  const endDate = input.endDate ?? currentTask.endDate;
  if (input.startDate !== undefined || input.endDate !== undefined) {
    const datesResult = validateTaskDates(startDate, endDate);
    if (!datesResult.valid) return datesResult;
  }

  // 進捗率
  if (input.progress !== undefined) {
    const progressResult = validateProgress(input.progress);
    if (!progressResult.valid) return progressResult;
  }

  // 依存関係
  if (input.dependencies !== undefined) {
    const depsResult = validateDependencies(
      taskId,
      input.dependencies,
      allTasks
    );
    if (!depsResult.valid) return depsResult;
  }

  return { valid: true };
}
