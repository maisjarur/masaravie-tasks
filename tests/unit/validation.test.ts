import { describe, it, expect } from "vitest";
import { createTaskSchema, updateTaskSchema } from "@/types";

describe("createTaskSchema", () => {
  it("accepts valid task input", () => {
    const result = createTaskSchema.safeParse({
      title: "Test Task",
      priority: "high",
      status: "todo",
    });
    expect(result.success).toBe(true);
  });

  it("requires title", () => {
    const result = createTaskSchema.safeParse({
      priority: "high",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty title", () => {
    const result = createTaskSchema.safeParse({
      title: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects title over 200 chars", () => {
    const result = createTaskSchema.safeParse({
      title: "a".repeat(201),
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid priority", () => {
    const result = createTaskSchema.safeParse({
      title: "Test",
      priority: "critical", // invalid
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid status", () => {
    const result = createTaskSchema.safeParse({
      title: "Test",
      status: "blocked", // invalid
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional fields", () => {
    const result = createTaskSchema.safeParse({
      title: "Test",
      description: "Some description",
      tags: ["work", "dev"],
      dueDate: "2026-04-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("rejects description over 2000 chars", () => {
    const result = createTaskSchema.safeParse({
      title: "Test",
      description: "x".repeat(2001),
    });
    expect(result.success).toBe(false);
  });

  it("rejects more than 10 tags", () => {
    const result = createTaskSchema.safeParse({
      title: "Test",
      tags: Array.from({ length: 11 }, (_, i) => `tag${i}`),
    });
    expect(result.success).toBe(false);
  });

  it("defaults status to 'todo'", () => {
    const result = createTaskSchema.parse({ title: "Test" });
    expect(result.status).toBe("todo");
  });

  it("defaults priority to 'medium'", () => {
    const result = createTaskSchema.parse({ title: "Test" });
    expect(result.priority).toBe("medium");
  });
});

describe("updateTaskSchema", () => {
  it("allows partial updates", () => {
    const result = updateTaskSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(true);
  });

  it("allows empty object", () => {
    const result = updateTaskSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("still validates field constraints", () => {
    const result = updateTaskSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });
});
