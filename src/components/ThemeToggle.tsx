"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return <div className="w-9 h-9" />;
  }

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-lg",
        "border border-gray-200 dark:border-gray-700",
        "bg-white dark:bg-surface-dark-card",
        "text-gray-600 dark:text-gray-300",
        "hover:bg-gray-50 dark:hover:bg-surface-dark-elevated",
        "transition-colors duration-200",
        "focus:outline-none focus:ring-2 focus:ring-brand-500/40"
      )}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
