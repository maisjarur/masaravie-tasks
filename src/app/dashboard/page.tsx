"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { TaskBoard } from "@/components/TaskBoard";
import { CalendarView } from "@/components/CalendarView";
import { CreateTaskModal } from "@/components/CreateTaskModal";
import { useTasks } from "@/hooks/useTasks";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks();
  const [view, setView] = useState<"board" | "calendar">("board");
  const [showCreateModal, setShowCreateModal] = useState(false);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    redirect("/login");
  }

  return (
    <div className="h-screen flex flex-col bg-surface-light dark:bg-surface-dark">
      <Header
        view={view}
        onViewChange={setView}
        onNewTask={() => setShowCreateModal(true)}
      />

      <main className="flex-1 overflow-hidden p-6">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
          </div>
        ) : view === "board" ? (
          <TaskBoard
            tasks={tasks}
            onUpdate={updateTask}
            onDelete={deleteTask}
          />
        ) : (
          <CalendarView
            tasks={tasks}
            onUpdate={updateTask}
            onDelete={deleteTask}
          />
        )}
      </main>

      <CreateTaskModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={createTask}
      />
    </div>
  );
}
