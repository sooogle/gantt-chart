/**
 * プロジェクト関連のJotai atoms
 */

import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import type { Project, Task, CreateProjectInput, CreateTaskInput, UpdateTaskInput } from '@/types';
import { v4 as uuidv4 } from 'uuid';

// ============================================================
// 基本 Atoms
// ============================================================

/**
 * プロジェクト一覧（localStorage永続化）
 */
export const projectsAtom = atomWithStorage<Project[]>('gantt-projects', []);

/**
 * 選択中プロジェクトID
 */
export const selectedProjectIdAtom = atom<string | null>(null);

// ============================================================
// 派生 Atoms
// ============================================================

/**
 * 選択中プロジェクト
 */
export const selectedProjectAtom = atom((get) => {
  const projects = get(projectsAtom);
  const id = get(selectedProjectIdAtom);
  if (!id) return null;
  return projects.find((p) => p.id === id) ?? null;
});

/**
 * 選択中プロジェクトのタスク一覧
 */
export const tasksAtom = atom((get) => {
  const project = get(selectedProjectAtom);
  return project?.tasks ?? [];
});

// ============================================================
// アクション Atoms
// ============================================================

/**
 * プロジェクト追加
 */
export const addProjectAtom = atom(null, (get, set, input: CreateProjectInput) => {
  const projects = get(projectsAtom);
  const now = new Date().toISOString();

  const newProject: Project = {
    id: uuidv4(),
    name: input.name.trim(),
    createdAt: now,
    updatedAt: now,
    tasks: [],
  };

  set(projectsAtom, [...projects, newProject]);
  return newProject;
});

/**
 * プロジェクト更新
 */
export const updateProjectAtom = atom(
  null,
  (get, set, { projectId, name }: { projectId: string; name: string }) => {
    const projects = get(projectsAtom);
    const now = new Date().toISOString();

    set(
      projectsAtom,
      projects.map((p) =>
        p.id === projectId
          ? { ...p, name: name.trim(), updatedAt: now }
          : p
      )
    );
  }
);

/**
 * プロジェクト削除
 */
export const deleteProjectAtom = atom(null, (get, set, projectId: string) => {
  const projects = get(projectsAtom);
  set(
    projectsAtom,
    projects.filter((p) => p.id !== projectId)
  );

  // 選択中の場合は選択解除
  if (get(selectedProjectIdAtom) === projectId) {
    set(selectedProjectIdAtom, null);
  }
});

/**
 * タスク追加
 */
export const addTaskAtom = atom(null, (get, set, input: CreateTaskInput) => {
  const projectId = get(selectedProjectIdAtom);
  if (!projectId) return null;

  const projects = get(projectsAtom);
  const projectIndex = projects.findIndex((p) => p.id === projectId);
  if (projectIndex === -1) return null;

  const project = projects[projectIndex];
  if (!project) return null;

  const now = new Date().toISOString();
  const newTask: Task = {
    id: uuidv4(),
    projectId,
    name: input.name.trim(),
    startDate: input.startDate,
    endDate: input.endDate,
    progress: input.progress ?? 0,
    order: project.tasks.length,
    createdAt: now,
    updatedAt: now,
    dependencies: input.dependencies ?? [],
  };

  const updatedProjects = [...projects];
  updatedProjects[projectIndex] = {
    ...project,
    tasks: [...project.tasks, newTask],
    updatedAt: now,
  };

  set(projectsAtom, updatedProjects);
  return newTask;
});

/**
 * タスク更新
 */
export const updateTaskAtom = atom(
  null,
  (get, set, { taskId, updates }: { taskId: string; updates: UpdateTaskInput }) => {
    const projectId = get(selectedProjectIdAtom);
    if (!projectId) return;

    const projects = get(projectsAtom);
    const projectIndex = projects.findIndex((p) => p.id === projectId);
    if (projectIndex === -1) return;

    const project = projects[projectIndex];
    if (!project) return;

    const taskIndex = project.tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return;

    const now = new Date().toISOString();
    const updatedTasks = [...project.tasks];
    const currentTask = updatedTasks[taskIndex];
    if (!currentTask) return;

    updatedTasks[taskIndex] = {
      ...currentTask,
      ...updates,
      name: updates.name?.trim() ?? currentTask.name,
      updatedAt: now,
    };

    const updatedProjects = [...projects];
    updatedProjects[projectIndex] = {
      ...project,
      tasks: updatedTasks,
      updatedAt: now,
    };

    set(projectsAtom, updatedProjects);
  }
);

/**
 * タスク削除
 */
export const deleteTaskAtom = atom(null, (get, set, taskId: string) => {
  const projectId = get(selectedProjectIdAtom);
  if (!projectId) return;

  const projects = get(projectsAtom);
  const projectIndex = projects.findIndex((p) => p.id === projectId);
  if (projectIndex === -1) return;

  const project = projects[projectIndex];
  if (!project) return;

  const now = new Date().toISOString();
  const updatedTasks = project.tasks
    .filter((t) => t.id !== taskId)
    .map((t) => ({
      ...t,
      dependencies: t.dependencies.filter((d) => d !== taskId),
    }));

  const updatedProjects = [...projects];
  updatedProjects[projectIndex] = {
    ...project,
    tasks: updatedTasks,
    updatedAt: now,
  };

  set(projectsAtom, updatedProjects);
});
