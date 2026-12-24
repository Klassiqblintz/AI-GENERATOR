import { NextResponse } from "next/server";
import { getApiKeyFromEnv } from "@/lib/server/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    apiKeyConfigured: Boolean(getApiKeyFromEnv()),
    timestamp: new Date().toISOString(),
  });
}
