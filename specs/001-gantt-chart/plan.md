# Implementation Plan: ガントチャート進捗可視化Webアプリ

**Branch**: `001-gantt-chart` | **Date**: 2026-01-01 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-gantt-chart/spec.md`

## Summary

ガントチャート形式でプロジェクトの進捗を可視化するWebアプリケーション。Next.js App Router、shadcn/ui、Jotaiを使用し、ローカルストレージでデータを永続化する。タスクのドラッグ操作による期間変更、依存関係の矢印表示、日/週/月単位でのタイムライン切り替えをサポート。

## Technical Context

**Language/Version**: TypeScript 5.x with strict mode
**Framework**: Next.js 14+ (App Router)
**UI Library**: shadcn/ui + Tailwind CSS
**State Management**: Jotai (atomic state management)
**Storage**: localStorage (ブラウザ永続化、オフライン対応)
**Testing**: Vitest + React Testing Library + Playwright
**Target Platform**: モダンブラウザ（Chrome, Firefox, Safari, Edge最新版）
**Project Type**: Web application (frontend only)
**Locale**: 日本語（ja-JP）

**Performance Goals**:
- FCP < 1.5s (3Gネットワーク)
- TTI < 3s
- 100タスク表示時 60fps
- ドラッグ操作レスポンス < 100ms

**Constraints**:
- メインバンドル < 250KB gzipped
- オフライン動作必須
- 1プロジェクトあたり100タスク以上対応

**Scale/Scope**:
- 単一ユーザー利用
- 複数プロジェクト管理
- プロジェクトあたり100+タスク

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Code Quality Standards ✅

| 要件 | 対応 |
|------|------|
| TypeScript strict mode | ✅ 有効化予定 |
| ESLint + Prettier | ✅ Next.js標準 + 追加設定 |
| 命名規則 | ✅ 自己文書化する命名を採用 |
| 単一責任 | ✅ コンポーネント分割設計 |
| JSDoc | ✅ 公開API/複雑ロジックに適用 |

### II. Testing Standards ✅

| 要件 | 対応 |
|------|------|
| Unit Tests ≥80% | ✅ Vitest使用 |
| Integration Tests | ✅ Playwright使用 |
| Test-First | ✅ TDD採用 |
| Test Isolation | ✅ モック使用 |

### III. User Experience Consistency ✅

| 要件 | 対応 |
|------|------|
| Visual Consistency | ✅ shadcn/ui デザインシステム |
| Interaction Patterns | ✅ 統一されたドラッグ操作 |
| Feedback | ✅ ローディング・成功・エラー表示 |
| Accessibility | ✅ WCAG 2.1 AA準拠 |
| Responsive | ✅ 320px - 2560px対応 |
| Error Handling | ✅ 日本語エラーメッセージ |

### IV. Performance Requirements ✅

| 要件 | 対応 |
|------|------|
| FCP < 1.5s | ✅ Next.js SSG + コード分割 |
| TTI < 3s | ✅ 遅延読み込み |
| UI応答 < 100ms | ✅ Jotai atomic更新 |
| メモリリークなし | ✅ useEffect cleanup |
| Bundle < 250KB | ✅ tree shaking + 動的import |
| 100タスク 60fps | ✅ 仮想スクロール検討 |

## Project Structure

### Documentation (this feature)

```text
specs/001-gantt-chart/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (内部状態契約)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # ルートレイアウト
│   ├── page.tsx            # ホーム（プロジェクト一覧）
│   └── projects/
│       └── [id]/
│           └── page.tsx    # ガントチャートビュー
├── components/
│   ├── ui/                 # shadcn/ui コンポーネント
│   ├── gantt/              # ガントチャート固有コンポーネント
│   │   ├── GanttChart.tsx
│   │   ├── TaskBar.tsx
│   │   ├── Timeline.tsx
│   │   ├── DependencyArrow.tsx
│   │   └── TimelineHeader.tsx
│   ├── project/            # プロジェクト管理コンポーネント
│   │   ├── ProjectList.tsx
│   │   ├── ProjectForm.tsx
│   │   └── TaskForm.tsx
│   └── common/             # 共通コンポーネント
│       ├── ConfirmDialog.tsx
│       └── DatePicker.tsx
├── hooks/                  # カスタムフック
│   ├── useProjects.ts
│   ├── useTasks.ts
│   ├── useDragTask.ts
│   └── useLocalStorage.ts
├── stores/                 # Jotai atoms
│   ├── projectAtoms.ts
│   ├── taskAtoms.ts
│   └── uiAtoms.ts
├── lib/                    # ユーティリティ
│   ├── storage.ts          # localStorage操作
│   ├── dateUtils.ts        # 日付計算
│   ├── ganttUtils.ts       # ガントチャート計算
│   └── validators.ts       # バリデーション
├── types/                  # 型定義
│   └── index.ts
└── styles/
    └── globals.css

tests/
├── unit/                   # ユニットテスト
│   ├── lib/
│   └── hooks/
├── integration/            # 統合テスト
│   └── gantt/
└── e2e/                    # E2Eテスト (Playwright)
    └── gantt.spec.ts
```

**Structure Decision**: Next.js App Routerの規約に従い、`src/app/`にルーティング、`src/components/`にUIコンポーネント、`src/stores/`にJotai atoms、`src/lib/`にユーティリティを配置。サーバーサイドは不要のためフロントエンドのみの構成。

## Complexity Tracking

> 憲法違反なし。追加の複雑性正当化は不要。
