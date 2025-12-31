/**
 * プロジェクト操作フック
 */

'use client';

import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  projectsAtom,
  selectedProjectIdAtom,
  selectedProjectAtom,
  addProjectAtom,
  updateProjectAtom,
  deleteProjectAtom,
} from '@/stores/projectAtoms';
import { validateProjectName } from '@/lib/validators';
import type { CreateProjectInput, Project, ValidationResult } from '@/types';

interface UseProjectsReturn {
  /** プロジェクト一覧 */
  projects: Project[];
  /** 選択中プロジェクト */
  selectedProject: Project | null;
  /** 選択中プロジェクトID */
  selectedProjectId: string | null;
  /** プロジェクトを選択 */
  selectProject: (id: string | null) => void;
  /** プロジェクトを作成 */
  createProject: (input: CreateProjectInput) => { success: true; project: Project } | { success: false; error: string };
  /** プロジェクト名を更新 */
  updateProjectName: (projectId: string, name: string) => ValidationResult;
  /** プロジェクトを削除 */
  removeProject: (projectId: string) => void;
}

export function useProjects(): UseProjectsReturn {
  const projects = useAtomValue(projectsAtom);
  const selectedProject = useAtomValue(selectedProjectAtom);
  const [selectedProjectId, setSelectedProjectId] = useAtom(selectedProjectIdAtom);
  const addProject = useSetAtom(addProjectAtom);
  const updateProject = useSetAtom(updateProjectAtom);
  const deleteProject = useSetAtom(deleteProjectAtom);

  const selectProject = (id: string | null) => {
    setSelectedProjectId(id);
  };

  const createProject = (input: CreateProjectInput) => {
    const validation = validateProjectName(input.name);
    if (!validation.valid) {
      return { success: false as const, error: validation.error! };
    }

    const project = addProject(input);
    return { success: true as const, project: project! };
  };

  const updateProjectName = (projectId: string, name: string): ValidationResult => {
    const validation = validateProjectName(name);
    if (!validation.valid) {
      return validation;
    }

    updateProject({ projectId, name });
    return { valid: true };
  };

  const removeProject = (projectId: string) => {
    deleteProject(projectId);
  };

  return {
    projects,
    selectedProject,
    selectedProjectId,
    selectProject,
    createProject,
    updateProjectName,
    removeProject,
  };
}
