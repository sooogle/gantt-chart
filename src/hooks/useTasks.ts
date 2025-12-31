/**
 * タスク操作フック
 */

'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import {
  tasksAtom,
  addTaskAtom,
  updateTaskAtom,
  deleteTaskAtom,
} from '@/stores/projectAtoms';
import {
  validateTaskName,
  validateTaskDates,
  validateProgress,
  validateDependencies,
} from '@/lib/validators';
import type { Task, CreateTaskInput, UpdateTaskInput, ValidationResult } from '@/types';

interface UseTasksReturn {
  /** タスク一覧 */
  tasks: Task[];
  /** タスクを追加 */
  addTask: (input: CreateTaskInput) => { success: true; task: Task } | { success: false; error: string };
  /** タスクを更新 */
  updateTask: (taskId: string, updates: UpdateTaskInput) => ValidationResult;
  /** タスクを削除 */
  removeTask: (taskId: string) => void;
  /** タスクをIDで検索 */
  findTask: (taskId: string) => Task | undefined;
}

export function useTasks(): UseTasksReturn {
  const tasks = useAtomValue(tasksAtom);
  const addTaskAtomSetter = useSetAtom(addTaskAtom);
  const updateTaskAtomSetter = useSetAtom(updateTaskAtom);
  const deleteTaskAtomSetter = useSetAtom(deleteTaskAtom);

  const addTask = (input: CreateTaskInput) => {
    // バリデーション
    const nameValidation = validateTaskName(input.name);
    if (!nameValidation.valid) {
      return { success: false as const, error: nameValidation.error! };
    }

    const dateValidation = validateTaskDates(input.startDate, input.endDate);
    if (!dateValidation.valid) {
      return { success: false as const, error: dateValidation.error! };
    }

    if (input.progress !== undefined) {
      const progressValidation = validateProgress(input.progress);
      if (!progressValidation.valid) {
        return { success: false as const, error: progressValidation.error! };
      }
    }

    if (input.dependencies && input.dependencies.length > 0) {
      // 新規タスクの場合は仮IDを使用してバリデーション
      const depsValidation = validateDependencies('new-task', input.dependencies, tasks);
      if (!depsValidation.valid) {
        return { success: false as const, error: depsValidation.error! };
      }
    }

    const task = addTaskAtomSetter(input);
    if (!task) {
      return { success: false as const, error: 'プロジェクトが選択されていません' };
    }

    return { success: true as const, task };
  };

  const updateTask = (taskId: string, updates: UpdateTaskInput): ValidationResult => {
    // 名前のバリデーション
    if (updates.name !== undefined) {
      const nameValidation = validateTaskName(updates.name);
      if (!nameValidation.valid) {
        return nameValidation;
      }
    }

    // 日付のバリデーション
    if (updates.startDate !== undefined || updates.endDate !== undefined) {
      const currentTask = tasks.find((t) => t.id === taskId);
      if (!currentTask) {
        return { valid: false, error: 'タスクが見つかりません' };
      }

      const startDate = updates.startDate ?? currentTask.startDate;
      const endDate = updates.endDate ?? currentTask.endDate;
      const dateValidation = validateTaskDates(startDate, endDate);
      if (!dateValidation.valid) {
        return dateValidation;
      }
    }

    // 進捗率のバリデーション
    if (updates.progress !== undefined) {
      const progressValidation = validateProgress(updates.progress);
      if (!progressValidation.valid) {
        return progressValidation;
      }
    }

    // 依存関係のバリデーション
    if (updates.dependencies !== undefined) {
      const depsValidation = validateDependencies(taskId, updates.dependencies, tasks);
      if (!depsValidation.valid) {
        return depsValidation;
      }
    }

    updateTaskAtomSetter({ taskId, updates });
    return { valid: true };
  };

  const removeTask = (taskId: string) => {
    deleteTaskAtomSetter(taskId);
  };

  const findTask = (taskId: string): Task | undefined => {
    return tasks.find((t) => t.id === taskId);
  };

  return {
    tasks,
    addTask,
    updateTask,
    removeTask,
    findTask,
  };
}
