import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkOjCooldown } from "@/lib/oj-runner";
import { runOjAiDiagnosis } from "@/lib/oj-ai";
import {
  authorizeSubmissionAccess,
  buildDiagnosisContextForSubmission,
  hydrateDiagnosis,
  listFollowupMessages,
} from "@/lib/oj-diagnosis-server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const submissionId = Number(id);
  if (!Number.isInteger(submissionId) || submissionId <= 0) {
    return NextResponse.json({ error: "無效的提交編號。" }, { status: 400 });
  }

  try {
    const db = await getDb();
    const access = await authorizeSubmissionAccess(db, auth.user.id, submissionId);
    if (!access.ok) return access.response;

    const [existing, messages] = await Promise.all([
      db.queryOne<Record<string, unknown>>(
        "SELECT * FROM oj_ai_diagnoses WHERE submission_id = ?",
        [submissionId]
      ),
      listFollowupMessages(db, submissionId),
    ]);
    return NextResponse.json({
      diagnosis: hydrateDiagnosis(existing),
      messages,
    });
  } catch (err) {
    console.error("GET /api/teacher/oj/submissions/[id]/diagnose error", err);
    return NextResponse.json({ error: "讀取 AI 診斷紀錄失敗。" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const submissionId = Number(id);
  if (!Number.isInteger(submissionId) || submissionId <= 0) {
    return NextResponse.json({ error: "無效的提交編號。" }, { status: 400 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { force?: boolean };
    const force = Boolean(body.force);

    const db = await getDb();
    const access = await authorizeSubmissionAccess(db, auth.user.id, submissionId);
    if (!access.ok) return access.response;
    const row = access.row;

    if (!force) {
      const [existing, messages] = await Promise.all([
        db.queryOne<Record<string, unknown>>(
          "SELECT * FROM oj_ai_diagnoses WHERE submission_id = ?",
          [submissionId]
        ),
        listFollowupMessages(db, submissionId),
      ]);
      if (existing) {
        return NextResponse.json({
          cached: true,
          diagnosis: hydrateDiagnosis(existing),
          messages,
        });
      }
    }

    const waitMs = checkOjCooldown(`ai-diag:t${auth.user.id}`, 3000);
    if (waitMs > 0) {
      return NextResponse.json(
        { error: `請求太頻繁，請稍候 ${Math.ceil(waitMs / 1000)} 秒再試。` },
        { status: 429 }
      );
    }

    const ctx = await buildDiagnosisContextForSubmission(db, row);
    const aiRes = await runOjAiDiagnosis(
      db,
      req.headers.get("x-vercel-oidc-token"),
      ctx
    );

    if (!aiRes.ok) {
      return NextResponse.json(
        { error: aiRes.error, needsSetup: aiRes.needsSetup },
        { status: aiRes.needsSetup ? 503 : 502 }
      );
    }

    await db.execBatch([
      {
        sql: "DELETE FROM oj_ai_messages WHERE submission_id = ?",
        args: [submissionId],
      },
      {
        sql: "DELETE FROM oj_ai_diagnoses WHERE submission_id = ?",
        args: [submissionId],
      },
      {
        sql: `INSERT INTO oj_ai_diagnoses (submission_id, provider, model, diagnosis_md, created_at)
              VALUES (?, ?, ?, ?, datetime('now'))`,
        args: [submissionId, aiRes.provider, aiRes.model, aiRes.text],
      },
    ]);

    const saved = await db.queryOne<Record<string, unknown>>(
      "SELECT * FROM oj_ai_diagnoses WHERE submission_id = ?",
      [submissionId]
    );
    return NextResponse.json({
      cached: false,
      diagnosis: hydrateDiagnosis(saved),
      messages: [],
    });
  } catch (err) {
    console.error("POST /api/teacher/oj/submissions/[id]/diagnose error", err);
    return NextResponse.json({ error: "執行 AI 程式碼分析時發生錯誤。" }, { status: 500 });
  }
}
