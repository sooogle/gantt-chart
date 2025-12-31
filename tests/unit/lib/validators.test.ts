/**
 * バリデーション関数のユニットテスト
 */

import { describe, it, expect } from 'vitest';
import {
  validateProjectName,
  validateTaskName,
  validateTaskDates,
  validateProgress,
  hasCyclicDependency,
  validateDependencies,
} from '@/lib/validators';
import type { Task } from '@/types';

describe('validateProjectName', () => {
  it('有効な名前はvalidを返す', () => {
    const result = validateProjectName('テストプロジェクト');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('空文字はエラーを返す', () => {
    const result = validateProjectName('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('プロジェクト名を入力してください');
  });

  it('空白のみはエラーを返す', () => {
    const result = validateProjectName('   ');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('プロジェクト名を入力してください');
  });

  it('100文字を超えるとエラーを返す', () => {
    const longName = 'あ'.repeat(101);
    const result = validateProjectName(longName);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('プロジェクト名は100文字以内で入力してください');
  });

  it('100文字ちょうどは有効', () => {
    const name = 'あ'.repeat(100);
    const result = validateProjectName(name);
    expect(result.valid).toBe(true);
  });
});

describe('validateTaskName', () => {
  it('有効な名前はvalidを返す', () => {
    const result = validateTaskName('テストタスク');
    expect(result.valid).toBe(true);
  });

  it('空文字はエラーを返す', () => {
    const result = validateTaskName('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('タスク名を入力してください');
  });

  it('200文字を超えるとエラーを返す', () => {
    const longName = 'あ'.repeat(201);
    const result = validateTaskName(longName);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('タスク名は200文字以内で入力してください');
  });

  it('200文字ちょうどは有効', () => {
    const name = 'あ'.repeat(200);
    const result = validateTaskName(name);
    expect(result.valid).toBe(true);
  });
});

describe('validateTaskDates', () => {
  it('有効な日付範囲はvalidを返す', () => {
    const result = validateTaskDates('2025-01-01', '2025-01-31');
    expect(result.valid).toBe(true);
  });

  it('同日の開始・終了も有効', () => {
    const result = validateTaskDates('2025-01-15', '2025-01-15');
    expect(result.valid).toBe(true);
  });

  it('開始日が空だとエラーを返す', () => {
    const result = validateTaskDates('', '2025-01-31');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('開始日を入力してください');
  });

  it('終了日が空だとエラーを返す', () => {
    const result = validateTaskDates('2025-01-01', '');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('終了日を入力してください');
  });

  it('不正な開始日形式はエラーを返す', () => {
    const result = validateTaskDates('2025/01/01', '2025-01-31');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('開始日の形式が正しくありません');
  });

  it('不正な終了日形式はエラーを返す', () => {
    const result = validateTaskDates('2025-01-01', 'invalid');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('終了日の形式が正しくありません');
  });

  it('開始日が終了日より後だとエラーを返す', () => {
    const result = validateTaskDates('2025-02-01', '2025-01-15');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('開始日は終了日以前に設定してください');
  });
});

describe('validateProgress', () => {
  it('0〜100の整数はvalidを返す', () => {
    expect(validateProgress(0).valid).toBe(true);
    expect(validateProgress(50).valid).toBe(true);
    expect(validateProgress(100).valid).toBe(true);
  });

  it('負の値はエラーを返す', () => {
    const result = validateProgress(-1);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('進捗率は0〜100の範囲で入力してください');
  });

  it('100を超えるとエラーを返す', () => {
    const result = validateProgress(101);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('進捗率は0〜100の範囲で入力してください');
  });

  it('小数はエラーを返す', () => {
    const result = validateProgress(50.5);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('進捗率は整数で入力してください');
  });

  it('NaNはエラーを返す', () => {
    const result = validateProgress(NaN);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('進捗率は数値で入力してください');
  });
});

describe('hasCyclicDependency', () => {
  const createTask = (id: string, dependencies: string[]): Task => ({
    id,
    projectId: 'project-1',
    name: `Task ${id}`,
    startDate: '2025-01-01',
    endDate: '2025-01-15',
    progress: 0,
    order: 0,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    dependencies,
  });

  it('自己参照は循環とみなす', () => {
    const tasks = [createTask('A', [])];
    const result = hasCyclicDependency('A', ['A'], tasks);
    expect(result).toBe(true);
  });

  it('直接循環を検出する', () => {
    // A -> B, B -> A は循環
    const tasks = [createTask('A', []), createTask('B', ['A'])];
    // BにAへの依存を追加しようとしている状態をシミュレート
    // 実際には、AにBへの依存を追加しようとする
    const result = hasCyclicDependency('A', ['B'], tasks);
    expect(result).toBe(true);
  });

  it('間接循環を検出する', () => {
    // A -> B -> C, CにAへの依存を追加しようとする
    const tasks = [
      createTask('A', []),
      createTask('B', ['A']),
      createTask('C', ['B']),
    ];
    const result = hasCyclicDependency('A', ['C'], tasks);
    expect(result).toBe(true);
  });

  it('循環がない場合はfalseを返す', () => {
    const tasks = [
      createTask('A', []),
      createTask('B', ['A']),
      createTask('C', ['B']),
    ];
    // DにCへの依存を追加（循環なし）
    const result = hasCyclicDependency('D', ['C'], tasks);
    expect(result).toBe(false);
  });

  it('空の依存関係は循環なし', () => {
    const tasks = [createTask('A', []), createTask('B', ['A'])];
    const result = hasCyclicDependency('C', [], tasks);
    expect(result).toBe(false);
  });
});

describe('validateDependencies', () => {
  const createTask = (id: string, dependencies: string[]): Task => ({
    id,
    projectId: 'project-1',
    name: `Task ${id}`,
    startDate: '2025-01-01',
    endDate: '2025-01-15',
    progress: 0,
    order: 0,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    dependencies,
  });

  it('有効な依存関係はvalidを返す', () => {
    const tasks = [createTask('A', []), createTask('B', [])];
    const result = validateDependencies('B', ['A'], tasks);
    expect(result.valid).toBe(true);
  });

  it('存在しないタスクへの依存はエラー', () => {
    const tasks = [createTask('A', [])];
    const result = validateDependencies('A', ['nonexistent'], tasks);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('存在しないタスクへの依存関係が含まれています');
  });

  it('循環依存はエラー', () => {
    const tasks = [createTask('A', []), createTask('B', ['A'])];
    const result = validateDependencies('A', ['B'], tasks);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('循環依存が検出されました。依存関係を見直してください');
  });

  it('空の依存関係はvalid', () => {
    const tasks = [createTask('A', [])];
    const result = validateDependencies('A', [], tasks);
    expect(result.valid).toBe(true);
  });
});
