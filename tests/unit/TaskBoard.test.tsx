import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TaskBoard } from "@/components/TaskBoard";
import type { Task } from "@/types";

const now = new Date().toISOString();

const mockTasks: Task[] = [
  { id: "1", title: "Urgent Bug", description: null, status: "todo", priority: "urgent", dueDate: null, tags: [], createdAt: now, updatedAt: now },
  { id: "2", title: "High Feature", description: null, status: "in_progress", priority: "high", dueDate: null, tags: [], createdAt: now, updatedAt: now },
  { id: "3", title: "Medium Task", description: null, status: "todo", priority: "medium", dueDate: null, tags: [], createdAt: now, updatedAt: now },
  { id: "4", title: "Low Chore", description: null, status: "todo", priority: "low", dueDate: null, tags: [], createdAt: now, updatedAt: now },
  { id: "5", title: "Done Task", description: null, status: "done", priority: "medium", dueDate: null, tags: [], createdAt: now, updatedAt: now },
];

const mockUpdate = vi.fn().mockResolvedValue(null);
const mockDelete = vi.fn().mockResolvedValue(true);

describe("TaskBoard", () => {
  it("renders all four priority columns", () => {
    render(
      <TaskBoard tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Urgent")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Medium")).toBeInTheDocument();
    expect(screen.getByText("Low")).toBeInTheDocument();
  });

  it("places tasks in correct priority columns", () => {
    render(
      <TaskBoard tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Urgent Bug")).toBeInTheDocument();
    expect(screen.getByText("High Feature")).toBeInTheDocument();
    expect(screen.getByText("Medium Task")).toBeInTheDocument();
    expect(screen.getByText("Low Chore")).toBeInTheDocument();
  });

  it("shows completed tasks separately", () => {
    render(
      <TaskBoard tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText(/Completed/)).toBeInTheDocument();
    expect(screen.getByText("Done Task")).toBeInTheDocument();
  });

  it("shows task counts per column", () => {
    render(
      <TaskBoard tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    // Each column should show its count
    const counts = screen.getAllByText("1");
    expect(counts.length).toBeGreaterThanOrEqual(3); // urgent, high, low each have 1
  });

  it("shows empty state for columns with no tasks", () => {
    const singleTask: Task[] = [
      { id: "1", title: "Only One", description: null, status: "todo", priority: "urgent", dueDate: null, tags: [], createdAt: now, updatedAt: now },
    ];

    render(
      <TaskBoard tasks={singleTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("No high tasks")).toBeInTheDocument();
    expect(screen.getByText("No medium tasks")).toBeInTheDocument();
    expect(screen.getByText("No low tasks")).toBeInTheDocument();
  });
});
