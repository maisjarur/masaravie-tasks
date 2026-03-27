"use client";

import { signIn } from "next-auth/react";
import { Github } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
      <div
        className={cn(
          "w-full max-w-sm mx-4 p-8 rounded-2xl shadow-xl",
          "bg-white dark:bg-surface-dark-card",
          "border border-gray-200 dark:border-gray-700"
        )}
      >
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-brand-500 mb-2">
            Masaravie Tasks
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Calm, focused task management
          </p>
        </div>

        <button
          onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
          className={cn(
            "w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl",
            "bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100",
            "text-white dark:text-gray-900",
            "font-medium text-sm transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          )}
        >
          <Github size={20} />
          Continue with GitHub
        </button>

        <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
          Your data stays secure with GitHub OAuth.
          <br />
          No password stored on our servers.
        </p>
      </div>
    </div>
  );
}
