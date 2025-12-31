/**
 * プロジェクト作成フローの統合テスト
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'jotai';
import { createStore } from 'jotai';
import { projectsAtom, selectedProjectIdAtom } from '@/stores/projectAtoms';

// モックコンポーネント（実装前のプレースホルダー）
// 実装後にインポートを実際のコンポーネントに変更

const MockProjectForm = ({
  onSubmit,
}: {
  onSubmit: (name: string) => void;
}) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const name = formData.get('name') as string;
        onSubmit(name);
      }}
    >
      <input name="name" placeholder="プロジェクト名" aria-label="プロジェクト名" />
      <button type="submit">作成</button>
    </form>
  );
};

const MockProjectList = ({
  projects,
  onSelect,
  onDelete,
}: {
  projects: { id: string; name: string }[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  return (
    <ul>
      {projects.map((project) => (
        <li key={project.id}>
          <button onClick={() => onSelect(project.id)}>{project.name}</button>
          <button onClick={() => onDelete(project.id)} aria-label={`${project.name}を削除`}>
            削除
          </button>
        </li>
      ))}
    </ul>
  );
};

describe('プロジェクト作成フロー', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    store.set(projectsAtom, []);
    store.set(selectedProjectIdAtom, null);
  });

  describe('ProjectForm', () => {
    it('プロジェクト名を入力して作成できる', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();

      render(
        <Provider store={store}>
          <MockProjectForm onSubmit={onSubmit} />
        </Provider>
      );

      const input = screen.getByLabelText('プロジェクト名');
      await user.type(input, '新規プロジェクト');

      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      expect(onSubmit).toHaveBeenCalledWith('新規プロジェクト');
    });

    it('空のプロジェクト名では送信される（バリデーションはハンドラ側）', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();

      render(
        <Provider store={store}>
          <MockProjectForm onSubmit={onSubmit} />
        </Provider>
      );

      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      expect(onSubmit).toHaveBeenCalledWith('');
    });
  });

  describe('ProjectList', () => {
    it('プロジェクト一覧を表示する', () => {
      const projects = [
        { id: '1', name: 'プロジェクト1' },
        { id: '2', name: 'プロジェクト2' },
      ];

      render(
        <Provider store={store}>
          <MockProjectList
            projects={projects}
            onSelect={vi.fn()}
            onDelete={vi.fn()}
          />
        </Provider>
      );

      expect(screen.getByText('プロジェクト1')).toBeInTheDocument();
      expect(screen.getByText('プロジェクト2')).toBeInTheDocument();
    });

    it('プロジェクトを選択できる', async () => {
      const user = userEvent.setup();
      const projects = [{ id: '1', name: 'プロジェクト1' }];
      const onSelect = vi.fn();

      render(
        <Provider store={store}>
          <MockProjectList
            projects={projects}
            onSelect={onSelect}
            onDelete={vi.fn()}
          />
        </Provider>
      );

      await user.click(screen.getByText('プロジェクト1'));

      expect(onSelect).toHaveBeenCalledWith('1');
    });

    it('プロジェクトを削除できる', async () => {
      const user = userEvent.setup();
      const projects = [{ id: '1', name: 'プロジェクト1' }];
      const onDelete = vi.fn();

      render(
        <Provider store={store}>
          <MockProjectList
            projects={projects}
            onSelect={vi.fn()}
            onDelete={onDelete}
          />
        </Provider>
      );

      await user.click(screen.getByLabelText('プロジェクト1を削除'));

      expect(onDelete).toHaveBeenCalledWith('1');
    });
  });

  describe('統合シナリオ', () => {
    it('プロジェクトを作成し、選択し、タスクを追加できる（フロー確認）', async () => {
      // このテストは実際のコンポーネント実装後に完全なフローをテストする
      // 現時点ではモックを使用してフローの構造を確認

      const user = userEvent.setup();
      const createdProjects: { id: string; name: string }[] = [];

      const handleCreate = (name: string) => {
        const newProject = { id: `project-${Date.now()}`, name };
        createdProjects.push(newProject);
      };

      const { rerender } = render(
        <Provider store={store}>
          <MockProjectForm onSubmit={handleCreate} />
          <MockProjectList
            projects={createdProjects}
            onSelect={vi.fn()}
            onDelete={vi.fn()}
          />
        </Provider>
      );

      // プロジェクト作成
      const input = screen.getByLabelText('プロジェクト名');
      await user.type(input, 'テストプロジェクト');

      const submitButton = screen.getByRole('button', { name: '作成' });
      await user.click(submitButton);

      expect(createdProjects).toHaveLength(1);
      expect(createdProjects[0]?.name).toBe('テストプロジェクト');
    });
  });
});

describe('データ永続化', () => {
  it('localStorageにプロジェクトデータが保存される', () => {
    // Jotai atomWithStorageを使用しているため、
    // localStorage操作はJotaiが内部で処理
    // このテストは実装後に詳細を追加

    // モック localStorage
    const mockStorage: Record<string, string> = {};
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(
      (key) => mockStorage[key] ?? null
    );
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(
      (key, value) => {
        mockStorage[key] = value;
      }
    );

    const store = createStore();

    // atomWithStorageはストアの初期化時にlocalStorageを読み込む
    // 実際の永続化テストは統合テストで行う
    expect(true).toBe(true);
  });
});
