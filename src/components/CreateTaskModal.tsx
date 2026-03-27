"use client";

import { useState, type FormEvent } from "react";
import { X, Plus } from "lucide-react";
import type { CreateTaskInput, TaskPriorityType } from "@/types";
import { cn } from "@/lib/utils";

interface CreateTaskModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreateTaskInput) => Promise<unknown>;
}

export function CreateTaskModal({ open, onClose, onCreate }: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriorityType>("medium");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await onCreate({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
    });
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "relative z-10 w-full max-w-md mx-4 rounded-xl shadow-2xl",
          "bg-white dark:bg-surface-dark-card",
          "border border-gray-200 dark:border-gray-700"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold dark:text-white">New Task</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className={cn(
                "w-full px-3 py-2 rounded-lg border text-sm",
                "border-gray-200 dark:border-gray-600",
                "bg-white dark:bg-surface-dark",
                "dark:text-white placeholder:text-gray-400",
                "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-400"
              )}
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Add details..."
              className={cn(
                "w-full px-3 py-2 rounded-lg border text-sm resize-none",
                "border-gray-200 dark:border-gray-600",
                "bg-white dark:bg-surface-dark",
                "dark:text-white placeholder:text-gray-400",
                "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-400"
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriorityType)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border text-sm",
                  "border-gray-200 dark:border-gray-600",
                  "bg-white dark:bg-surface-dark dark:text-white",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                )}
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Due date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border text-sm",
                  "border-gray-200 dark:border-gray-600",
                  "bg-white dark:bg-surface-dark dark:text-white",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                )}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!title.trim() || submitting}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg",
              "bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm",
              "transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
              "focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            )}
          >
            <Plus size={16} />
            {submitting ? "Creating..." : "Create Task"}
          </button>
        </form>
      </div>
    </div>
  );
}
