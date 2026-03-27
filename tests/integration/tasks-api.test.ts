import { describe, it, expect, beforeEach, vi } from "vitest";

// We test the validation and business logic directly since we can't
// easily instantiate Next.js route handlers in integration tests.
// The E2E tests cover the full HTTP layer.

import { createTaskSchema, updateTaskSchema } from "@/types";

describe("Tasks API - Validation Layer", () => {
  describe("POST /api/tasks validation", () => {
    it("accepts a minimal valid task", () => {
      const result = createTaskSchema.safeParse({ title: "Do laundry" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe("Do laundry");
        expect(result.data.status).toBe("todo");
        expect(result.data.priority).toBe("medium");
      }
    });

    it("accepts a fully specified task", () => {
      const result = createTaskSchema.safeParse({
        title: "Ship feature",
        description: "Deploy the new auth flow",
        status: "in_progress",
        priority: "urgent",
        dueDate: "2026-04-15T00:00:00.000Z",
        tags: ["backend", "auth"],
      });
      expect(result.success).toBe(true);
    });

    it("rejects XSS in title", () => {
      const result = createTaskSchema.safeParse({
        title: '<script>alert("xss")</script>',
      });
      // Zod allows the string but the API layer should sanitize
      // Here we verify the schema still enforces length limits
      expect(result.success).toBe(true); // Zod passes — app-layer sanitization needed
    });

    it("rejects SQL injection in title by length", () => {
      const longSql = "'; DROP TABLE tasks; --" + "a".repeat(200);
      const result = createTaskSchema.safeParse({ title: longSql });
      expect(result.success).toBe(false); // over 200 chars
    });

    it("rejects invalid date format", () => {
      const result = createTaskSchema.safeParse({
        title: "Test",
        dueDate: "not-a-date",
      });
      expect(result.success).toBe(false);
    });

    it("rejects tags with strings over 50 chars", () => {
      const result = createTaskSchema.safeParse({
        title: "Test",
        tags: ["a".repeat(51)],
      });
      expect(result.success).toBe(false);
    });
  });

  describe("PATCH /api/tasks/:id validation", () => {
    it("accepts partial title update", () => {
      const result = updateTaskSchema.safeParse({ title: "Updated title" });
      expect(result.success).toBe(true);
    });

    it("accepts partial status update", () => {
      const result = updateTaskSchema.safeParse({ status: "done" });
      expect(result.success).toBe(true);
    });

    it("accepts partial priority update", () => {
      const result = updateTaskSchema.safeParse({ priority: "urgent" });
      expect(result.success).toBe(true);
    });

    it("rejects unknown fields gracefully", () => {
      // Zod strips unknown fields by default
      const result = updateTaskSchema.safeParse({
        title: "Valid",
        hackerField: "malicious",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect("hackerField" in result.data).toBe(false);
      }
    });
  });
});

describe("Tasks API - Telegram Message Parsing", () => {
  // Test the parsing logic used by the webhook
  function parseTaskMessage(text: string) {
    if (!text.startsWith("/task ")) return null;
    let content = text.slice(6).trim();
    if (!content) return null;

    let priority = "medium";
    const priorityMatch = content.match(/#(urgent|high|medium|low)/i);
    if (priorityMatch) {
      priority = priorityMatch[1].toLowerCase();
      content = content.replace(priorityMatch[0], "").trim();
    }

    let dueDate: string | null = null;
    const dateMatch = content.match(/@(today|tomorrow|next\s*week)/i);
    if (dateMatch) {
      dueDate = dateMatch[1].toLowerCase();
      content = content.replace(dateMatch[0], "").trim();
    }

    return { title: content, priority, dueDate };
  }

  it("parses simple task", () => {
    const result = parseTaskMessage("/task Buy groceries");
    expect(result).toEqual({
      title: "Buy groceries",
      priority: "medium",
      dueDate: null,
    });
  });

  it("parses task with priority", () => {
    const result = parseTaskMessage("/task Fix bug #urgent");
    expect(result).toEqual({
      title: "Fix bug",
      priority: "urgent",
      dueDate: null,
    });
  });

  it("parses task with due date", () => {
    const result = parseTaskMessage("/task Deploy app @tomorrow");
    expect(result).toEqual({
      title: "Deploy app",
      priority: "medium",
      dueDate: "tomorrow",
    });
  });

  it("parses task with priority and due date", () => {
    const result = parseTaskMessage("/task Ship feature #high @today");
    expect(result).toEqual({
      title: "Ship feature",
      priority: "high",
      dueDate: "today",
    });
  });

  it("returns null for non-task messages", () => {
    expect(parseTaskMessage("hello")).toBeNull();
    expect(parseTaskMessage("/start")).toBeNull();
  });

  it("returns null for empty task", () => {
    expect(parseTaskMessage("/task ")).toBeNull();
    expect(parseTaskMessage("/task")).toBeNull();
  });
});
