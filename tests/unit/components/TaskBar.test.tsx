/**
 * TaskBar コンポーネントのユニットテスト
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// TaskBar コンポーネントはまだ実装されていないため、モックを使用
// 実装後に実際のコンポーネントに置き換え

interface TaskBarProps {
  task: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    progress: number;
  };
  left: number;
  width: number;
  isDelayed?: boolean;
  onClick?: () => void;
}

const MockTaskBar = ({ task, left, width, isDelayed, onClick }: TaskBarProps) => {
  const progressWidth = (width * task.progress) / 100;

  return (
    <div
      data-testid={`task-bar-${task.id}`}
      role="button"
      aria-label={task.name}
      onClick={onClick}
      style={{
        position: 'absolute',
        left: `${left}px`,
        width: `${width}px`,
        height: '32px',
      }}
      className={isDelayed ? 'delayed' : ''}
    >
      <div className="task-name">{task.name}</div>
      <div
        className="progress-bar"
        style={{ width: `${progressWidth}px` }}
        data-testid="progress-bar"
      />
      <span className="progress-label">{task.progress}%</span>
    </div>
  );
};

describe('TaskBar', () => {
  const defaultTask = {
    id: 'task-1',
    name: 'テストタスク',
    startDate: '2025-01-01',
    endDate: '2025-01-10',
    progress: 50,
  };

  it('タスク名を表示する', () => {
    render(<MockTaskBar task={defaultTask} left={0} width={200} />);

    expect(screen.getByText('テストタスク')).toBeInTheDocument();
  });

  it('進捗率を表示する', () => {
    render(<MockTaskBar task={defaultTask} left={0} width={200} />);

    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('進捗バーの幅が進捗率に比例する', () => {
    render(<MockTaskBar task={defaultTask} left={0} width={200} />);

    const progressBar = screen.getByTestId('progress-bar');
    expect(progressBar).toHaveStyle({ width: '100px' }); // 200 * 0.5 = 100
  });

  it('遅延タスクにはdelayedクラスが付与される', () => {
    render(
      <MockTaskBar task={defaultTask} left={0} width={200} isDelayed={true} />
    );

    const taskBar = screen.getByTestId('task-bar-task-1');
    expect(taskBar).toHaveClass('delayed');
  });

  it('クリックでonClickが呼ばれる', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <MockTaskBar task={defaultTask} left={0} width={200} onClick={onClick} />
    );

    await user.click(screen.getByTestId('task-bar-task-1'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('位置と幅がスタイルに反映される', () => {
    render(<MockTaskBar task={defaultTask} left={100} width={300} />);

    const taskBar = screen.getByTestId('task-bar-task-1');
    expect(taskBar).toHaveStyle({ left: '100px', width: '300px' });
  });

  it('0%の進捗率でも正しく表示される', () => {
    const zeroProgressTask = { ...defaultTask, progress: 0 };
    render(<MockTaskBar task={zeroProgressTask} left={0} width={200} />);

    const progressBar = screen.getByTestId('progress-bar');
    expect(progressBar).toHaveStyle({ width: '0px' });
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('100%の進捗率でも正しく表示される', () => {
    const completeTask = { ...defaultTask, progress: 100 };
    render(<MockTaskBar task={completeTask} left={0} width={200} />);

    const progressBar = screen.getByTestId('progress-bar');
    expect(progressBar).toHaveStyle({ width: '200px' });
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});
