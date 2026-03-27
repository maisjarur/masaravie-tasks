import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimitTelegram } from "@/lib/rate-limit";
import crypto from "crypto";

interface TelegramUpdate {
  message?: {
    from?: { id: number; first_name?: string };
    text?: string;
    chat?: { id: number };
  };
}

// Verify the webhook request is from Telegram
function verifyTelegramWebhook(req: NextRequest): boolean {
  const secret = req.headers.get("x-telegram-bot-api-secret-token");
  return secret === process.env.TELEGRAM_WEBHOOK_SECRET;
}

// Parse task from Telegram message: "/task Buy groceries #high @tomorrow"
function parseTaskMessage(text: string): {
  title: string;
  priority: string;
  dueDate: Date | null;
} | null {
  if (!text.startsWith("/task ")) return null;

  let content = text.slice(6).trim();
  if (!content) return null;

  // Extract priority from hashtag
  let priority = "medium";
  const priorityMatch = content.match(/#(urgent|high|medium|low)/i);
  if (priorityMatch) {
    priority = priorityMatch[1].toLowerCase();
    content = content.replace(priorityMatch[0], "").trim();
  }

  // Extract relative due date
  let dueDate: Date | null = null;
  const dateMatch = content.match(/@(today|tomorrow|next\s*week)/i);
  if (dateMatch) {
    const now = new Date();
    switch (dateMatch[1].toLowerCase()) {
      case "today":
        dueDate = now;
        break;
      case "tomorrow":
        dueDate = new Date(now.setDate(now.getDate() + 1));
        break;
      case "next week":
      case "nextweek":
        dueDate = new Date(now.setDate(now.getDate() + 7));
        break;
    }
    content = content.replace(dateMatch[0], "").trim();
  }

  return { title: content, priority, dueDate };
}

async function sendTelegramMessage(chatId: number, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
  });
}

// POST /api/telegram/webhook
export async function POST(req: NextRequest) {
  try {
    // Verify webhook authenticity
    if (!verifyTelegramWebhook(req)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const update: TelegramUpdate = await req.json();
    const message = update.message;
    if (!message?.text || !message.from || !message.chat) {
      return NextResponse.json({ ok: true });
    }

    const telegramId = String(message.from.id);
    const chatId = message.chat.id;

    // Rate-limit by Telegram user
    const rateLimited = await rateLimitTelegram(telegramId);
    if (rateLimited) return rateLimited;

    // Handle /start — link Telegram account
    if (message.text.startsWith("/start")) {
      const linkToken = message.text.split(" ")[1];
      if (linkToken) {
        // Token format: userId_hmac
        const [userId, hmac] = linkToken.split("_");
        const expected = crypto
          .createHmac("sha256", process.env.NEXTAUTH_SECRET!)
          .update(userId)
          .digest("hex")
          .slice(0, 16);

        if (hmac === expected) {
          await prisma.user.update({
            where: { id: userId },
            data: { telegramId },
          });
          await sendTelegramMessage(
            chatId,
            "✅ Account linked! Use `/task Your task title` to add tasks.\n\nOptions:\n• `#urgent` `#high` `#medium` `#low` — set priority\n• `@today` `@tomorrow` `@next week` — set due date"
          );
          return NextResponse.json({ ok: true });
        }
      }
      await sendTelegramMessage(
        chatId,
        "👋 Welcome! Link your account from the Masaravie Tasks app settings to get started."
      );
      return NextResponse.json({ ok: true });
    }

    // Handle /task — create a task
    const taskData = parseTaskMessage(message.text);
    if (!taskData) {
      return NextResponse.json({ ok: true });
    }

    // Find user by Telegram ID
    const user = await prisma.user.findUnique({
      where: { telegramId },
    });

    if (!user) {
      await sendTelegramMessage(
        chatId,
        "⚠️ Your Telegram isn't linked yet. Link it from the Masaravie Tasks app settings."
      );
      return NextResponse.json({ ok: true });
    }

    // Create the task
    const task = await prisma.task.create({
      data: {
        title: taskData.title,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        status: "todo",
        userId: user.id,
      },
    });

    const priorityEmoji: Record<string, string> = {
      urgent: "🔴",
      high: "🟠",
      medium: "🟡",
      low: "🟢",
    };

    await sendTelegramMessage(
      chatId,
      `✅ Task created!\n\n*${task.title}*\n${priorityEmoji[task.priority] || "🟡"} ${task.priority}${task.dueDate ? `\n📅 ${task.dueDate.toLocaleDateString()}` : ""}`
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: true }); // Always return 200 to Telegram
  }
}
