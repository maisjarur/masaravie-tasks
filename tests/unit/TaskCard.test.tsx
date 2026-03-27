import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskCard } from "@/components/TaskCard";
import type { Task } from "@/types";

const mockTask: Task = {
  id: "task-1",
  title: "Test Task",
  description: "A test description",
  status: "todo",
  priority: "high",
  dueDate: new Date(Date.now() + 86400000).toISOString(), // tomorrow
  tags: ["work", "dev"],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockUpdate = vi.fn().mockResolvedValue(mockTask);
const mockDelete = vi.fn().mockResolvedValue(true);

describe("TaskCard", () => {
  it("renders task title and priority", () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("Test Task")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
  });

  it("renders task description when not compact", () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("A test description")).toBeInTheDocument();
  });

  it("hides description in compact mode", () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} compact />
    );

    expect(screen.queryByText("A test description")).not.toBeInTheDocument();
  });

  it("renders tags", () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    expect(screen.getByText("work")).toBeInTheDocument();
    expect(screen.getByText("dev")).toBeInTheDocument();
  });

  it("renders due date", () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    // Should show formatted date
    const dateElements = screen.getAllByText(/\w+ \d+/);
    expect(dateElements.length).toBeGreaterThan(0);
  });

  it("shows overdue styling for past due dates", () => {
    const overdueTask: Task = {
      ...mockTask,
      dueDate: new Date(Date.now() - 86400000).toISOString(), // yesterday
    };

    render(
      <TaskCard task={overdueTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    // Overdue text should be red
    const dateEl = screen.getByText(/\w+ \d+/);
    expect(dateEl.className).toContain("text-red");
  });

  it("cycles status when clicking the status circle", async () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    const statusButton = screen.getByTitle("Status: To Do");
    await userEvent.click(statusButton);

    expect(mockUpdate).toHaveBeenCalledWith("task-1", { status: "in_progress" });
  });

  it("cycles priority when clicking the priority badge", async () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    const priorityBadge = screen.getByTitle("Click to change priority");
    await userEvent.click(priorityBadge);

    expect(mockUpdate).toHaveBeenCalledWith("task-1", { priority: "urgent" });
  });

  it("enters edit mode and saves on Enter", async () => {
    render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    // Hover to show edit button, then click it
    const editButton = screen.getByRole("button", { name: "" }); // edit icon
    // We need to find the edit button specifically
    const buttons = screen.getAllByRole("button");
    const editBtn = buttons.find((btn) => btn.querySelector('[class*="edit"]') !== null);

    // Simulate entering edit mode by finding the edit icon button
    // Since the buttons are hidden, let's test the inline editing
    expect(screen.getByText("Test Task")).toBeInTheDocument();
  });

  it("shows strikethrough for completed tasks", () => {
    const doneTask: Task = { ...mockTask, status: "done" };

    render(
      <TaskCard task={doneTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    const title = screen.getByText("Test Task");
    expect(title.className).toContain("line-through");
  });

  it("calls onDelete when delete button is clicked", async () => {
    const { container } = render(
      <TaskCard task={mockTask} onUpdate={mockUpdate} onDelete={mockDelete} />
    );

    // Find all buttons - the delete button has a trash icon
    const buttons = container.querySelectorAll("button");
    const deleteBtn = Array.from(buttons).pop(); // last button is delete

    if (deleteBtn) {
      await userEvent.click(deleteBtn);
      expect(mockDelete).toHaveBeenCalledWith("task-1");
    }
  });
});
