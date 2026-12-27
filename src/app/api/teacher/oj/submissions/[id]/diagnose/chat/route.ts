import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { runOjAiFollowup } from "@/lib/oj-ai";
import {
  authorizeSubmissionAccess,
  buildDiagnosisContextForSubmission,
  hydrateDiagnosis,
  listFollowupMessages,
} from "@/lib/oj-diagnosis-server";
import { checkOjCooldown } from "@/lib/oj-runner";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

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
    const body = (await req.json().catch(() => ({}))) as { question?: string };
    const question = String(body.question ?? "").trim();
    if (!question || question.length > 1500) {
      return NextResponse.json(
        { error: "追問內容請輸入 1 到 1500 個字元。" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const access = await authorizeSubmissionAccess(db, auth.user.id, submissionId);
    if (!access.ok) return access.response;

    const waitMs = checkOjCooldown(`ai-chat:t${auth.user.id}`, 1500);
    if (waitMs > 0) {
      return NextResponse.json(
        { error: `發問太頻繁，請稍候 ${Math.ceil(waitMs / 1000)} 秒再試。` },
        { status: 429 }
      );
    }

    const [diagRaw, historyRecords, ctx] = await Promise.all([
      db.queryOne<Record<string, unknown>>(
        "SELECT * FROM oj_ai_diagnoses WHERE submission_id = ?",
        [submissionId]
      ),
      listFollowupMessages(db, submissionId),
      buildDiagnosisContextForSubmission(db, access.row),
    ]);

    const diag = hydrateDiagnosis(diagRaw);
    const existingDiagMd = diag?.diagnosis_md ?? "";
    const history = historyRecords.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const aiRes = await runOjAiFollowup(
      db,
      req.headers.get("x-vercel-oidc-token"),
      ctx,
      existingDiagMd,
      history,
      question
    );

    if (!aiRes.ok) {
      return NextResponse.json(
        { error: aiRes.error, needsSetup: aiRes.needsSetup },
        { status: aiRes.needsSetup ? 503 : 502 }
      );
    }

    await db.execBatch([
      {
        sql: `INSERT INTO oj_ai_messages (submission_id, role, content, provider, model, created_at)
              VALUES (?, 'user', ?, '', '', datetime('now'))`,
        args: [submissionId, question],
      },
      {
        sql: `INSERT INTO oj_ai_messages (submission_id, role, content, provider, model, created_at)
              VALUES (?, 'assistant', ?, ?, ?, datetime('now'))`,
        args: [submissionId, aiRes.text, aiRes.provider, aiRes.model],
      },
    ]);

    const messages = await listFollowupMessages(db, submissionId);
    return NextResponse.json({ messages });
  } catch (err) {
    console.error("POST /api/teacher/oj/submissions/[id]/diagnose/chat error", err);
    return NextResponse.json({ error: "送出 AI 追問時發生錯誤。" }, { status: 500 });
  }
}

export async function DELETE(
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

    await db.run("DELETE FROM oj_ai_messages WHERE submission_id = ?", [submissionId]);
    return NextResponse.json({ ok: true, messages: [] });
  } catch (err) {
    console.error("DELETE /api/teacher/oj/submissions/[id]/diagnose/chat error", err);
    return NextResponse.json({ error: "清空追問紀錄失敗。" }, { status: 500 });
  }
}
