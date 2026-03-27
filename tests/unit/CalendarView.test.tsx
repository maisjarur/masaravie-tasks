import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CalendarView } from "@/components/CalendarView";
import type { Task } from "@/types";

const today = new Date();
const todayISO = today.toISOString();

const mockTasks: Task[] = [
  {
    id: "task-1",
    title: "Today's Task",
    description: null,
    status: "todo",
    priority: "high",
    dueDate: todayISO,
    tags: [],
    createdAt: todayISO,
    updatedAt: todayISO,
  },
  {
    id: "task-2",
    title: "No Date Task",
    description: null,
    status: "todo",
    priority: "low",
    dueDate: null,
    tags: [],
    createdAt: todayISO,
    updatedAt: todayISO,
  },
];

const mockUpdate = vi.fn().mockResolvedValue(null);
const mockDelete = vi.fn().mockResolvedValue(true);

describe("CalendarView", () => {
  it("renders day headers (Mon-Sun)", () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Mon")).toBeInTheDocument();
    expect(screen.getByText("Tue")).toBeInTheDocument();
    expect(screen.getByText("Wed")).toBeInTheDocument();
    expect(screen.getByText("Thu")).toBeInTheDocument();
    expect(screen.getByText("Fri")).toBeInTheDocument();
    expect(screen.getByText("Sat")).toBeInTheDocument();
    expect(screen.getByText("Sun")).toBeInTheDocument();
  });

  it("renders the current month by default", () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    const monthName = today.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
    expect(screen.getByText(monthName)).toBeInTheDocument();
  });

  it("shows tasks on their due date", () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Today's Task")).toBeInTheDocument();
  });

  it("does not show tasks without due dates", () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.queryByText("No Date Task")).not.toBeInTheDocument();
  });

  it("has Week and Month view toggles", () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Week")).toBeInTheDocument();
    expect(screen.getByText("Month")).toBeInTheDocument();
  });

  it("switches to week view when clicked", async () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    const weekButton = screen.getByText("Week");
    await userEvent.click(weekButton);

    // Should show "Week of..." header
    expect(screen.getByText(/Week of/)).toBeInTheDocument();
  });

  it("has Today button for navigation", () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Today")).toBeInTheDocument();
  });

  it("toggles task status when clicking a calendar task", async () => {
    render(
      <CalendarView tasks={mockTasks} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    const taskButton = screen.getByText("Today's Task");
    await userEvent.click(taskButton);

    expect(mockUpdate).toHaveBeenCalledWith("task-1", { status: "done" });
  });
});
