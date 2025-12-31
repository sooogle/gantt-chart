/**
 * ガントチャートアプリ - Jotai Atoms 契約
 *
 * このファイルはJotai atomsの構造を定義します。
 * 実装時にこのファイルを参考に src/stores/ 配下に実装してください。
 */

import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import type { Project, Task, TimelineUnit, StorageSchema } from './types';

// ============================================================
// ストレージ関連
// ============================================================

/**
 * ストレージキー
 */
export const STORAGE_KEY = 'gantt-chart-data';

/**
 * 初期ストレージ状態
 */
export const INITIAL_STORAGE: StorageSchema = {
  version: 1,
  projects: [],
  lastModified: new Date().toISOString(),
};

// ============================================================
// プロジェクト Atoms
// ============================================================

/**
 * プロジェクト一覧（永続化）
 * - localStorage に自動保存
 * - アプリ起動時に自動復元
 */
// export const projectsAtom = atomWithStorage<Project[]>('projects', []);

/**
 * 選択中プロジェクトID
 * - null の場合は未選択
 */
// export const selectedProjectIdAtom = atom<string | null>(null);

/**
 * 選択中プロジェクト（派生）
 * - selectedProjectIdAtom から自動計算
 */
// export const selectedProjectAtom = atom((get) => {
//   const projects = get(projectsAtom);
//   const id = get(selectedProjectIdAtom);
//   return projects.find((p) => p.id === id) ?? null;
// });

// ============================================================
// タスク Atoms
// ============================================================

/**
 * 選択中プロジェクトのタスク一覧（派生）
 */
// export const tasksAtom = atom((get) => {
//   const project = get(selectedProjectAtom);
//   return project?.tasks ?? [];
// });

/**
 * 選択中タスクID
 */
// export const selectedTaskIdAtom = atom<string | null>(null);

/**
 * 選択中タスク（派生）
 */
// export const selectedTaskAtom = atom((get) => {
//   const tasks = get(tasksAtom);
//   const id = get(selectedTaskIdAtom);
//   return tasks.find((t) => t.id === id) ?? null;
// });

/**
 * 遅延タスク一覧（派生）
 * - 終了日を過ぎているが進捗率100%未満
 */
// export const delayedTasksAtom = atom((get) => {
//   const tasks = get(tasksAtom);
//   const today = get(todayAtom);
//   return tasks.filter((t) => t.endDate < today && t.progress < 100);
// });

// ============================================================
// UI状態 Atoms
// ============================================================

/**
 * タイムライン表示単位
 */
// export const timelineUnitAtom = atom<TimelineUnit>('day');

/**
 * 今日の日付（YYYY-MM-DD形式）
 * - 遅延判定に使用
 */
// export const todayAtom = atom<string>(
//   new Date().toISOString().split('T')[0]
// );

/**
 * ドラッグ中タスクID
 * - null の場合はドラッグなし
 */
// export const draggingTaskIdAtom = atom<string | null>(null);

/**
 * リサイズ中タスク情報
 */
// export const resizingTaskAtom = atom<{
//   taskId: string;
//   edge: 'start' | 'end';
// } | null>(null);

/**
 * 確認ダイアログ状態
 */
// export const confirmDialogAtom = atom<{
//   isOpen: boolean;
//   title: string;
//   message: string;
//   onConfirm: () => void;
// }>({
//   isOpen: false,
//   title: '',
//   message: '',
//   onConfirm: () => {},
// });

// ============================================================
// アクション Atoms（書き込み用）
// ============================================================

/**
 * プロジェクト追加アクション
 *
 * 使用例:
 * const addProject = useSetAtom(addProjectAtom);
 * addProject({ name: '新規プロジェクト' });
 */
// export const addProjectAtom = atom(
//   null,
//   (get, set, input: CreateProjectInput) => {
//     const projects = get(projectsAtom);
//     const newProject: Project = {
//       id: crypto.randomUUID(),
//       name: input.name,
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString(),
//       tasks: [],
//     };
//     set(projectsAtom, [...projects, newProject]);
//     return newProject;
//   }
// );

/**
 * プロジェクト削除アクション
 */
// export const deleteProjectAtom = atom(
//   null,
//   (get, set, projectId: string) => {
//     const projects = get(projectsAtom);
//     set(projectsAtom, projects.filter((p) => p.id !== projectId));
//     // 選択中の場合は選択解除
//     if (get(selectedProjectIdAtom) === projectId) {
//       set(selectedProjectIdAtom, null);
//     }
//   }
// );

/**
 * タスク追加アクション
 */
// export const addTaskAtom = atom(
//   null,
//   (get, set, input: CreateTaskInput) => {
//     const projectId = get(selectedProjectIdAtom);
//     if (!projectId) return null;
//
//     const projects = get(projectsAtom);
//     const projectIndex = projects.findIndex((p) => p.id === projectId);
//     if (projectIndex === -1) return null;
//
//     const project = projects[projectIndex];
//     const newTask: Task = {
//       id: crypto.randomUUID(),
//       projectId,
//       name: input.name,
//       startDate: input.startDate,
//       endDate: input.endDate,
//       progress: input.progress ?? 0,
//       order: project.tasks.length,
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString(),
//       dependencies: input.dependencies ?? [],
//     };
//
//     const updatedProjects = [...projects];
//     updatedProjects[projectIndex] = {
//       ...project,
//       tasks: [...project.tasks, newTask],
//       updatedAt: new Date().toISOString(),
//     };
//     set(projectsAtom, updatedProjects);
//     return newTask;
//   }
// );

/**
 * タスク更新アクション
 */
// export const updateTaskAtom = atom(
//   null,
//   (get, set, { taskId, updates }: { taskId: string; updates: UpdateTaskInput }) => {
//     const projectId = get(selectedProjectIdAtom);
//     if (!projectId) return;
//
//     const projects = get(projectsAtom);
//     const projectIndex = projects.findIndex((p) => p.id === projectId);
//     if (projectIndex === -1) return;
//
//     const project = projects[projectIndex];
//     const taskIndex = project.tasks.findIndex((t) => t.id === taskId);
//     if (taskIndex === -1) return;
//
//     const updatedTasks = [...project.tasks];
//     updatedTasks[taskIndex] = {
//       ...updatedTasks[taskIndex],
//       ...updates,
//       updatedAt: new Date().toISOString(),
//     };
//
//     const updatedProjects = [...projects];
//     updatedProjects[projectIndex] = {
//       ...project,
//       tasks: updatedTasks,
//       updatedAt: new Date().toISOString(),
//     };
//     set(projectsAtom, updatedProjects);
//   }
// );

/**
 * タスク削除アクション
 */
// export const deleteTaskAtom = atom(
//   null,
//   (get, set, taskId: string) => {
//     const projectId = get(selectedProjectIdAtom);
//     if (!projectId) return;
//
//     const projects = get(projectsAtom);
//     const projectIndex = projects.findIndex((p) => p.id === projectId);
//     if (projectIndex === -1) return;
//
//     const project = projects[projectIndex];
//     const updatedTasks = project.tasks
//       .filter((t) => t.id !== taskId)
//       // 依存関係からも削除
//       .map((t) => ({
//         ...t,
//         dependencies: t.dependencies.filter((d) => d !== taskId),
//       }));
//
//     const updatedProjects = [...projects];
//     updatedProjects[projectIndex] = {
//       ...project,
//       tasks: updatedTasks,
//       updatedAt: new Date().toISOString(),
//     };
//     set(projectsAtom, updatedProjects);
//
//     // 選択中の場合は選択解除
//     if (get(selectedTaskIdAtom) === taskId) {
//       set(selectedTaskIdAtom, null);
//     }
//   }
// );
