# Research: ガントチャート進捗可視化Webアプリ

**Date**: 2026-01-01
**Branch**: `001-gantt-chart`

## 技術選定

### 1. フレームワーク: Next.js 14+ (App Router)

**Decision**: Next.js 14 with App Router を採用

**Rationale**:
- App Routerにより、サーバーコンポーネントとクライアントコンポーネントの分離が明確
- 静的エクスポート（`output: 'export'`）でサーバーレス運用可能
- Reactの最新機能（Suspense、Streaming）をフル活用
- shadcn/uiとの親和性が高い

**Alternatives considered**:
- Vite + React: シンプルだがルーティング設定が必要
- Remix: サーバーサイド重視でオーバースペック
- Create React App: 非推奨、メンテナンス終了

### 2. UIライブラリ: shadcn/ui

**Decision**: shadcn/ui + Tailwind CSS を採用

**Rationale**:
- コンポーネントがプロジェクトにコピーされるため完全カスタマイズ可能
- Radix UIベースでアクセシビリティが担保
- バンドルサイズが最小限（使用分のみ）
- Tailwind CSSとの統合がシームレス

**Alternatives considered**:
- Material UI: バンドルサイズ大、日本語フォント調整が必要
- Chakra UI: 良好だがshadcn/uiより若干重い
- Ant Design: 中国語圏向けデザイン、カスタマイズ性低い

### 3. 状態管理: Jotai

**Decision**: Jotai を採用

**Rationale**:
- Atomベースで細粒度の再レンダリング制御が可能
- localStorage連携が`atomWithStorage`で簡単
- TypeScript型推論が優秀
- 学習コストが低い

**Alternatives considered**:
- Zustand: シンプルだがストア全体の購読が基本
- Redux Toolkit: オーバースペック、ボイラープレート多い
- Recoil: 開発停滞、Jotaiがより活発

### 4. 日付操作ライブラリ

**Decision**: date-fns を採用

**Rationale**:
- Tree-shakingでバンドルサイズ最小化
- 日本語ロケール対応
- 不変性が保証される関数型API
- TypeScript型定義が優秀

**Alternatives considered**:
- Day.js: 軽量だがプラグイン管理が煩雑
- Luxon: 重い、必要以上の機能
- Moment.js: 非推奨、バンドルサイズ大

### 5. ドラッグ&ドロップ

**Decision**: @dnd-kit/core を採用

**Rationale**:
- React向けに設計、hooksベース
- アクセシビリティ対応（キーボード操作）
- パフォーマンス最適化済み
- センサーAPIで柔軟なカスタマイズ

**Alternatives considered**:
- react-beautiful-dnd: Atlassianがメンテナンス終了
- react-dnd: 設定が複雑
- framer-motion: アニメーション向け、D&D機能は限定的

### 6. テスト

**Decision**: Vitest + React Testing Library + Playwright

**Rationale**:
- Vitest: Vite互換で高速、Jest互換API
- React Testing Library: ユーザー視点のテスト
- Playwright: クロスブラウザE2Eテスト

**Alternatives considered**:
- Jest: 設定複雑、Vitestより遅い
- Cypress: E2Eのみ、Playwrightより重い
- Testing Library only: E2Eカバレッジ不足

## ガントチャート実装パターン

### レンダリング戦略

**Decision**: CSS Grid + 仮想スクロール（100タスク超の場合）

**Rationale**:
- CSS Gridでタイムライン配置が直感的
- 100タスクまではDOM直接レンダリングで60fps達成可能
- 100タスク超は@tanstack/react-virtualで仮想化

**Implementation Notes**:
- タスクバーは絶対位置配置
- タイムラインヘッダーはsticky position
- 依存関係矢印はSVGオーバーレイ

### タイムライン計算

**Decision**: 日付ベースのピクセル計算

**Rationale**:
- 日単位: 1日 = 40px（デフォルト）
- 週単位: 1週 = 40px
- 月単位: 1月 = 40px
- ズーム係数で動的調整可能

### 依存関係矢印

**Decision**: SVG path による描画

**Rationale**:
- ベジェ曲線で自然な矢印
- DOM操作なしで再描画可能
- クリック可能なヒットエリア設定可能

## localStorage設計

### データ構造

```typescript
interface StorageSchema {
  version: 1;
  projects: Project[];
  // タスクはプロジェクト内にネスト
}
```

**Decision**: 単一キーで全データ保存

**Rationale**:
- データ整合性が保証される
- マイグレーションが容易
- 読み書きがシンプル

**Migration Strategy**:
- `version`フィールドでスキーマバージョン管理
- 起動時にマイグレーション関数を実行

## パフォーマンス最適化

### バンドルサイズ対策

1. **Dynamic Import**: ガントチャートコンポーネントは遅延読み込み
2. **Tree Shaking**: date-fns、lucide-reactは使用関数のみ
3. **Code Splitting**: ルートベースの自動分割

### レンダリング最適化

1. **Jotai selectAtom**: 必要なフィールドのみ購読
2. **React.memo**: TaskBar、DependencyArrowをメモ化
3. **useCallback/useMemo**: イベントハンドラ、計算値をメモ化
4. **requestAnimationFrame**: ドラッグ中の更新をスロットル

## アクセシビリティ対策

### キーボード操作

- Tab: タスク間移動
- Arrow Keys: タスク選択時に日付調整
- Enter/Space: タスク編集モード
- Escape: 編集キャンセル

### スクリーンリーダー

- aria-label: タスクバーに期間情報
- aria-describedby: 進捗率、遅延状態
- role="grid": ガントチャート全体
- role="row", role="gridcell": 各行・セル

## 日本語対応

### ロケール設定

- date-fns/locale/ja: 日付フォーマット
- 曜日・月名: 日本語表示
- 日付入力: YYYY/MM/DD形式

### UIテキスト

- エラーメッセージ: 日本語
- ボタンラベル: 日本語
- プレースホルダー: 日本語
