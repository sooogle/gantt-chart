/**
 * GanttChart 表示の統合テスト
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'jotai';
import { createStore } from 'jotai';
import {
  projectsAtom,
  selectedProjectIdAtom,
  addProjectAtom,
  addTaskAtom,
} from '@/stores/projectAtoms';
import { timelineUnitAtom } from '@/stores/uiAtoms';

// モックコンポーネント（実装前）
interface MockGanttChartProps {
  tasks: Array<{
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    progress: number;
  }>;
  timelineUnit: 'day' | 'week' | 'month';
  onTimelineUnitChange: (unit: 'day' | 'week' | 'month') => void;
  today: string;
}

const MockGanttChart = ({
  tasks,
  timelineUnit,
  onTimelineUnitChange,
  today,
}: MockGanttChartProps) => {
  return (
    <div data-testid="gantt-chart">
      <div className="timeline-controls">
        <button
          onClick={() => onTimelineUnitChange('day')}
          aria-pressed={timelineUnit === 'day'}
        >
          日
        </button>
        <button
          onClick={() => onTimelineUnitChange('week')}
          aria-pressed={timelineUnit === 'week'}
        >
          週
        </button>
        <button
          onClick={() => onTimelineUnitChange('month')}
          aria-pressed={timelineUnit === 'month'}
        >
          月
        </button>
      </div>
      <div className="timeline-header" data-testid="timeline-header">
        Timeline Header
      </div>
      <div className="today-line" data-today={today} data-testid="today-line">
        Today: {today}
      </div>
      <div className="task-list">
        {tasks.map((task) => (
          <div key={task.id} data-testid={`task-row-${task.id}`}>
            <span className="task-name">{task.name}</span>
            <div
              className={`task-bar ${task.progress < 100 && task.endDate < today ? 'delayed' : ''}`}
              data-testid={`task-bar-${task.id}`}
            >
              <div
                className="progress"
                style={{ width: `${task.progress}%` }}
                data-testid={`progress-${task.id}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

describe('GanttChart 表示', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    store.set(projectsAtom, []);
    store.set(selectedProjectIdAtom, null);
    store.set(timelineUnitAtom, 'day');
  });

  describe('基本表示', () => {
    it('タスクがガントチャートに表示される', () => {
      const tasks = [
        {
          id: '1',
          name: 'タスク1',
          startDate: '2025-01-01',
          endDate: '2025-01-15',
          progress: 50,
        },
        {
          id: '2',
          name: 'タスク2',
          startDate: '2025-01-10',
          endDate: '2025-01-20',
          progress: 25,
        },
      ];

      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={tasks}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-05"
          />
        </Provider>
      );

      expect(screen.getByTestId('gantt-chart')).toBeInTheDocument();
      expect(screen.getByText('タスク1')).toBeInTheDocument();
      expect(screen.getByText('タスク2')).toBeInTheDocument();
    });

    it('タイムラインヘッダーが表示される', () => {
      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={[]}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-05"
          />
        </Provider>
      );

      expect(screen.getByTestId('timeline-header')).toBeInTheDocument();
    });

    it('今日線が表示される', () => {
      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={[]}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-15"
          />
        </Provider>
      );

      const todayLine = screen.getByTestId('today-line');
      expect(todayLine).toBeInTheDocument();
      expect(todayLine).toHaveAttribute('data-today', '2025-01-15');
    });
  });

  describe('タイムライン単位切り替え', () => {
    it('日/週/月の切り替えボタンが表示される', () => {
      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={[]}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-05"
          />
        </Provider>
      );

      expect(screen.getByRole('button', { name: '日' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '週' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '月' })).toBeInTheDocument();
    });

    it('切り替えボタンクリックでonTimelineUnitChangeが呼ばれる', async () => {
      const user = userEvent.setup();
      const onTimelineUnitChange = vi.fn();

      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={[]}
            timelineUnit="day"
            onTimelineUnitChange={onTimelineUnitChange}
            today="2025-01-05"
          />
        </Provider>
      );

      await user.click(screen.getByRole('button', { name: '週' }));
      expect(onTimelineUnitChange).toHaveBeenCalledWith('week');

      await user.click(screen.getByRole('button', { name: '月' }));
      expect(onTimelineUnitChange).toHaveBeenCalledWith('month');
    });
  });

  describe('進捗表示', () => {
    it('進捗率に応じたバーが表示される', () => {
      const tasks = [
        {
          id: '1',
          name: 'タスク1',
          startDate: '2025-01-01',
          endDate: '2025-01-15',
          progress: 75,
        },
      ];

      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={tasks}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-05"
          />
        </Provider>
      );

      const progress = screen.getByTestId('progress-1');
      expect(progress).toHaveStyle({ width: '75%' });
    });
  });

  describe('遅延タスク表示', () => {
    it('遅延タスクにはdelayedクラスが付与される', () => {
      const tasks = [
        {
          id: '1',
          name: '遅延タスク',
          startDate: '2025-01-01',
          endDate: '2025-01-10', // 今日より前
          progress: 50, // 100%未満
        },
      ];

      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={tasks}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-15" // 終了日より後
          />
        </Provider>
      );

      const taskBar = screen.getByTestId('task-bar-1');
      expect(taskBar).toHaveClass('delayed');
    });

    it('完了タスクはdelayedにならない', () => {
      const tasks = [
        {
          id: '1',
          name: '完了タスク',
          startDate: '2025-01-01',
          endDate: '2025-01-10',
          progress: 100, // 完了
        },
      ];

      render(
        <Provider store={store}>
          <MockGanttChart
            tasks={tasks}
            timelineUnit="day"
            onTimelineUnitChange={vi.fn()}
            today="2025-01-15"
          />
        </Provider>
      );

      const taskBar = screen.getByTestId('task-bar-1');
      expect(taskBar).not.toHaveClass('delayed');
    });
  });

  describe('Jotai統合', () => {
    it('プロジェクトのタスクを表示できる', () => {
      // プロジェクトを作成
      const project = store.set(addProjectAtom, { name: 'テストプロジェクト' });
      if (!project) throw new Error('Project not created');

      store.set(selectedProjectIdAtom, project.id);

      // タスクを追加
      store.set(addTaskAtom, {
        name: 'タスクA',
        startDate: '2025-01-01',
        endDate: '2025-01-15',
        progress: 30,
      });

      store.set(addTaskAtom, {
        name: 'タスクB',
        startDate: '2025-01-10',
        endDate: '2025-01-25',
        progress: 60,
      });

      // プロジェクトからタスクを取得
      const projects = store.get(projectsAtom);
      const currentProject = projects.find((p) => p.id === project.id);
      const tasks = currentProject?.tasks ?? [];

      expect(tasks).toHaveLength(2);
      expect(tasks[0]?.name).toBe('タスクA');
      expect(tasks[1]?.name).toBe('タスクB');
    });
  });
});
