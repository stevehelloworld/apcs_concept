import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { canUserAccessProblem, getProblemTestCases } from "@/lib/oj-queries";
import {
  OJ_MAX_CODE_BYTES,
  checkOjCooldown,
  evaluateSubmission,
  runCodeInJudge,
} from "@/lib/oj-runner";
import type { OjLanguage, OjSubmitResponse } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
    const rateKey = `submit:${user ? `u${user.id}` : `ip${clientIp}`}`;
    const waitMs = checkOjCooldown(rateKey, 1200);
    if (waitMs > 0) {
      return NextResponse.json(
        { error: `提交太頻繁，請稍候 ${Math.ceil(waitMs / 1000)} 秒再試。` },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      problemSlug?: string;
      language?: string;
      code?: string;
    };

    const problemSlug = typeof body.problemSlug === "string" ? body.problemSlug.trim() : "";
    if (!problemSlug) {
      return NextResponse.json({ error: "缺少題目識別碼。" }, { status: 400 });
    }
    const language: OjLanguage | null =
      body.language === "python" || body.language === "cpp" ? body.language : null;
    if (!language) {
      return NextResponse.json({ error: "不支援的程式語言（僅支援 Python 3 與 C++ 17）。" }, { status: 400 });
    }
    const code = typeof body.code === "string" ? body.code : "";
    if (!code.trim()) {
      return NextResponse.json({ error: "請先輸入程式碼再提交。" }, { status: 400 });
    }
    if (Buffer.byteLength(code, "utf8") > OJ_MAX_CODE_BYTES) {
      return NextResponse.json({ error: "程式碼大小超過 64KB 上限。" }, { status: 400 });
    }

    const db = await getDb();
    const row = await db.queryOne<Record<string, unknown>>(
      "SELECT id, class_id, created_by, is_published, time_limit_ms, memory_limit_mb, editorial_md FROM oj_problems WHERE slug = ?",
      [problemSlug]
    );
    if (!row) {
      return NextResponse.json({ error: "找不到指定的題目。" }, { status: 404 });
    }
    const r = toPlain<Record<string, unknown>>(row);
    const problemId = Number(r.id);
    const allowed = await canUserAccessProblem(user, {
      id: problemId,
      class_id: r.class_id === null || r.class_id === undefined ? null : Number(r.class_id),
      created_by: r.created_by === null || r.created_by === undefined ? null : Number(r.created_by),
      is_published: Number(r.is_published ?? 0),
    });
    if (!allowed) {
      return NextResponse.json({ error: "無權限提交此題目。" }, { status: 403 });
    }

    const testCases = await getProblemTestCases(problemId);
    if (testCases.length === 0) {
      return NextResponse.json({ error: "此題目尚未設定判題測資，請聯繫教師。" }, { status: 400 });
    }

    const timeLimitMs = Number(r.time_limit_ms ?? 1000);
    const memoryLimitMb = Number(r.memory_limit_mb ?? 256);

    const execResult = await runCodeInJudge({
      language,
      code,
      cases: testCases.map((tc) => ({
        id: tc.id,
        stdin: tc.stdin_text,
        timeLimitMs,
        memoryLimitMb,
      })),
    });

    const evaluated = evaluateSubmission(testCases, execResult);

    let submissionId: number | null = null;
    if (user) {
      const insertRes = await db.run(
        `INSERT INTO oj_submissions (
          problem_id, user_id, language, code, verdict, score,
          passed_cases, total_cases, runtime_ms, memory_kb,
          compile_output, case_results_json, runner_mode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          problemId,
          user.id,
          language,
          code,
          evaluated.verdict,
          evaluated.score,
          evaluated.passedCases,
          evaluated.totalCases,
          evaluated.runtimeMs,
          evaluated.memoryKb,
          evaluated.compileOutput,
          JSON.stringify(evaluated.caseResults),
          execResult.runnerMode,
        ]
      );
      submissionId = Number(insertRes.lastInsertRowid || 0) || null;
    }

    const editorialUnlocked = user?.role === "teacher" || evaluated.verdict === "AC";
    const payload: OjSubmitResponse = {
      submissionId,
      saved: Boolean(user && submissionId),
      runnerMode: execResult.runnerMode,
      verdict: evaluated.verdict,
      score: evaluated.score,
      passedCases: evaluated.passedCases,
      totalCases: evaluated.totalCases,
      runtimeMs: evaluated.runtimeMs,
      memoryKb: evaluated.memoryKb,
      compileOutput: evaluated.compileOutput,
      subtasks: evaluated.subtasks,
      caseResults: evaluated.caseResults,
      editorialUnlocked,
      editorialMd: editorialUnlocked ? String(r.editorial_md ?? "") : null,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("POST /api/oj/submit error", err);
    return NextResponse.json({ error: "提交判題發生系統錯誤。" }, { status: 500 });
  }
}
