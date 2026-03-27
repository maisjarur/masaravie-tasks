import { vi } from "vitest";

// Mock Prisma client for integration tests
vi.mock("@/lib/prisma", () => {
  const mockTasks = new Map<string, Record<string, unknown>>();
  let taskCounter = 0;

  return {
    prisma: {
      task: {
        findMany: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
          const tasks = Array.from(mockTasks.values());
          return tasks.filter((t) => {
            if (where?.userId && t.userId !== where.userId) return false;
            if (where?.status && t.status !== where.status) return false;
            if (where?.priority && t.priority !== where.priority) return false;
            return true;
          });
        }),
        findFirst: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
          return Array.from(mockTasks.values()).find(
            (t) => t.id === where.id && t.userId === where.userId
          ) || null;
        }),
        create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const id = `task-${++taskCounter}`;
          const task = {
            id,
            ...data,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          mockTasks.set(id, task);
          return task;
        }),
        update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const task = mockTasks.get(where.id);
          if (!task) throw new Error("Not found");
          const updated = { ...task, ...data, updatedAt: new Date() };
          mockTasks.set(where.id, updated);
          return updated;
        }),
        delete: vi.fn(async ({ where }: { where: { id: string } }) => {
          mockTasks.delete(where.id);
          return {};
        }),
      },
      user: {
        findUnique: vi.fn(async () => null),
        update: vi.fn(async () => ({})),
      },
    },
    __mockTasks: mockTasks,
    __resetMocks: () => {
      mockTasks.clear();
      taskCounter = 0;
    },
  };
});

// Mock NextAuth
vi.mock("@/lib/auth", () => ({
  authOptions: {},
  getAuthSession: vi.fn(async () => ({
    user: { id: "test-user", name: "Test", email: "test@test.com" },
  })),
  requireAuth: vi.fn(async () => ({
    user: { id: "test-user", name: "Test", email: "test@test.com" },
  })),
}));
