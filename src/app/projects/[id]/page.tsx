'use client';

/**
 * プロジェクト詳細ページ（ガントチャート表示）
 */

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';

import { Button } from '@/components/ui/button';
import { GanttChart } from '@/components/gantt/GanttChart';
import { TaskForm } from '@/components/project/TaskForm';
import {
  projectsAtom,
  selectedProjectIdAtom,
  addTaskAtom,
  updateTaskAtom,
} from '@/stores/projectAtoms';
import { selectedTaskIdAtom } from '@/stores/uiAtoms';
import type { CreateTaskInput, UpdateTaskInput } from '@/types';
import {
  validateTaskName,
  validateTaskDates,
  validateProgress,
} from '@/lib/validators';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const projects = useAtomValue(projectsAtom);
  const [selectedProjectId, setSelectedProjectId] = useAtom(selectedProjectIdAtom);
  const [selectedTaskId, setSelectedTaskId] = useAtom(selectedTaskIdAtom);
  const addTask = useSetAtom(addTaskAtom);
  const updateTask = useSetAtom(updateTaskAtom);

  const [isTaskFormOpen, setIsTaskFormOpen] = React.useState(false);

  // 現在のプロジェクトを取得
  const project = React.useMemo(
    () => projects.find((p) => p.id === projectId),
    [projects, projectId]
  );

  // プロジェクトIDを選択状態に設定
  React.useEffect(() => {
    if (projectId && projectId !== selectedProjectId) {
      setSelectedProjectId(projectId);
    }
  }, [projectId, selectedProjectId, setSelectedProjectId]);

  // プロジェクトが見つからない場合
  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">プロジェクトが見つかりません</h2>
          <Link href="/" className="text-primary hover:underline">
            ホームに戻る
          </Link>
        </div>
      </div>
    );
  }

  const selectedTask = project.tasks.find((t) => t.id === selectedTaskId);

  const handleTaskClick = (taskId: string) => {
    setSelectedTaskId(taskId === selectedTaskId ? null : taskId);
  };

  const handleAddTask = () => {
    setSelectedTaskId(null);
    setIsTaskFormOpen(true);
  };

  const handleEditTask = () => {
    if (selectedTaskId) {
      setIsTaskFormOpen(true);
    }
  };

  const handleFormSubmit = (values: CreateTaskInput | UpdateTaskInput) => {
    if (selectedTaskId && selectedTask) {
      // 更新
      const updates = values as UpdateTaskInput;

      // バリデーション
      if (updates.name !== undefined) {
        const nameValidation = validateTaskName(updates.name);
        if (!nameValidation.valid) {
          toast.error(nameValidation.error);
          return;
        }
      }

      if (updates.startDate !== undefined || updates.endDate !== undefined) {
        const startDate = updates.startDate ?? selectedTask.startDate;
        const endDate = updates.endDate ?? selectedTask.endDate;
        const dateValidation = validateTaskDates(startDate, endDate);
        if (!dateValidation.valid) {
          toast.error(dateValidation.error);
          return;
        }
      }

      if (updates.progress !== undefined) {
        const progressValidation = validateProgress(updates.progress);
        if (!progressValidation.valid) {
          toast.error(progressValidation.error);
          return;
        }
      }

      updateTask({ taskId: selectedTaskId, updates });
      toast.success('タスクを更新しました');
    } else {
      // 新規追加
      const input = values as CreateTaskInput;

      // バリデーション
      const nameValidation = validateTaskName(input.name);
      if (!nameValidation.valid) {
        toast.error(nameValidation.error);
        return;
      }

      const dateValidation = validateTaskDates(input.startDate, input.endDate);
      if (!dateValidation.valid) {
        toast.error(dateValidation.error);
        return;
      }

      if (input.progress !== undefined) {
        const progressValidation = validateProgress(input.progress);
        if (!progressValidation.valid) {
          toast.error(progressValidation.error);
          return;
        }
      }

      const task = addTask(input);
      if (task) {
        toast.success('タスクを追加しました');
      } else {
        toast.error('タスクの追加に失敗しました');
      }
    }
    setIsTaskFormOpen(false);
    setSelectedTaskId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ヘッダー */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">{project.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {project.tasks.length}件のタスク
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {selectedTaskId && (
                <Button variant="outline" size="sm" onClick={handleEditTask}>
                  <Settings className="mr-2 h-4 w-4" />
                  タスクを編集
                </Button>
              )}
              <Button size="sm" onClick={handleAddTask}>
                <Plus className="mr-2 h-4 w-4" />
                タスク追加
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* ガントチャート */}
      <main className="container mx-auto px-4 py-6">
        <GanttChart
          tasks={project.tasks}
          onTaskClick={handleTaskClick}
          selectedTaskId={selectedTaskId}
        />
      </main>

      {/* タスクフォームダイアログ */}
      <TaskForm
        open={isTaskFormOpen}
        onOpenChange={setIsTaskFormOpen}
        task={selectedTask}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
