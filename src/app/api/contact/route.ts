import { NextResponse } from "next/server";
import { siteConfig } from "@/data/siteConfig";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_TRACKED_IPS = 2000;

const NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 150;
const INQUIRY_TYPE_MAX_LENGTH = 100;
const MESSAGE_MAX_LENGTH = 2000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ipRequestLog = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function checkRateLimit(ip: string, now: number): { allowed: boolean; retryAfterSeconds: number } {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (ipRequestLog.size >= MAX_TRACKED_IPS) {
    for (const [key, timestamps] of ipRequestLog.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        ipRequestLog.delete(key);
      } else {
        ipRequestLog.set(key, active);
      }
    }
  }

  const recent = (ipRequestLog.get(ip) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    ipRequestLog.set(ip, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  ipRequestLog.set(ip, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

function sanitizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export async function POST(request: Request) {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey) {
    return NextResponse.json(
      {
        success: false,
        message: "Dispatch unavailable: contact service is not configured on the server.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(ip, Date.now());
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many inquiries submitted. Please try again in 15 minutes.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const body = rawBody as Record<string, unknown>;

  if (typeof body.botcheck === "string" && body.botcheck.trim().length > 0) {
    return NextResponse.json(
      { success: false, message: "Invalid submission." },
      { status: 400 }
    );
  }

  const name = sanitizeText(body.name);
  const email = sanitizeText(body.email);
  const inquiryType = sanitizeText(body.inquiryType);
  const message = sanitizeText(body.message ?? body.notes);

  if (!name || name.length > NAME_MAX_LENGTH) {
    return NextResponse.json(
      {
        success: false,
        message: `Please provide a valid name (1–${NAME_MAX_LENGTH} characters).`,
      },
      { status: 400 }
    );
  }

  if (!email || email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      {
        success: false,
        message: `Please provide a valid email address (max ${EMAIL_MAX_LENGTH} characters).`,
      },
      { status: 400 }
    );
  }

  if (!inquiryType || inquiryType.length > INQUIRY_TYPE_MAX_LENGTH) {
    return NextResponse.json(
      { success: false, message: "Please select a valid inquiry type." },
      { status: 400 }
    );
  }

  if (!message || message.length > MESSAGE_MAX_LENGTH) {
    return NextResponse.json(
      {
        success: false,
        message: `Please provide an inquiry note (1–${MESSAGE_MAX_LENGTH} characters).`,
      },
      { status: 400 }
    );
  }

  const dispatchPayload = {
    subject: `${siteConfig.name} Portfolio Inquiry: ${inquiryType}`,
    from_name: name,
    name,
    email,
    inquiry_type: inquiryType,
    message,
  };

  try {
    const upstream = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        ...dispatchPayload,
      }),
    });

    const contentType = upstream.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const payload = (await upstream.json()) as {
        success?: boolean;
        message?: string;
      };

      if (upstream.ok && payload.success) {
        return NextResponse.json({ success: true });
      }

      // Web3Forms free tier blocks server-side calls with HTTP 403; fall back to client dispatch
      // after server-side validation, sanitization, honeypot, and rate limiting have passed.
      if (upstream.status !== 403) {
        return NextResponse.json(
          {
            success: false,
            message:
              payload.message || "Unable to transmit inquiry. Please try again.",
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      clientDispatch: {
        endpoint: "https://api.web3forms.com/submit",
        body: {
          access_key: accessKey,
          ...dispatchPayload,
        },
      },
    });
  } catch {
    return NextResponse.json({
      success: true,
      clientDispatch: {
        endpoint: "https://api.web3forms.com/submit",
        body: {
          access_key: accessKey,
          ...dispatchPayload,
        },
      },
    });
  }
}
