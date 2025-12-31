# Data Model: ガントチャート進捗可視化Webアプリ

**Date**: 2026-01-01
**Branch**: `001-gantt-chart`

## エンティティ定義

### Project（プロジェクト）

プロジェクトは複数のタスクをまとめる管理単位。

```typescript
interface Project {
  /** 一意識別子（UUID v4） */
  id: string;

  /** プロジェクト名（1-100文字、必須） */
  name: string;

  /** 作成日時（ISO 8601形式） */
  createdAt: string;

  /** 更新日時（ISO 8601形式） */
  updatedAt: string;

  /** 所属タスク一覧 */
  tasks: Task[];
}
```

**Validation Rules**:
- `id`: UUID v4形式、システム自動生成
- `name`: 1文字以上100文字以下、空白のみ不可
- `createdAt`: 作成時に自動設定、変更不可
- `updatedAt`: 変更時に自動更新

**Uniqueness**:
- `id`: グローバルに一意

### Task（タスク）

タスクはプロジェクト内の作業単位。ガントチャート上のバーとして表示される。

```typescript
interface Task {
  /** 一意識別子（UUID v4） */
  id: string;

  /** 所属プロジェクトID */
  projectId: string;

  /** タスク名（1-200文字、必須） */
  name: string;

  /** 開始日（YYYY-MM-DD形式、必須） */
  startDate: string;

  /** 終了日（YYYY-MM-DD形式、必須） */
  endDate: string;

  /** 進捗率（0-100の整数、デフォルト: 0） */
  progress: number;

  /** 表示順序（0以上の整数） */
  order: number;

  /** 作成日時（ISO 8601形式） */
  createdAt: string;

  /** 更新日時（ISO 8601形式） */
  updatedAt: string;

  /** 依存関係（このタスクが依存する先行タスクのID配列） */
  dependencies: string[];
}
```

**Validation Rules**:
- `id`: UUID v4形式、システム自動生成
- `projectId`: 有効なProject.idを参照
- `name`: 1文字以上200文字以下、空白のみ不可
- `startDate`: YYYY-MM-DD形式、endDate以前である必要あり
- `endDate`: YYYY-MM-DD形式、startDate以降である必要あり
- `progress`: 0以上100以下の整数
- `order`: 0以上の整数、同一プロジェクト内で一意推奨
- `dependencies`: 同一プロジェクト内の有効なTask.idの配列、循環依存禁止

**Uniqueness**:
- `id`: グローバルに一意

**State Transitions**:
- 進捗率 0% → 作業未着手
- 進捗率 1-99% → 作業中
- 進捗率 100% → 完了

**Derived Properties** (計算値):

```typescript
interface TaskDerived {
  /** 期間（日数） */
  duration: number; // endDate - startDate + 1

  /** 遅延状態 */
  isDelayed: boolean; // today > endDate && progress < 100

  /** 完了状態 */
  isCompleted: boolean; // progress === 100
}
```

## リレーションシップ

```
Project (1) ──────< (N) Task
    │
    └── tasks: Task[] (embedded)

Task (N) ──────< (N) Task
    │
    └── dependencies: string[] (Task.id references)
```

### 依存関係の制約

1. **同一プロジェクト内限定**: 依存関係は同一プロジェクト内のタスク間のみ
2. **循環禁止**: A → B → C → A のような循環依存は禁止
3. **自己参照禁止**: タスクは自身に依存できない
4. **存在チェック**: 参照先タスクは必ず存在する必要あり

## ストレージスキーマ

### localStorage キー

```typescript
const STORAGE_KEY = 'gantt-chart-data';
```

### データ構造

```typescript
interface StorageSchema {
  /** スキーマバージョン（マイグレーション用） */
  version: 1;

  /** プロジェクト一覧（タスクを含む） */
  projects: Project[];

  /** 最終更新日時 */
  lastModified: string;
}
```

### 初期状態

```typescript
const INITIAL_STATE: StorageSchema = {
  version: 1,
  projects: [],
  lastModified: new Date().toISOString(),
};
```

## Jotai Atoms 設計

### 基本Atoms

```typescript
// プロジェクト一覧（永続化）
const projectsAtom = atomWithStorage<Project[]>('projects', []);

// 選択中プロジェクトID
const selectedProjectIdAtom = atom<string | null>(null);

// タイムライン表示単位
type TimelineUnit = 'day' | 'week' | 'month';
const timelineUnitAtom = atom<TimelineUnit>('day');

// 今日の日付（遅延判定用）
const todayAtom = atom<string>(format(new Date(), 'yyyy-MM-dd'));
```

### 派生Atoms

```typescript
// 選択中プロジェクト
const selectedProjectAtom = atom((get) => {
  const projects = get(projectsAtom);
  const id = get(selectedProjectIdAtom);
  return projects.find(p => p.id === id) ?? null;
});

// 選択中プロジェクトのタスク一覧
const tasksAtom = atom((get) => {
  const project = get(selectedProjectAtom);
  return project?.tasks ?? [];
});

// 遅延タスク一覧
const delayedTasksAtom = atom((get) => {
  const tasks = get(tasksAtom);
  const today = get(todayAtom);
  return tasks.filter(t => t.endDate < today && t.progress < 100);
});
```

## バリデーション関数

```typescript
// プロジェクト名バリデーション
function validateProjectName(name: string): ValidationResult {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'プロジェクト名を入力してください' };
  }
  if (name.length > 100) {
    return { valid: false, error: 'プロジェクト名は100文字以内で入力してください' };
  }
  return { valid: true };
}

// タスク日付バリデーション
function validateTaskDates(startDate: string, endDate: string): ValidationResult {
  if (!startDate || !endDate) {
    return { valid: false, error: '開始日と終了日を入力してください' };
  }
  if (startDate > endDate) {
    return { valid: false, error: '開始日は終了日以前に設定してください' };
  }
  return { valid: true };
}

// 進捗率バリデーション
function validateProgress(progress: number): ValidationResult {
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
    return { valid: false, error: '進捗率は0〜100の整数で入力してください' };
  }
  return { valid: true };
}

// 循環依存チェック
function hasCyclicDependency(
  taskId: string,
  newDependencies: string[],
  allTasks: Task[]
): boolean {
  // 深さ優先探索で循環を検出
  const visited = new Set<string>();
  const stack = [...newDependencies];

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === taskId) return true;
    if (visited.has(current)) continue;
    visited.add(current);

    const task = allTasks.find(t => t.id === current);
    if (task) {
      stack.push(...task.dependencies);
    }
  }

  return false;
}
```

## マイグレーション

```typescript
function migrateStorage(data: unknown): StorageSchema {
  // バージョン1（初期バージョン）
  if (!data || typeof data !== 'object') {
    return INITIAL_STATE;
  }

  const stored = data as Partial<StorageSchema>;

  // バージョンに応じたマイグレーション
  switch (stored.version) {
    case 1:
      // 現行バージョン、そのまま返す
      return stored as StorageSchema;
    default:
      // 不明なバージョン、初期化
      return INITIAL_STATE;
  }
}
```
