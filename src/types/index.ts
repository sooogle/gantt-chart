/**
 * ガントチャートアプリ - 型定義
 */

// ============================================================
// エンティティ型
// ============================================================

/**
 * プロジェクト
 */
export interface Project {
  /** 一意識別子（UUID v4） */
  id: string;
  /** プロジェクト名（1-100文字） */
  name: string;
  /** 作成日時（ISO 8601形式） */
  createdAt: string;
  /** 更新日時（ISO 8601形式） */
  updatedAt: string;
  /** 所属タスク一覧 */
  tasks: Task[];
}

/**
 * タスク
 */
export interface Task {
  /** 一意識別子（UUID v4） */
  id: string;
  /** 所属プロジェクトID */
  projectId: string;
  /** タスク名（1-200文字） */
  name: string;
  /** 開始日（YYYY-MM-DD形式） */
  startDate: string;
  /** 終了日（YYYY-MM-DD形式） */
  endDate: string;
  /** 進捗率（0-100の整数） */
  progress: number;
  /** 表示順序（0以上の整数） */
  order: number;
  /** 作成日時（ISO 8601形式） */
  createdAt: string;
  /** 更新日時（ISO 8601形式） */
  updatedAt: string;
  /** 依存関係（先行タスクのID配列） */
  dependencies: string[];
}

// ============================================================
// 入力型
// ============================================================

export interface CreateProjectInput {
  name: string;
}

export interface UpdateProjectInput {
  name?: string;
}

export interface CreateTaskInput {
  name: string;
  startDate: string;
  endDate: string;
  progress?: number;
  dependencies?: string[];
}

export interface UpdateTaskInput {
  name?: string;
  startDate?: string;
  endDate?: string;
  progress?: number;
  dependencies?: string[];
}

// ============================================================
// UI状態型
// ============================================================

export type TimelineUnit = 'day' | 'week' | 'month';

export interface TimelineSettings {
  unit: TimelineUnit;
  startDate: string;
  endDate: string;
  pixelsPerUnit: number;
}

// ============================================================
// バリデーション型
// ============================================================

export type ValidationResult =
  | { valid: true }
  | { valid: false; error: string };

// ============================================================
// ストレージ型
// ============================================================

export interface StorageSchema {
  version: 1;
  projects: Project[];
  lastModified: string;
}

// ============================================================
// 派生型
// ============================================================

export interface TaskDerivedInfo {
  duration: number;
  isDelayed: boolean;
  isCompleted: boolean;
  x: number;
  width: number;
}

export interface DependencyArrowInfo {
  fromTaskId: string;
  toTaskId: string;
  startPoint: { x: number; y: number };
  endPoint: { x: number; y: number };
}
