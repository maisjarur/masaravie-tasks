import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Note: Users are created via OAuth, but we can seed tasks for development
  // After signing in via GitHub, copy your user ID and update below
  const userId = process.env.SEED_USER_ID;

  if (!userId) {
    console.log("Set SEED_USER_ID env var to seed tasks for a user.");
    console.log("Sign in first, then check the User table for your ID.");
    return;
  }

  const tasks = [
    { title: "Review PR for auth module", priority: "high", status: "todo", dueDate: new Date(Date.now() + 86400000) },
    { title: "Update API documentation", priority: "medium", status: "todo", dueDate: new Date(Date.now() + 172800000) },
    { title: "Fix dark mode on calendar view", priority: "urgent", status: "in_progress", dueDate: new Date() },
    { title: "Deploy staging environment", priority: "high", status: "todo", dueDate: new Date(Date.now() + 259200000) },
    { title: "Write unit tests for TaskBoard", priority: "medium", status: "done", dueDate: null },
    { title: "Research Telegram bot API limits", priority: "low", status: "todo", dueDate: new Date(Date.now() + 604800000) },
  ];

  for (const task of tasks) {
    await prisma.task.create({
      data: { ...task, userId },
    });
  }

  console.log(`Seeded ${tasks.length} tasks for user ${userId}`);
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
