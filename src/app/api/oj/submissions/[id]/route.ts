import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSubmissionDetailById } from "@/lib/oj-queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const subId = Number(id);
    if (!Number.isInteger(subId) || subId <= 0) {
      return NextResponse.json({ error: "無效的提交編號。" }, { status: 400 });
    }

    const detail = await getSubmissionDetailById(subId);
    if (!detail) {
      return NextResponse.json({ error: "找不到指定的提交紀錄。" }, { status: 404 });
    }

    const isOwner = detail.user_id !== null && detail.user_id === auth.user.id;
    let isAuthorizedTeacher = false;
    if (auth.user.role === "teacher" && !isOwner) {
      const db = await getDb();
      const ownsProb = await db.queryOne<{ id: number }>(
        "SELECT id FROM oj_problems WHERE id = ? AND created_by = ?",
        [detail.problem_id, auth.user.id]
      );
      if (ownsProb) {
        isAuthorizedTeacher = true;
      } else if (detail.user_id !== null) {
        const managesStudent = await db.queryOne<{ id: number }>(
          `SELECT cm.id
           FROM class_members cm
           JOIN classes c ON c.id = cm.class_id
           WHERE c.teacher_id = ? AND cm.student_id = ?`,
          [auth.user.id, detail.user_id]
        );
        if (managesStudent) isAuthorizedTeacher = true;
      }
    }

    if (!isOwner && !isAuthorizedTeacher) {
      return NextResponse.json({ error: "無權限檢視此筆提交紀錄。" }, { status: 403 });
    }

    return NextResponse.json({ submission: detail });
  } catch (err) {
    console.error("GET /api/oj/submissions/[id] error", err);
    return NextResponse.json({ error: "載入提交詳情失敗。" }, { status: 500 });
  }
}
