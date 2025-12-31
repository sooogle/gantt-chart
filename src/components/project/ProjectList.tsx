'use client';

/**
 * プロジェクト一覧コンポーネント
 */

import * as React from 'react';
import { FolderOpen, Trash2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { Project } from '@/types';

interface ProjectListProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ProjectList({
  projects,
  selectedProjectId,
  onSelect,
  onDelete,
}: ProjectListProps) {
  const [deleteTarget, setDeleteTarget] = React.useState<Project | null>(null);

  const handleDeleteClick = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteTarget(project);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
      toast.success(`「${deleteTarget.name}」を削除しました`);
      setDeleteTarget(null);
    }
  };

  if (projects.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FolderOpen className="mx-auto h-12 w-12 mb-4 opacity-50" />
        <p>プロジェクトがありません</p>
        <p className="text-sm mt-1">上のフォームから新しいプロジェクトを作成してください</p>
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-2">
        {projects.map((project) => (
          <li key={project.id}>
            <button
              onClick={() => onSelect(project.id)}
              className={cn(
                'w-full flex items-center justify-between p-3 rounded-lg border transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                selectedProjectId === project.id &&
                  'bg-primary/10 border-primary'
              )}
            >
              <div className="flex items-center gap-3">
                <FolderOpen className="h-5 w-5 text-muted-foreground" />
                <div className="text-left">
                  <p className="font-medium">{project.name}</p>
                  <p className="text-xs text-muted-foreground">
                    タスク: {project.tasks.length}件
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => handleDeleteClick(project, e)}
                  aria-label={`${project.name}を削除`}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </Button>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </button>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="プロジェクトの削除"
        description={`「${deleteTarget?.name}」を削除してもよろしいですか？この操作は取り消せません。`}
        onConfirm={handleConfirmDelete}
        confirmLabel="削除"
        cancelLabel="キャンセル"
        variant="destructive"
      />
    </>
  );
}
