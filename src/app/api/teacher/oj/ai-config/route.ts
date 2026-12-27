import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  getTeacherAiConfigStatus,
  saveTeacherAiKey,
  saveTeacherCloudflareConfig,
  testTeacherAiConnection,
  type OjAiProviderKey,
} from "@/lib/oj-ai";

export const dynamic = "force-dynamic";

function isValidProvider(val: unknown): val is OjAiProviderKey {
  return val === "gemini" || val === "groq" || val === "openrouter" || val === "cloudflare";
}

export async function GET(req: Request) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const db = await getDb();
    const status = await getTeacherAiConfigStatus(
      db,
      req.headers.get("x-vercel-oidc-token")
    );
    return NextResponse.json(status);
  } catch (err) {
    console.error("GET /api/teacher/oj/ai-config error", err);
    return NextResponse.json({ error: "無法讀取 AI 設定狀態。" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      provider?: string;
      apiKey?: string;
      apiToken?: string;
      accountId?: string;
      clear?: boolean;
    };
    const db = await getDb();
    if (body.action === "test") {
      const result = await testTeacherAiConnection(
        db,
        req.headers.get("x-vercel-oidc-token")
      );
      return NextResponse.json(result, { status: result.ok ? 200 : 502 });
    }
    if (!isValidProvider(body.provider)) {
      return NextResponse.json({ error: "不支援的 AI 服務商。" }, { status: 400 });
    }
    const saved =
      body.provider === "cloudflare"
        ? await saveTeacherCloudflareConfig(
            db,
            typeof body.accountId === "string" ? body.accountId : "",
            typeof body.apiToken === "string"
              ? body.apiToken
              : typeof body.apiKey === "string"
                ? body.apiKey
                : "",
            Boolean(body.clear)
          )
        : await saveTeacherAiKey(
            db,
            body.provider,
            typeof body.apiKey === "string" ? body.apiKey : ""
          );
    if (!saved.ok) {
      return NextResponse.json({ error: saved.error }, { status: 400 });
    }
    const status = await getTeacherAiConfigStatus(
      db,
      req.headers.get("x-vercel-oidc-token")
    );
    return NextResponse.json({ ok: true, ...status });
  } catch (err) {
    console.error("POST /api/teacher/oj/ai-config error", err);
    return NextResponse.json({ error: "儲存 AI 金鑰失敗。" }, { status: 500 });
  }
}
