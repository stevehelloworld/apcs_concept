import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { canUserAccessProblem } from "@/lib/oj-queries";
import {
  OJ_MAX_CODE_BYTES,
  OJ_MAX_STDIN_BYTES,
  checkOjCooldown,
  compareOutputs,
  runCodeInJudge,
} from "@/lib/oj-runner";
import type { OjLanguage, OjRunResponse, OjSampleCase, OjVerdict } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
    const rateKey = `run:${user ? `u${user.id}` : `ip${clientIp}`}`;
    const waitMs = checkOjCooldown(rateKey, 1200);
    if (waitMs > 0) {
      return NextResponse.json(
        { error: `執行太頻繁，請稍候 ${Math.ceil(waitMs / 1000)} 秒再試。` },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      problemSlug?: string;
      language?: string;
      code?: string;
      mode?: "sample" | "custom";
      customInput?: string;
    };

    const language: OjLanguage | null =
      body.language === "python" || body.language === "cpp" ? body.language : null;
    if (!language) {
      return NextResponse.json({ error: "不支援的程式語言（僅支援 Python 3 與 C++ 17）。" }, { status: 400 });
    }
    const code = typeof body.code === "string" ? body.code : "";
    if (!code.trim()) {
      return NextResponse.json({ error: "請先輸入程式碼再執行。" }, { status: 400 });
    }
    if (Buffer.byteLength(code, "utf8") > OJ_MAX_CODE_BYTES) {
      return NextResponse.json({ error: "程式碼大小超過 64KB 上限。" }, { status: 400 });
    }

    const mode = body.mode === "sample" ? "sample" : "custom";
    let timeLimitMs = 1500;
    let memoryLimitMb = 256;
    let samples: OjSampleCase[] = [];

    if (body.problemSlug) {
      const db = await getDb();
      const row = await db.queryOne<Record<string, unknown>>(
        "SELECT id, class_id, created_by, is_published, time_limit_ms, memory_limit_mb, samples_json FROM oj_problems WHERE slug = ?",
        [body.problemSlug]
      );
      if (!row) {
        return NextResponse.json({ error: "找不到指定的題目。" }, { status: 404 });
      }
      const r = toPlain<Record<string, unknown>>(row);
      const allowed = await canUserAccessProblem(user, {
        id: Number(r.id),
        class_id: r.class_id === null || r.class_id === undefined ? null : Number(r.class_id),
        created_by: r.created_by === null || r.created_by === undefined ? null : Number(r.created_by),
        is_published: Number(r.is_published ?? 0),
      });
      if (!allowed) {
        return NextResponse.json({ error: "無權限執行此題目。" }, { status: 403 });
      }
      timeLimitMs = Number(r.time_limit_ms ?? 1000);
      memoryLimitMb = Number(r.memory_limit_mb ?? 256);
      try {
        samples = JSON.parse(String(r.samples_json ?? "[]")) as OjSampleCase[];
      } catch {
        samples = [];
      }
    }

    const inputs =
      mode === "sample"
        ? samples.slice(0, 5).map((s, idx) => ({
            id: idx + 1,
            label: `範例 ${idx + 1}`,
            stdin: String(s.input ?? ""),
            expected: String(s.output ?? ""),
          }))
        : [
            {
              id: 1,
              label: "自訂輸入",
              stdin: typeof body.customInput === "string" ? body.customInput : "",
              expected: undefined,
            },
          ];

    if (inputs.length === 0) {
      return NextResponse.json({ error: "此題目尚未設定公開範例測資，請改用自訂輸入執行。" }, { status: 400 });
    }
    for (const inp of inputs) {
      if (Buffer.byteLength(inp.stdin, "utf8") > OJ_MAX_STDIN_BYTES) {
        return NextResponse.json({ error: "輸入測資超過 64KB 上限。" }, { status: 400 });
      }
    }

    const execResult = await runCodeInJudge({
      language,
      code,
      cases: inputs.map((inp) => ({
        id: inp.id,
        stdin: inp.stdin,
        timeLimitMs,
        memoryLimitMb,
      })),
    });

    if (execResult.systemError) {
      return NextResponse.json(
        { error: execResult.systemError, runnerMode: execResult.runnerMode },
        { status: 500 }
      );
    }

    const outById = new Map(execResult.cases.map((c) => [c.id, c]));
    const payload: OjRunResponse = {
      mode,
      runnerMode: execResult.runnerMode,
      compileError: execResult.compileError,
      results: execResult.compileError
        ? []
        : inputs.map((inp, idx) => {
            const c = outById.get(inp.id);
            let verdict: OjVerdict = "SE";
            if (!c || c.status === "SE") verdict = "SE";
            else if (c.status === "TLE") verdict = "TLE";
            else if (c.status === "MLE") verdict = "MLE";
            else if (c.status === "RE") verdict = "RE";
            else if (inp.expected !== undefined) {
              verdict = compareOutputs(c.stdout, inp.expected) ? "AC" : "WA";
            } else {
              verdict = "AC";
            }
            return {
              index: idx + 1,
              label: inp.label,
              stdin: inp.stdin.slice(0, 1500),
              expected: inp.expected?.slice(0, 1500),
              stdout: (c?.stdout ?? "").slice(0, 4000),
              stderr: (c?.stderr ?? "").slice(0, 2000),
              verdict,
              runtimeMs: Math.round(c?.runtimeMs ?? 0),
              memoryKb: Math.round(c?.memoryKb ?? 0),
            };
          }),
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("POST /api/oj/run error", err);
    return NextResponse.json({ error: "程式執行發生異常。" }, { status: 500 });
  }
}
