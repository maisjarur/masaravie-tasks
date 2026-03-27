"use client";

import { useState, useMemo } from "react";
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isSameDay,
  isSameMonth,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Task, CalendarView as CalendarViewType, UpdateTaskInput } from "@/types";
import { cn, priorityColors } from "@/lib/utils";

interface CalendarViewProps {
  tasks: Task[];
  onUpdate: (id: string, data: UpdateTaskInput) => Promise<Task | null>;
  onDelete: (id: string) => Promise<boolean>;
}

export function CalendarView({ tasks, onUpdate }: CalendarViewProps) {
  const [viewType, setViewType] = useState<CalendarViewType>("month");
  const [currentDate, setCurrentDate] = useState(new Date());

  const days = useMemo(() => {
    if (viewType === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end });
    }
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentDate, viewType]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((task) => {
      if (task.dueDate) {
        const key = format(new Date(task.dueDate), "yyyy-MM-dd");
        const existing = map.get(key) || [];
        existing.push(task);
        map.set(key, existing);
      }
    });
    return map;
  }, [tasks]);

  const navigate = (direction: -1 | 1) => {
    if (viewType === "week") {
      setCurrentDate(direction === 1 ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
    } else {
      setCurrentDate(direction === 1 ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
    }
  };

  const handleStatusToggle = async (task: Task) => {
    const next = task.status === "done" ? "todo" : "done";
    await onUpdate(task.id, { status: next });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Calendar header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold dark:text-white">
            {viewType === "week"
              ? `Week of ${format(days[0], "MMM d")}`
              : format(currentDate, "MMMM yyyy")}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30"
            >
              Today
            </button>
            <button
              onClick={() => navigate(1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* View toggle */}
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {(["week", "month"] as CalendarViewType[]).map((v) => (
            <button
              key={v}
              onClick={() => setViewType(v)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium transition-colors",
                viewType === v
                  ? "bg-brand-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
              )}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-px mb-1">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div
        className={cn(
          "flex-1 grid grid-cols-7 gap-px rounded-xl overflow-hidden",
          "border border-gray-200 dark:border-gray-700",
          "bg-gray-200 dark:bg-gray-700"
        )}
      >
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const dayTasks = tasksByDate.get(key) || [];
          const inMonth = isSameMonth(day, currentDate);

          return (
            <div
              key={key}
              className={cn(
                "flex flex-col bg-white dark:bg-surface-dark-card",
                viewType === "week" ? "min-h-[300px]" : "min-h-[100px]",
                !inMonth && viewType === "month" && "opacity-40"
              )}
            >
              {/* Day number */}
              <div className="px-2 pt-1.5 pb-0.5">
                <span
                  className={cn(
                    "inline-flex items-center justify-center text-xs",
                    isToday(day)
                      ? "w-6 h-6 rounded-full bg-brand-500 text-white font-semibold"
                      : "text-gray-600 dark:text-gray-400 font-medium"
                  )}
                >
                  {format(day, "d")}
                </span>
              </div>

              {/* Tasks for this day */}
              <div className="flex-1 overflow-y-auto px-1 pb-1 space-y-0.5">
                {dayTasks.map((task) => {
                  const colors = priorityColors[task.priority];
                  return (
                    <button
                      key={task.id}
                      onClick={() => handleStatusToggle(task)}
                      className={cn(
                        "w-full text-left px-1.5 py-0.5 rounded text-xs truncate transition-colors",
                        colors.bg,
                        colors.text,
                        task.status === "done" && "line-through opacity-60"
                      )}
                      title={`${task.title} (${task.priority})`}
                    >
                      {task.title}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
