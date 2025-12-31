# ガントチャート - 進捗可視化Webアプリ

プロジェクトの進捗をガントチャートで可視化するWebアプリケーションです。

## 目的

このプロジェクトは **Spec Kit** のPoC（Proof of Concept）として作成されました。

Spec Kitは、AIを活用した仕様駆動開発ワークフローを提供するツールキットです。以下のコマンドを順に実行することで、自然言語による要件定義から実装までを一貫して行えることを検証しています：

1. `/speckit.constitution` - プロジェクト原則の定義
2. `/speckit.specify` - 機能仕様の作成
3. `/speckit.clarify` - 仕様の曖昧さ解消
4. `/speckit.plan` - 実装計画の策定
5. `/speckit.tasks` - タスク分解
6. `/speckit.implement` - 実装の実行

## 機能

- プロジェクトの作成・編集・削除
- タスクの作成・編集・削除（名前、開始日、終了日、進捗率）
- ガントチャート形式でのタスク表示
- タイムライン表示単位の切り替え（日/週/月）
- 遅延タスクの視覚的表示（赤色ハイライト）
- 今日線の表示
- データのローカルストレージ永続化

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript 5.x (strict mode)
- **UIライブラリ**: shadcn/ui + Tailwind CSS
- **状態管理**: Jotai
- **日付処理**: date-fns
- **テスト**: Vitest + React Testing Library

## セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev

# ビルド
npm run build

# テストの実行
npm run test:run
```

## ディレクトリ構成

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # ホームページ
│   └── projects/[id]/     # プロジェクト詳細ページ
├── components/
│   ├── common/            # 共通コンポーネント
│   ├── gantt/             # ガントチャート関連
│   ├── project/           # プロジェクト管理関連
│   └── ui/                # shadcn/ui コンポーネント
├── hooks/                 # カスタムフック
├── lib/                   # ユーティリティ関数
├── stores/                # Jotai atoms
└── types/                 # TypeScript型定義

specs/                     # Spec Kit仕様ドキュメント
└── 001-gantt-chart/
    ├── spec.md           # 機能仕様
    ├── plan.md           # 実装計画
    ├── tasks.md          # タスク一覧
    └── ...

tests/                     # テストファイル
├── unit/
└── integration/
```

## Spec Kit成果物

`.specify/`および`specs/`ディレクトリに、Spec Kitによって生成された以下の成果物が含まれています：

- `constitution.md` - プロジェクト原則
- `spec.md` - 機能仕様書
- `plan.md` - 実装計画
- `tasks.md` - 66タスクの実装タスクリスト
- `data-model.md` - データモデル定義
- `contracts/` - API契約定義
- `research.md` - 技術調査結果

## ライセンス

MIT
