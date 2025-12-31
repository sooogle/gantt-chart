/**
 * projectAtoms CRUD操作のユニットテスト
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { createStore } from 'jotai';
import {
  projectsAtom,
  selectedProjectIdAtom,
  selectedProjectAtom,
  tasksAtom,
  addProjectAtom,
  updateProjectAtom,
  deleteProjectAtom,
  addTaskAtom,
  updateTaskAtom,
  deleteTaskAtom,
} from '@/stores/projectAtoms';

describe('projectAtoms', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    // 初期状態をクリア
    store.set(projectsAtom, []);
    store.set(selectedProjectIdAtom, null);
  });

  describe('addProjectAtom', () => {
    it('新しいプロジェクトを追加できる', () => {
      const result = store.set(addProjectAtom, { name: 'テストプロジェクト' });

      expect(result).toBeDefined();
      expect(result?.name).toBe('テストプロジェクト');
      expect(result?.id).toBeDefined();
      expect(result?.tasks).toEqual([]);

      const projects = store.get(projectsAtom);
      expect(projects).toHaveLength(1);
      expect(projects[0]?.name).toBe('テストプロジェクト');
    });

    it('プロジェクト名の前後の空白をトリムする', () => {
      const result = store.set(addProjectAtom, { name: '  テスト  ' });

      expect(result?.name).toBe('テスト');
    });

    it('複数のプロジェクトを追加できる', () => {
      store.set(addProjectAtom, { name: 'プロジェクト1' });
      store.set(addProjectAtom, { name: 'プロジェクト2' });

      const projects = store.get(projectsAtom);
      expect(projects).toHaveLength(2);
    });
  });

  describe('updateProjectAtom', () => {
    it('プロジェクト名を更新できる', () => {
      const project = store.set(addProjectAtom, { name: '旧名' });
      if (!project) throw new Error('Project not created');

      store.set(updateProjectAtom, { projectId: project.id, name: '新名' });

      const projects = store.get(projectsAtom);
      expect(projects[0]?.name).toBe('新名');
    });

    it('存在しないプロジェクトは更新されない', () => {
      store.set(addProjectAtom, { name: 'テスト' });

      store.set(updateProjectAtom, { projectId: 'nonexistent', name: '新名' });

      const projects = store.get(projectsAtom);
      expect(projects[0]?.name).toBe('テスト');
    });
  });

  describe('deleteProjectAtom', () => {
    it('プロジェクトを削除できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(deleteProjectAtom, project.id);

      const projects = store.get(projectsAtom);
      expect(projects).toHaveLength(0);
    });

    it('選択中のプロジェクトを削除すると選択が解除される', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);
      store.set(deleteProjectAtom, project.id);

      expect(store.get(selectedProjectIdAtom)).toBeNull();
    });
  });

  describe('selectedProjectAtom', () => {
    it('選択中のプロジェクトを取得できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const selected = store.get(selectedProjectAtom);
      expect(selected?.id).toBe(project.id);
    });

    it('未選択の場合はnullを返す', () => {
      store.set(addProjectAtom, { name: 'テスト' });

      const selected = store.get(selectedProjectAtom);
      expect(selected).toBeNull();
    });
  });

  describe('addTaskAtom', () => {
    it('タスクを追加できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task = store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
        progress: 50,
      });

      expect(task).toBeDefined();
      expect(task?.name).toBe('タスク1');
      expect(task?.progress).toBe(50);
      expect(task?.projectId).toBe(project.id);
    });

    it('プロジェクト未選択時はnullを返す', () => {
      const result = store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });

      expect(result).toBeNull();
    });

    it('進捗率を指定しない場合は0になる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task = store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });

      expect(task?.progress).toBe(0);
    });

    it('依存関係を設定できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task1 = store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });

      const task2 = store.set(addTaskAtom, {
        name: 'タスク2',
        startDate: '2025-01-16',
        endDate: '2025-01-31',
        dependencies: [task1!.id],
      });

      expect(task2?.dependencies).toContain(task1!.id);
    });
  });

  describe('updateTaskAtom', () => {
    it('タスクを更新できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task = store.set(addTaskAtom, {
        name: '旧タスク名',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
        progress: 0,
      });
      if (!task) throw new Error('Task not created');

      store.set(updateTaskAtom, {
        taskId: task.id,
        updates: { name: '新タスク名', progress: 75 },
      });

      const tasks = store.get(tasksAtom);
      expect(tasks[0]?.name).toBe('新タスク名');
      expect(tasks[0]?.progress).toBe(75);
    });

    it('日付を更新できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task = store.set(addTaskAtom, {
        name: 'タスク',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });
      if (!task) throw new Error('Task not created');

      store.set(updateTaskAtom, {
        taskId: task.id,
        updates: { startDate: '2025-02-01', endDate: '2025-02-28' },
      });

      const tasks = store.get(tasksAtom);
      expect(tasks[0]?.startDate).toBe('2025-02-01');
      expect(tasks[0]?.endDate).toBe('2025-02-28');
    });
  });

  describe('deleteTaskAtom', () => {
    it('タスクを削除できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task = store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });
      if (!task) throw new Error('Task not created');

      store.set(deleteTaskAtom, task.id);

      const tasks = store.get(tasksAtom);
      expect(tasks).toHaveLength(0);
    });

    it('削除されたタスクへの依存関係が除去される', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      const task1 = store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });

      const task2 = store.set(addTaskAtom, {
        name: 'タスク2',
        startDate: '2025-01-16',
        endDate: '2025-01-31',
        dependencies: [task1!.id],
      });

      store.set(deleteTaskAtom, task1!.id);

      const tasks = store.get(tasksAtom);
      expect(tasks).toHaveLength(1);
      expect(tasks[0]?.id).toBe(task2!.id);
      expect(tasks[0]?.dependencies).toEqual([]);
    });
  });

  describe('tasksAtom', () => {
    it('選択中プロジェクトのタスク一覧を取得できる', () => {
      const project = store.set(addProjectAtom, { name: 'テスト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      store.set(addTaskAtom, {
        name: 'タスク1',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
      });

      store.set(addTaskAtom, {
        name: 'タスク2',
        startDate: '2025-01-16',
        endDate: '2025-01-31',
      });

      const tasks = store.get(tasksAtom);
      expect(tasks).toHaveLength(2);
    });

    it('プロジェクト未選択時は空配列を返す', () => {
      const tasks = store.get(tasksAtom);
      expect(tasks).toEqual([]);
    });
  });
});
