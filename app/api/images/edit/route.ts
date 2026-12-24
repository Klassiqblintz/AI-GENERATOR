import { NextResponse } from "next/server";
import { dataUrlToFile, getApiKeyFromEnv } from "@/lib/server/config";
import type { NextRequest } from "next/server";

const MAX_SIZE = 20 * 1024 * 1024;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseRemoteResponse(resp: Response): Promise<string | null> {
  return new Promise((resolve) => {
    const contentType = resp.headers.get("content-type") ?? "";
    // If the server returns an image binary
    if (contentType.startsWith("image/")) {
      resp.blob().then((blob) => {
        blob.arrayBuffer().then((ab) => {
          const u8 = new Uint8Array(ab);
          const text = u8.reduce(
            (str: string, byte: number) => str + String.fromCharCode(byte),
            ""
          );
          const b64 = btoa(text);
          resolve(`data:${contentType};base64,${b64}`);
        });
      });
    } else {
      // Try JSON
      resp.json().then((data) => {
        if (typeof data === "object" && data !== null) {
          const candidates = [
            "image_base64",
            "base64",
            "image",
            "data",
            "result",
            "output",
          ];
          for (const key of candidates) {
            if (key in data) {
              const val = (data as any)[key];
              if (
                typeof val === "string" &&
                val.startsWith("data:") &&
                val.includes("base64")
              ) {
                resolve(val);
                return;
              }
              if (
                typeof val === "string" &&
                /^[A-Za-z0-9+/=]{20,}?$/.test(val)
              ) {
                // Looks like base64 string
                const mime = contentType || "image";
                resolve(`data:${mime};base64,${val}`);
                return;
              }
            }
          }
        }
        resolve(null);
      });
    }
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, prompt, baseUrl } = body;

    // Validate required fields
    if (!imageBase64) {
      return NextResponse.json(
        { error: "Image is required" },
        { status: 400 }
      );
    }
    if (!prompt) {
      return NextResponse.json(
        { error: "Editing prompt is required" },
        { status: 400 }
      );
    }
    if (!baseUrl) {
      return NextResponse.json(
        { error: "Base URL is required" },
        { status: 400 }
      );
    }

    // Validate baseUrl format
    let url = baseUrl.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    url = url.replace(/\/+$/, "");

    // Validate image size (data URL size check)
    const headerPart = imageBase64.split(",")[0] || "";
    const sizeMatch = headerPart.match(/data:([^;]+);base64/);
    let byteCount = 0;
    if (sizeMatch) {
      const b64Part = imageBase64.split(",")[1] || "";
      byteCount = Math.ceil((b64Part.length * 3) / 4);
    }
    if (byteCount > MAX_SIZE) {
      return NextResponse.json(
        { error: `Image too large. Maximum ${MAX_SIZE / (1024 * 1024)}MB allowed.` },
        { status: 400 }
      );
    }

    // Use API key from environment - never from client request
    const apiKey = getApiKeyFromEnv();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Server not configured. Please set QWEN_API_KEY environment variable.",
        },
        { status: 500 }
      );
    }

    // Prepare FormData for remote Kaggle API
    let file: File;
    try {
      file = dataUrlToFile(imageBase64, "upload.png");
    } catch (err) {
      return NextResponse.json(
        { error: `Failed to parse image: ${(err as Error).message}` },
        { status: 400 }
      );
    }

    const form = new FormData();
    form.append("image", file, "upload.png");
    form.append("prompt", prompt);

    // Forward to remote Kaggle API
    const controller = new AbortController();
    const timeoutMs = 300_000; // 5 minutes for image generation
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const remoteUrl = `${url}/v1/images/edits`;
      const res = await fetch(remoteUrl, {
        method: "POST",
        body: form,
        headers: {
          // Do NOT set Content-Type; let Node set multipart boundary automatically
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      const resultText = await parseRemoteResponse(res);

      if (resultText) {
        return NextResponse.json({ imageBase64: resultText });
      }

      // If response wasn't parseable, return raw status + body preview
      const bodyText = await res.text().catch(() => "");
      return NextResponse.json(
        {
          error: `Generation failed (${res.status}).`,
          detail: bodyText.substring(0, 200),
        },
        { status: res.status }
      );
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      if (aborted) {
        return NextResponse.json(
          { error: "Generation timed out after 5 minutes." },
          { status: 408 }
        );
      }
      return NextResponse.json(
        { error: (err as Error).message ?? "Unexpected error during generation." },
        { status: 502 }
      );
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
