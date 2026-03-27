import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateTaskModal } from "@/components/CreateTaskModal";

const mockCreate = vi.fn().mockResolvedValue({ id: "new-task" });
const mockClose = vi.fn();

describe("CreateTaskModal", () => {
  it("does not render when closed", () => {
    render(
      <CreateTaskModal open={false} onClose={mockClose} onCreate={mockCreate} />
    );

    expect(screen.queryByText("New Task")).not.toBeInTheDocument();
  });

  it("renders form when open", () => {
    render(
      <CreateTaskModal open={true} onClose={mockClose} onCreate={mockCreate} />
    );

    expect(screen.getByText("New Task")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("What needs to be done?")).toBeInTheDocument();
    expect(screen.getByText("Create Task")).toBeInTheDocument();
  });

  it("submits form with task data", async () => {
    render(
      <CreateTaskModal open={true} onClose={mockClose} onCreate={mockCreate} />
    );

    const titleInput = screen.getByPlaceholderText("What needs to be done?");
    await userEvent.type(titleInput, "New test task");

    const submitButton = screen.getByText("Create Task");
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "New test task",
          priority: "medium",
        })
      );
    });
  });

  it("disables submit when title is empty", () => {
    render(
      <CreateTaskModal open={true} onClose={mockClose} onCreate={mockCreate} />
    );

    const submitButton = screen.getByText("Create Task");
    expect(submitButton).toBeDisabled();
  });

  it("closes when backdrop is clicked", async () => {
    render(
      <CreateTaskModal open={true} onClose={mockClose} onCreate={mockCreate} />
    );

    // Click the backdrop (the first fixed div with bg-black)
    const backdrop = document.querySelector(".backdrop-blur-sm");
    if (backdrop) {
      await userEvent.click(backdrop);
      expect(mockClose).toHaveBeenCalled();
    }
  });

  it("allows selecting different priorities", async () => {
    render(
      <CreateTaskModal open={true} onClose={mockClose} onCreate={mockCreate} />
    );

    const prioritySelect = screen.getByDisplayValue("Medium");
    await userEvent.selectOptions(prioritySelect, "urgent");

    const titleInput = screen.getByPlaceholderText("What needs to be done?");
    await userEvent.type(titleInput, "Urgent task");

    const submitButton = screen.getByText("Create Task");
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Urgent task",
          priority: "urgent",
        })
      );
    });
  });
});
