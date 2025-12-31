/**
 * localStorage ラッパー（マイグレーション対応）
 */

import type { StorageSchema, Project } from '@/types';

const STORAGE_KEY = 'gantt-chart-data';
const CURRENT_VERSION = 1;

const INITIAL_STATE: StorageSchema = {
  version: 1,
  projects: [],
  lastModified: new Date().toISOString(),
};

/**
 * ストレージからデータを読み込む
 */
export function loadStorage(): StorageSchema {
  if (typeof window === 'undefined') {
    return INITIAL_STATE;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_STATE;
    }

    const data = JSON.parse(raw) as unknown;
    return migrateStorage(data);
  } catch {
    console.error('Failed to load storage, returning initial state');
    return INITIAL_STATE;
  }
}

/**
 * ストレージにデータを保存する
 */
export function saveStorage(data: StorageSchema): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const toSave: StorageSchema = {
      ...data,
      lastModified: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (error) {
    console.error('Failed to save storage:', error);
  }
}

/**
 * プロジェクト一覧を保存する
 */
export function saveProjects(projects: Project[]): void {
  const current = loadStorage();
  saveStorage({
    ...current,
    projects,
  });
}

/**
 * ストレージをクリアする
 */
export function clearStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * マイグレーション処理
 */
function migrateStorage(data: unknown): StorageSchema {
  if (!data || typeof data !== 'object') {
    return INITIAL_STATE;
  }

  const stored = data as Partial<StorageSchema>;

  // バージョンチェック
  if (stored.version === undefined || stored.version > CURRENT_VERSION) {
    console.warn('Unknown storage version, resetting to initial state');
    return INITIAL_STATE;
  }

  // 現在のバージョン
  if (stored.version === 1) {
    return {
      version: 1,
      projects: stored.projects ?? [],
      lastModified: stored.lastModified ?? new Date().toISOString(),
    };
  }

  // 将来のマイグレーション用
  // case 0: migrate from v0 to v1...

  return INITIAL_STATE;
}
