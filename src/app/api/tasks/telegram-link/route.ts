import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import crypto from "crypto";

// GET /api/tasks/telegram-link — Generate a Telegram deep link for account linking
export async function GET() {
  try {
    const session = await requireAuth();
    const userId = session.user.id;

    // Create HMAC token for secure linking
    const hmac = crypto
      .createHmac("sha256", process.env.NEXTAUTH_SECRET!)
      .update(userId)
      .digest("hex")
      .slice(0, 16);

    const token = `${userId}_${hmac}`;
    const botUsername = process.env.TELEGRAM_BOT_TOKEN
      ? "your_bot_username" // Replace with actual bot username
      : null;

    if (!botUsername) {
      return NextResponse.json(
        { error: "Telegram bot not configured" },
        { status: 503 }
      );
    }

    const deepLink = `https://t.me/${botUsername}?start=${token}`;

    return NextResponse.json({ deepLink });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
