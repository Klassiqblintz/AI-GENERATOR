import { NextResponse } from "next/server";
import { getApiKeyFromEnv } from "@/lib/server/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIMEOUT_MS = 12_000;

function normalizeBase(url: string) {
  return url.trim().replace(/\/+$/, "");
}

function isHttpUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let body: { baseUrl?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const baseUrl = body.baseUrl?.trim() ?? "";
  if (!baseUrl) {
    return NextResponse.json(
      { error: "Base URL is required." },
      { status: 400 }
    );
  }
  if (!isHttpUrl(baseUrl)) {
    return NextResponse.json(
      { error: "Base URL must be a valid http:// or https:// URL." },
      { status: 400 }
    );
  }

  const apiKey = getApiKeyFromEnv();
  if (!apiKey) {
    return NextResponse.json(
      {
        state: "server-unavailable",
        message:
          "No API key configured on the local server. Set QWEN_API_KEY in .env.local and restart.",
      },
      { status: 200 }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${normalizeBase(baseUrl)}/health`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json(
        {
          state: "auth-failed",
          message: "Authentication failed. Check the API key in .env.local.",
        },
        { status: 200 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          state: "server-unavailable",
          message: `Remote server responded with HTTP ${res.status}.`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { state: "connected", message: "Remote server is healthy." },
      { status: 200 }
    );
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        state: "server-unavailable",
        message: aborted
          ? "Connection timed out after 12 seconds."
          : "Could not reach the remote server. Check the tunnel URL.",
      },
      { status: 200 }
    );
  } finally {
    clearTimeout(timer);
  }
}
