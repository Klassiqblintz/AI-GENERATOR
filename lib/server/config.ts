import { promises as fs } from "fs";
import path from "path";

const ENV_PATH = path.join(process.cwd(), ".env.local");

export async function readEnvFile(): Promise<Record<string, string>> {
  try {
    const content = await fs.readFile(ENV_PATH, "utf8");
    const result: Record<string, string> = {};
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (key) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

export async function writeEnvFile(env: Record<string, string>): Promise<void> {
  const content = Object.entries(env)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  await fs.writeFile(ENV_PATH, content + "\n", "utf8");
}

export function getApiKeyFromEnv(): string | undefined {
  return process.env.QWEN_API_KEY?.trim() || undefined;
}

export async function getSavedBaseUrl(): Promise<string> {
  const env = await readEnvFile();
  return env.QWEN_BASE_URL?.trim() || process.env.QWEN_BASE_URL?.trim() || "";
}

export function dataUrlToFile(dataUrl: string, fileName: string) {
  const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!matches) throw new Error("Invalid data URL");

  const mime = matches[1];
  const base64 = matches[2];
  const byteStr = atob(base64);
  const len = byteStr.length;
  const u8 = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    u8[i] = byteStr.charCodeAt(i);
  }
  return new File([u8], fileName, { type: mime });
}
