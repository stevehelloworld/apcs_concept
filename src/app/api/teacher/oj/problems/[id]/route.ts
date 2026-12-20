import { NextResponse } from "next/server";
import { assertTeacherOwnsClass, requireRole } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { listTeacherOjProblems } from "@/lib/oj-queries";
import type { Difficulty, OjSampleCase } from "@/lib/types";

export const dynamic = "force-dynamic";

interface TestCasePayload {
  subtask_group?: number;
  subtask_name?: string;
  subtask_points?: number;
  is_sample?: boolean;
  stdin_text?: string;
  expected_output?: string;
  sort_order?: number;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const problemId = Number(id);
    if (!Number.isInteger(problemId) || problemId <= 0) {
      return NextResponse.json({ error: "無效的題目編號。" }, { status: 400 });
    }
    const problems = await listTeacherOjProblems(auth.user.id);
    const problem = problems.find((p) => p.id === problemId);
    if (!problem) {
      return NextResponse.json({ error: "找不到指定的題目。" }, { status: 404 });
    }
    return NextResponse.json({ problem });
  } catch (err) {
    console.error("GET /api/teacher/oj/problems/[id] error", err);
    return NextResponse.json({ error: "載入題目失敗。" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const problemId = Number(id);
    if (!Number.isInteger(problemId) || problemId <= 0) {
      return NextResponse.json({ error: "無效的題目編號。" }, { status: 400 });
    }

    const db = await getDb();
    const existingRaw = await db.queryOne<Record<string, unknown>>(
      "SELECT * FROM oj_problems WHERE id = ?",
      [problemId]
    );
    if (!existingRaw) {
      return NextResponse.json({ error: "找不到指定的題目。" }, { status: 404 });
    }
    const existing = toPlain<Record<string, unknown>>(existingRaw);
    const isBuiltin = existing.created_by === null || existing.created_by === undefined;
    if (!isBuiltin && Number(existing.created_by) !== auth.user.id) {
      return NextResponse.json({ error: "無權限修改非本人建立的題目。" }, { status: 403 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      difficulty?: string;
      exam_ym?: string;
      tags?: string[];
      time_limit_ms?: number;
      memory_limit_mb?: number;
      statement_md?: string;
      input_format?: string;
      output_format?: string;
      constraints_text?: string;
      samples?: OjSampleCase[];
      starter_python?: string;
      starter_cpp?: string;
      editorial_md?: string;
      class_id?: number | null;
      is_published?: boolean;
      sort_order?: number;
      test_cases?: TestCasePayload[];
    };

    let classId: number | null =
      existing.class_id === null || existing.class_id === undefined
        ? null
        : Number(existing.class_id);
    if (body.class_id !== undefined) {
      if (body.class_id === null || String(body.class_id) === "") {
        classId = null;
      } else {
        const parsed = Number(body.class_id);
        if (!Number.isInteger(parsed) || parsed <= 0) {
          return NextResponse.json({ error: "無效的班級編號。" }, { status: 400 });
        }
        const own = await assertTeacherOwnsClass(auth.user.id, parsed);
        if (!own.ok) return own.response;
        classId = parsed;
      }
    }

    if (isBuiltin) {
      // Built-in problems allow publish toggle & editorial/sort update while preserving canonical code/slug/cases unless explicitly edited
      await db.run(
        `UPDATE oj_problems
         SET is_published = ?, sort_order = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [
          body.is_published !== undefined
            ? body.is_published
              ? 1
              : 0
            : Number(existing.is_published ?? 1),
          body.sort_order !== undefined
            ? Number(body.sort_order) || 100
            : Number(existing.sort_order ?? 100),
          problemId,
        ]
      );
    } else {
      const difficulty: Difficulty =
        body.difficulty === "basic" ||
        body.difficulty === "medium" ||
        body.difficulty === "advanced"
          ? body.difficulty
          : (existing.difficulty as Difficulty);
      const timeLimitMs =
        body.time_limit_ms !== undefined
          ? Math.min(Math.max(Number(body.time_limit_ms) || 1000, 200), 5000)
          : Number(existing.time_limit_ms ?? 1000);
      const memoryLimitMb =
        body.memory_limit_mb !== undefined
          ? Math.min(Math.max(Number(body.memory_limit_mb) || 256, 64), 1024)
          : Number(existing.memory_limit_mb ?? 256);

      await db.run(
        `UPDATE oj_problems
         SET title = ?, difficulty = ?, exam_ym = ?, tags_json = ?, time_limit_ms = ?, memory_limit_mb = ?,
             statement_md = ?, input_format = ?, output_format = ?, constraints_text = ?,
             samples_json = ?, starter_python = ?, starter_cpp = ?, editorial_md = ?,
             class_id = ?, is_published = ?, sort_order = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [
          body.title !== undefined ? String(body.title).trim() : String(existing.title),
          difficulty,
          body.exam_ym !== undefined
            ? String(body.exam_ym).trim().slice(0, 20)
            : String(existing.exam_ym ?? ""),
          body.tags !== undefined
            ? JSON.stringify(body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8))
            : String(existing.tags_json ?? "[]"),
          timeLimitMs,
          memoryLimitMb,
          body.statement_md !== undefined ? String(body.statement_md) : String(existing.statement_md),
          body.input_format !== undefined ? String(body.input_format) : String(existing.input_format),
          body.output_format !== undefined ? String(body.output_format) : String(existing.output_format),
          body.constraints_text !== undefined
            ? String(body.constraints_text)
            : String(existing.constraints_text),
          body.samples !== undefined
            ? JSON.stringify(body.samples)
            : String(existing.samples_json ?? "[]"),
          body.starter_python !== undefined
            ? String(body.starter_python)
            : String(existing.starter_python),
          body.starter_cpp !== undefined ? String(body.starter_cpp) : String(existing.starter_cpp),
          body.editorial_md !== undefined ? String(body.editorial_md) : String(existing.editorial_md),
          classId,
          body.is_published !== undefined
            ? body.is_published
              ? 1
              : 0
            : Number(existing.is_published ?? 1),
          body.sort_order !== undefined
            ? Number(body.sort_order) || 100
            : Number(existing.sort_order ?? 100),
          problemId,
        ]
      );

      if (Array.isArray(body.test_cases)) {
        if (body.test_cases.length === 0) {
          return NextResponse.json({ error: "請至少保留一組判題測資。" }, { status: 400 });
        }
        await db.execBatch([
          { sql: "DELETE FROM oj_test_cases WHERE problem_id = ?", args: [problemId] },
          ...body.test_cases.map((tc, idx) => ({
            sql: `INSERT INTO oj_test_cases (
              problem_id, subtask_group, subtask_name, subtask_points,
              is_sample, stdin_text, expected_output, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              problemId,
              Math.max(1, Number(tc.subtask_group ?? 1) || 1),
              String(tc.subtask_name ?? "基本測資").trim() || "基本測資",
              Math.min(100, Math.max(0, Number(tc.subtask_points ?? 100) || 0)),
              tc.is_sample ? 1 : 0,
              String(tc.stdin_text ?? ""),
              String(tc.expected_output ?? ""),
              Number(tc.sort_order ?? idx + 1) || idx + 1,
            ],
          })),
        ]);
      }
    }

    const problems = await listTeacherOjProblems(auth.user.id);
    const updated = problems.find((p) => p.id === problemId) ?? null;
    return NextResponse.json({ problem: updated });
  } catch (err) {
    console.error("PATCH /api/teacher/oj/problems/[id] error", err);
    return NextResponse.json({ error: "更新實作題目失敗。" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const problemId = Number(id);
    if (!Number.isInteger(problemId) || problemId <= 0) {
      return NextResponse.json({ error: "無效的題目編號。" }, { status: 400 });
    }

    const db = await getDb();
    const existingRaw = await db.queryOne<Record<string, unknown>>(
      "SELECT id, created_by FROM oj_problems WHERE id = ?",
      [problemId]
    );
    if (!existingRaw) {
      return NextResponse.json({ error: "找不到指定的題目。" }, { status: 404 });
    }
    const existing = toPlain<Record<string, unknown>>(existingRaw);
    if (existing.created_by === null || existing.created_by === undefined) {
      return NextResponse.json(
        { error: "內建示範題無法刪除，可改為「下架隱藏」。" },
        { status: 400 }
      );
    }
    if (Number(existing.created_by) !== auth.user.id) {
      return NextResponse.json({ error: "無權限刪除非本人建立的題目。" }, { status: 403 });
    }

    await db.run("DELETE FROM oj_problems WHERE id = ?", [problemId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/teacher/oj/problems/[id] error", err);
    return NextResponse.json({ error: "刪除實作題目失敗。" }, { status: 500 });
  }
}
