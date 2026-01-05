import { headers } from "next/headers";
import { NextResponse } from "next/server";

// Rate limiting store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100; // 100 requests per minute

export function rateLimit(identifier: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    });
    return true;
  }

  if (record.count >= MAX_REQUESTS) {
    return false;
  }

  record.count++;
  return true;
}

export function getRateLimitIdentifier(req: Request): string {
  // In production, use IP address or user ID
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0] : "unknown";
  return ip;
}

// Middleware helper
export function withRateLimit(handler: Function) {
  return async (req: Request, ...args: any[]) => {
    const identifier = getRateLimitIdentifier(req);

    if (!rateLimit(identifier)) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
    }

    return handler(req, ...args);
  };
}
