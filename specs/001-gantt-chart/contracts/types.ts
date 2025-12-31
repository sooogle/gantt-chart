/**
 * ガントチャートアプリ - 型定義契約
 *
 * このファイルはアプリケーション全体で使用される型定義を提供します。
 * 実装時にこのファイルを src/types/index.ts にコピーして使用してください。
 */

// ============================================================
// エンティティ型
// ============================================================

/**
 * プロジェクト
 * 複数のタスクをまとめる管理単位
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
 * プロジェクト内の作業単位、ガントチャート上のバーとして表示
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
// 入力型（フォーム用）
// ============================================================

/**
 * プロジェクト作成入力
 */
export interface CreateProjectInput {
  name: string;
}

/**
 * プロジェクト更新入力
 */
export interface UpdateProjectInput {
  name?: string;
}

/**
 * タスク作成入力
 */
export interface CreateTaskInput {
  name: string;
  startDate: string;
  endDate: string;
  progress?: number;
  dependencies?: string[];
}

/**
 * タスク更新入力
 */
export interface UpdateTaskInput {
  name?: string;
  startDate?: string;
  endDate?: string;
  progress?: number;
  dependencies?: string[];
}

/**
 * タスクドラッグ結果
 */
export interface TaskDragResult {
  taskId: string;
  newStartDate: string;
  newEndDate: string;
}

/**
 * タスクリサイズ結果
 */
export interface TaskResizeResult {
  taskId: string;
  edge: 'start' | 'end';
  newDate: string;
}

// ============================================================
// UI状態型
// ============================================================

/**
 * タイムライン表示単位
 */
export type TimelineUnit = 'day' | 'week' | 'month';

/**
 * タイムライン設定
 */
export interface TimelineSettings {
  unit: TimelineUnit;
  startDate: string;
  endDate: string;
  pixelsPerUnit: number;
}

/**
 * ガントチャート表示範囲
 */
export interface GanttViewport {
  startDate: string;
  endDate: string;
  scrollLeft: number;
  scrollTop: number;
}

// ============================================================
// バリデーション型
// ============================================================

/**
 * バリデーション結果
 */
export type ValidationResult =
  | { valid: true }
  | { valid: false; error: string };

/**
 * フォームエラー
 */
export interface FormErrors {
  [field: string]: string | undefined;
}

// ============================================================
// ストレージ型
// ============================================================

/**
 * ストレージスキーマ
 */
export interface StorageSchema {
  /** スキーマバージョン */
  version: 1;

  /** プロジェクト一覧 */
  projects: Project[];

  /** 最終更新日時 */
  lastModified: string;
}

// ============================================================
// 派生型（計算値）
// ============================================================

/**
 * タスク派生情報
 */
export interface TaskDerivedInfo {
  /** 期間（日数） */
  duration: number;

  /** 遅延状態 */
  isDelayed: boolean;

  /** 完了状態 */
  isCompleted: boolean;

  /** X座標（ピクセル） */
  x: number;

  /** 幅（ピクセル） */
  width: number;
}

/**
 * 依存関係矢印情報
 */
export interface DependencyArrowInfo {
  /** 開始タスクID */
  fromTaskId: string;

  /** 終了タスクID */
  toTaskId: string;

  /** 開始座標 */
  startPoint: { x: number; y: number };

  /** 終了座標 */
  endPoint: { x: number; y: number };
}

// ============================================================
// イベント型
// ============================================================

/**
 * タスク選択イベント
 */
export interface TaskSelectEvent {
  taskId: string;
  isMultiSelect: boolean;
}

/**
 * タスクドラッグイベント
 */
export interface TaskDragEvent {
  taskId: string;
  deltaX: number;
  deltaY: number;
}

/**
 * タスクリサイズイベント
 */
export interface TaskResizeEvent {
  taskId: string;
  edge: 'start' | 'end';
  deltaX: number;
}
