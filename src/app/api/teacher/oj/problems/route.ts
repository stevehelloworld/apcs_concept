import { NextResponse } from "next/server";
import { assertTeacherOwnsClass, requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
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

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function GET() {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;
  try {
    const problems = await listTeacherOjProblems(auth.user.id);
    return NextResponse.json({ problems });
  } catch (err) {
    console.error("GET /api/teacher/oj/problems error", err);
    return NextResponse.json({ error: "載入實作題庫管理清單失敗。" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json().catch(() => ({}))) as {
      code?: string;
      slug?: string;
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

    const code = (body.code ?? "").trim().toUpperCase();
    const title = (body.title ?? "").trim();
    const statementMd = (body.statement_md ?? "").trim();
    if (!code || !title || !statementMd) {
      return NextResponse.json(
        { error: "請填寫題號（code）、標題與題目敘述。" },
        { status: 400 }
      );
    }

    const slug = normalizeSlug(body.slug || `${code}-${Date.now().toString(36)}`);
    if (!slug) {
      return NextResponse.json({ error: "無效的網址識別碼（slug）。" }, { status: 400 });
    }

    const difficulty: Difficulty =
      body.difficulty === "medium" || body.difficulty === "advanced" ? body.difficulty : "basic";
    const examYm = typeof body.exam_ym === "string" ? body.exam_ym.trim().slice(0, 20) : "";
    const timeLimitMs = Math.min(Math.max(Number(body.time_limit_ms ?? 1000) || 1000, 200), 5000);
    const memoryLimitMb = Math.min(Math.max(Number(body.memory_limit_mb ?? 256) || 256, 64), 1024);

    let classId: number | null = null;
    if (body.class_id !== null && body.class_id !== undefined && String(body.class_id) !== "") {
      classId = Number(body.class_id);
      if (!Number.isInteger(classId) || classId <= 0) {
        return NextResponse.json({ error: "無效的班級編號。" }, { status: 400 });
      }
      const own = await assertTeacherOwnsClass(auth.user.id, classId);
      if (!own.ok) return own.response;
    }

    const testCases = Array.isArray(body.test_cases) ? body.test_cases : [];
    if (testCases.length === 0) {
      return NextResponse.json({ error: "請至少新增一組判題測資。" }, { status: 400 });
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
      : [];
    const samples = Array.isArray(body.samples)
      ? body.samples.map((s) => ({
          input: String(s.input ?? ""),
          output: String(s.output ?? ""),
          explanation: s.explanation ? String(s.explanation) : undefined,
        }))
      : [];

    const db = await getDb();
    const dup = await db.queryOne<{ id: number }>(
      "SELECT id FROM oj_problems WHERE code = ? OR slug = ?",
      [code, slug]
    );
    if (dup) {
      return NextResponse.json({ error: "題號（code）或網址識別碼（slug）已存在。" }, { status: 409 });
    }

    const insertRes = await db.run(
      `INSERT INTO oj_problems (
        slug, code, title, difficulty, exam_ym, tags_json, time_limit_ms, memory_limit_mb,
        statement_md, input_format, output_format, constraints_text, samples_json,
        starter_python, starter_cpp, editorial_md, created_by, class_id,
        is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        code,
        title,
        difficulty,
        examYm,
        JSON.stringify(tags),
        timeLimitMs,
        memoryLimitMb,
        statementMd,
        String(body.input_format ?? ""),
        String(body.output_format ?? ""),
        String(body.constraints_text ?? ""),
        JSON.stringify(samples),
        String(body.starter_python ?? ""),
        String(body.starter_cpp ?? ""),
        String(body.editorial_md ?? ""),
        auth.user.id,
        classId,
        body.is_published === false ? 0 : 1,
        Number(body.sort_order ?? 100) || 100,
      ]
    );

    const problemId = Number(insertRes.lastInsertRowid || 0);
    if (!problemId) {
      throw new Error("建立實作題目後無法取得 ID");
    }

    await db.execBatch(
      testCases.map((tc, idx) => ({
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
      }))
    );

    const problems = await listTeacherOjProblems(auth.user.id);
    const created = problems.find((p) => p.id === problemId) ?? null;
    return NextResponse.json({ problem: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/teacher/oj/problems error", err);
    return NextResponse.json({ error: "新增實作題目失敗。" }, { status: 500 });
  }
}
