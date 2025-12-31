# Quickstart: ガントチャート進捗可視化Webアプリ

このガイドでは、ガントチャートアプリをローカル環境でセットアップし、動作確認するまでの手順を説明します。

## 前提条件

- Node.js 18.17以上
- npm 9以上 または pnpm 8以上

```bash
# バージョン確認
node --version  # v18.17.0 以上
npm --version   # 9.0.0 以上
```

## セットアップ

### 1. プロジェクト初期化

```bash
# Next.jsプロジェクト作成（既存の場合はスキップ）
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# 依存パッケージインストール
npm install jotai date-fns @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities uuid
npm install -D @types/uuid vitest @testing-library/react @testing-library/jest-dom jsdom
```

### 2. shadcn/ui セットアップ

```bash
# shadcn/ui 初期化
npx shadcn@latest init

# 必要なコンポーネントをインストール
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add dialog
npx shadcn@latest add alert-dialog
npx shadcn@latest add card
npx shadcn@latest add form
npx shadcn@latest add label
npx shadcn@latest add popover
npx shadcn@latest add calendar
npx shadcn@latest add slider
npx shadcn@latest add select
npx shadcn@latest add toast
```

### 3. 追加設定

#### TypeScript strict mode 有効化

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}
```

#### Vitest 設定

`vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});
```

`tests/setup.ts`:
```typescript
import '@testing-library/jest-dom';
```

#### 日本語フォント設定（オプション）

`src/app/layout.tsx`:
```typescript
import { Noto_Sans_JP } from 'next/font/google';

const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-sans-jp',
});

export default function RootLayout({ children }) {
  return (
    <html lang="ja" className={notoSansJP.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
```

## 開発サーバー起動

```bash
# 開発サーバー起動
npm run dev

# ブラウザで開く
open http://localhost:3000
```

## 動作確認チェックリスト

### 基本機能

- [ ] トップページが表示される
- [ ] 新規プロジェクトを作成できる
- [ ] プロジェクト一覧が表示される
- [ ] プロジェクトを選択できる
- [ ] タスクを追加できる
- [ ] ガントチャートが表示される
- [ ] タスクバーが正しい期間で表示される
- [ ] 進捗率が反映される

### ドラッグ操作

- [ ] タスクバーをドラッグして移動できる
- [ ] タスクバーの端をドラッグしてリサイズできる
- [ ] 変更がリアルタイムで反映される

### タイムライン

- [ ] 日/週/月単位を切り替えできる
- [ ] 今日の日付がハイライトされる
- [ ] 遅延タスクが識別できる

### データ永続化

- [ ] ブラウザをリロードしてもデータが保持される
- [ ] 別タブで開いても同じデータが表示される

## トラブルシューティング

### `Module not found` エラー

```bash
# node_modules を再インストール
rm -rf node_modules package-lock.json
npm install
```

### TypeScript エラー

```bash
# 型チェック実行
npm run type-check

# または
npx tsc --noEmit
```

### localStorage エラー

開発者ツールで localStorage をクリア:

```javascript
localStorage.removeItem('gantt-chart-data');
```

## テスト実行

```bash
# ユニットテスト
npm run test

# ウォッチモード
npm run test:watch

# カバレッジ
npm run test:coverage
```

## ビルド & デプロイ

```bash
# プロダクションビルド
npm run build

# 静的エクスポート（サーバーレスデプロイ用）
npm run build
# output: 'export' が next.config.js に設定されている場合
# out/ ディレクトリに静的ファイルが生成される

# プレビュー
npm run start
```

## 推奨VS Code拡張機能

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Vue Plugin (Volar) - TypeScript用
- GitLens

## 次のステップ

1. `src/types/index.ts` に型定義をコピー（`contracts/types.ts` から）
2. `src/stores/` に Jotai atoms を実装（`contracts/atoms.ts` 参照）
3. `src/lib/validators.ts` にバリデーション関数を実装（`contracts/validators.ts` から）
4. コンポーネントを順次実装
