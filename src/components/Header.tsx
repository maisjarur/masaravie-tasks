"use client";

import { signOut, useSession } from "next-auth/react";
import { Plus, LogOut, LayoutGrid, Calendar } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface HeaderProps {
  view: "board" | "calendar";
  onViewChange: (view: "board" | "calendar") => void;
  onNewTask: () => void;
}

export function Header({ view, onViewChange, onNewTask }: HeaderProps) {
  const { data: session } = useSession();

  return (
    <header
      className={cn(
        "flex items-center justify-between px-6 py-3",
        "border-b border-gray-200 dark:border-gray-700",
        "bg-white/80 dark:bg-surface-dark/80 backdrop-blur-sm"
      )}
    >
      {/* Left: Brand + view toggle */}
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-brand-500">
          Masaravie Tasks
        </h1>

        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden ml-4">
          <button
            onClick={() => onViewChange("board")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors",
              view === "board"
                ? "bg-brand-500 text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
            )}
          >
            <LayoutGrid size={14} />
            Board
          </button>
          <button
            onClick={() => onViewChange("calendar")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors",
              view === "calendar"
                ? "bg-brand-500 text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
            )}
          >
            <Calendar size={14} />
            Calendar
          </button>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={onNewTask}
          className={cn(
            "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium",
            "bg-brand-500 hover:bg-brand-600 text-white",
            "transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          )}
        >
          <Plus size={16} />
          New Task
        </button>

        <ThemeToggle />

        {session?.user && (
          <div className="flex items-center gap-2 ml-2">
            {session.user.image && (
              <img
                src={session.user.image}
                alt=""
                className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-600"
              />
            )}
            <button
              onClick={() => signOut()}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
