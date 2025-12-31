'use client';

/**
 * タスク一覧コンポーネント
 */

import * as React from 'react';
import { ListTodo, Pencil, Trash2, Plus, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TaskForm } from './TaskForm';
import { getToday, isDelayedTask, formatDateDisplay } from '@/lib/dateUtils';
import type { Task, CreateTaskInput, UpdateTaskInput } from '@/types';

interface TaskListProps {
  tasks: Task[];
  onAdd: (input: CreateTaskInput) => { success: boolean; error?: string };
  onUpdate: (taskId: string, updates: UpdateTaskInput) => { valid: boolean; error?: string };
  onDelete: (taskId: string) => void;
}

export function TaskList({ tasks, onAdd, onUpdate, onDelete }: TaskListProps) {
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = React.useState<Task | null>(null);

  const today = getToday();

  const handleAddClick = () => {
    setEditingTask(undefined);
    setIsFormOpen(true);
  };

  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (values: CreateTaskInput | UpdateTaskInput) => {
    if (editingTask) {
      const result = onUpdate(editingTask.id, values as UpdateTaskInput);
      if (result.valid) {
        toast.success('タスクを更新しました');
      } else {
        toast.error(result.error ?? 'タスクの更新に失敗しました');
      }
    } else {
      const result = onAdd(values as CreateTaskInput);
      if (result.success) {
        toast.success('タスクを追加しました');
      } else {
        toast.error(result.error ?? 'タスクの追加に失敗しました');
      }
    }
  };

  const handleDeleteClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteTarget(task);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
      toast.success(`「${deleteTarget.name}」を削除しました`);
      setDeleteTarget(null);
    }
  };

  const getProgressColor = (progress: number, isDelayed: boolean) => {
    if (isDelayed) return 'bg-destructive';
    if (progress === 100) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    return 'bg-primary';
  };

  // タスクをorder順にソート
  const sortedTasks = [...tasks].sort((a, b) => a.order - b.order);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <ListTodo className="h-5 w-5" />
          タスク一覧
        </h3>
        <Button onClick={handleAddClick} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          タスク追加
        </Button>
      </div>

      {sortedTasks.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
          <ListTodo className="mx-auto h-12 w-12 mb-4 opacity-50" />
          <p>タスクがありません</p>
          <p className="text-sm mt-1">「タスク追加」ボタンから新しいタスクを作成してください</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {sortedTasks.map((task) => {
            const isDelayed = isDelayedTask(task.endDate, task.progress, today);
            return (
              <li
                key={task.id}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg border transition-colors',
                  'hover:bg-accent/50',
                  isDelayed && 'border-destructive bg-destructive/5'
                )}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{task.name}</p>
                    {isDelayed && (
                      <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                    <span>
                      {formatDateDisplay(task.startDate)} 〜 {formatDateDisplay(task.endDate)}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={cn('h-full transition-all', getProgressColor(task.progress, isDelayed))}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span>{task.progress}%</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditClick(task)}
                    aria-label={`${task.name}を編集`}
                  >
                    <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleDeleteClick(task, e)}
                    aria-label={`${task.name}を削除`}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <TaskForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        task={editingTask}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="タスクの削除"
        description={`「${deleteTarget?.name}」を削除してもよろしいですか？この操作は取り消せません。`}
        onConfirm={handleConfirmDelete}
        confirmLabel="削除"
        cancelLabel="キャンセル"
        variant="destructive"
      />
    </>
  );
}
