import { RateLimiterMemory } from "rate-limiter-flexible";
import { NextResponse } from "next/server";

const rateLimiter = new RateLimiterMemory({
  points: 60,     // requests
  duration: 60,   // per 60 seconds
});

const telegramRateLimiter = new RateLimiterMemory({
  points: 30,
  duration: 60,
});

export async function rateLimit(identifier: string): Promise<NextResponse | null> {
  try {
    await rateLimiter.consume(identifier);
    return null;
  } catch {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 }
    );
  }
}

export async function rateLimitTelegram(identifier: string): Promise<NextResponse | null> {
  try {
    await telegramRateLimiter.consume(identifier);
    return null;
  } catch {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 }
    );
  }
}
