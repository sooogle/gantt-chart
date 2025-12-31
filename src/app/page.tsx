'use client';

/**
 * ホームページ - プロジェクト一覧とタスク管理
 */

import { useRouter } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProjectForm } from '@/components/project/ProjectForm';
import { ProjectList } from '@/components/project/ProjectList';
import { TaskList } from '@/components/project/TaskList';
import { useProjects } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';

export default function Home() {
  const router = useRouter();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    selectProject,
    createProject,
    removeProject,
  } = useProjects();
  const { tasks, addTask, updateTask, removeTask } = useTasks();

  const handleCreateProject = (name: string) => {
    const result = createProject({ name });
    if (result.success) {
      toast.success(`「${result.project.name}」を作成しました`);
      selectProject(result.project.id);
    } else {
      toast.error(result.error);
    }
  };

  const handleSelectProject = (id: string) => {
    selectProject(id);
  };

  const handleDeleteProject = (id: string) => {
    removeProject(id);
  };

  const handleViewGantt = () => {
    if (selectedProjectId) {
      router.push(`/projects/${selectedProjectId}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">ガントチャート</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* プロジェクト管理 */}
          <Card>
            <CardHeader>
              <CardTitle>プロジェクト</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ProjectForm onSubmit={handleCreateProject} />
              <ProjectList
                projects={projects}
                selectedProjectId={selectedProjectId}
                onSelect={handleSelectProject}
                onDelete={handleDeleteProject}
              />
            </CardContent>
          </Card>

          {/* タスク管理 */}
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>
                {selectedProject
                  ? `${selectedProject.name} のタスク`
                  : 'タスク'}
              </CardTitle>
              {selectedProject && (
                <button
                  onClick={handleViewGantt}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  <BarChart3 className="h-4 w-4" />
                  ガントチャートを見る
                </button>
              )}
            </CardHeader>
            <CardContent>
              {selectedProject ? (
                <TaskList
                  tasks={tasks}
                  onAdd={addTask}
                  onUpdate={updateTask}
                  onDelete={removeTask}
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p>プロジェクトを選択してください</p>
                  <p className="text-sm mt-1">
                    左のリストからプロジェクトを選択するとタスクを管理できます
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
