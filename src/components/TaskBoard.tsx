"use client";

import type { Task, UpdateTaskInput, TaskPriorityType } from "@/types";
import { TaskCard } from "./TaskCard";
import { cn, priorityColors } from "@/lib/utils";

interface TaskBoardProps {
  tasks: Task[];
  onUpdate: (id: string, data: UpdateTaskInput) => Promise<Task | null>;
  onDelete: (id: string) => Promise<boolean>;
}

const PRIORITY_ORDER: TaskPriorityType[] = ["urgent", "high", "medium", "low"];

const priorityLabels: Record<string, string> = {
  urgent: "Urgent",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function TaskBoard({ tasks, onUpdate, onDelete }: TaskBoardProps) {
  const columns = PRIORITY_ORDER.map((priority) => ({
    priority,
    label: priorityLabels[priority],
    tasks: tasks.filter((t) => t.priority === priority && t.status !== "done"),
    colors: priorityColors[priority],
  }));

  const doneTasks = tasks.filter((t) => t.status === "done");

  return (
    <div className="flex-1 overflow-hidden">
      <div className="h-full grid grid-cols-4 gap-4 overflow-x-auto pb-4">
        {columns.map((col) => (
          <div
            key={col.priority}
            className={cn(
              "flex flex-col rounded-xl",
              "bg-gray-50/80 dark:bg-surface-dark-elevated/50",
              "border border-gray-100 dark:border-gray-800",
              "min-w-[260px]"
            )}
          >
            {/* Column header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <span className={cn("w-2.5 h-2.5 rounded-full", col.colors.dot)} />
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                {col.label}
              </h3>
              <span className="ml-auto text-xs text-gray-400 dark:text-gray-500 font-medium bg-gray-200/60 dark:bg-gray-700/60 px-2 py-0.5 rounded-full">
                {col.tasks.length}
              </span>
            </div>

            {/* Task list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {col.tasks.length === 0 ? (
                <p className="text-center text-xs text-gray-400 dark:text-gray-600 py-8">
                  No {col.label.toLowerCase()} tasks
                </p>
              ) : (
                col.tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    compact
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Completed tasks section */}
      {doneTasks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">
            Completed ({doneTasks.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {doneTasks.slice(0, 8).map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdate={onUpdate}
                onDelete={onDelete}
                compact
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
