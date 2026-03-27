"use client";

import { useState } from "react";
import { Trash2, Edit3, Check, X, GripVertical, Calendar } from "lucide-react";
import type { Task, UpdateTaskInput, TaskPriorityType, TaskStatusType } from "@/types";
import { cn, priorityColors, statusLabels } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onUpdate: (id: string, data: UpdateTaskInput) => Promise<Task | null>;
  onDelete: (id: string) => Promise<boolean>;
  compact?: boolean;
}

export function TaskCard({ task, onUpdate, onDelete, compact = false }: TaskCardProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [deleting, setDeleting] = useState(false);
  const colors = priorityColors[task.priority] || priorityColors.medium;

  const handleSave = async () => {
    if (title.trim() && title !== task.title) {
      await onUpdate(task.id, { title: title.trim() });
    }
    setEditing(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(task.id);
  };

  const handleStatusCycle = async () => {
    const cycle: TaskStatusType[] = ["todo", "in_progress", "done"];
    const idx = cycle.indexOf(task.status);
    const next = cycle[(idx + 1) % cycle.length];
    await onUpdate(task.id, { status: next });
  };

  const handlePriorityCycle = async () => {
    const cycle: TaskPriorityType[] = ["low", "medium", "high", "urgent"];
    const idx = cycle.indexOf(task.priority);
    const next = cycle[(idx + 1) % cycle.length];
    await onUpdate(task.id, { priority: next });
  };

  const dueDateStr = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";

  return (
    <div
      className={cn(
        "group relative rounded-lg border bg-white dark:bg-surface-dark-card",
        "border-gray-200 dark:border-gray-700",
        "transition-all duration-200",
        "hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/20",
        task.status === "done" && "opacity-60",
        deleting && "opacity-30 pointer-events-none",
        compact ? "p-3" : "p-4"
      )}
    >
      {/* Grip handle */}
      <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-40 transition-opacity cursor-grab">
        <GripVertical size={14} className="text-gray-400" />
      </div>

      <div className="pl-3">
        {/* Title row */}
        <div className="flex items-start gap-2">
          <button
            onClick={handleStatusCycle}
            className={cn(
              "mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 transition-colors",
              task.status === "done"
                ? "bg-brand-500 border-brand-500"
                : "border-gray-300 dark:border-gray-600 hover:border-brand-400"
            )}
            title={`Status: ${statusLabels[task.status]}`}
          >
            {task.status === "done" && (
              <Check size={12} className="text-white m-auto" />
            )}
          </button>

          {editing ? (
            <div className="flex-1 flex items-center gap-1">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") { setTitle(task.title); setEditing(false); }
                }}
                className={cn(
                  "flex-1 text-sm bg-transparent border-b border-brand-400",
                  "focus:outline-none dark:text-gray-100"
                )}
                autoFocus
              />
              <button onClick={handleSave} className="text-green-600 hover:text-green-700">
                <Check size={14} />
              </button>
              <button onClick={() => { setTitle(task.title); setEditing(false); }} className="text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            </div>
          ) : (
            <p
              className={cn(
                "flex-1 text-sm font-medium dark:text-gray-100",
                task.status === "done" && "line-through text-gray-400 dark:text-gray-500"
              )}
            >
              {task.title}
            </p>
          )}
        </div>

        {/* Description */}
        {task.description && !compact && (
          <p className="mt-1 pl-7 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Meta row */}
        <div className="mt-2 pl-7 flex items-center gap-2 flex-wrap">
          <button
            onClick={handlePriorityCycle}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
              colors.bg, colors.text
            )}
            title="Click to change priority"
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", colors.dot)} />
            {task.priority}
          </button>

          {dueDateStr && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs",
                isOverdue
                  ? "text-red-600 dark:text-red-400 font-medium"
                  : "text-gray-500 dark:text-gray-400"
              )}
            >
              <Calendar size={12} />
              {dueDateStr}
            </span>
          )}

          {task.tags?.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing(true)}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <Edit3 size={13} />
        </button>
        <button
          onClick={handleDelete}
          className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-600"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}
