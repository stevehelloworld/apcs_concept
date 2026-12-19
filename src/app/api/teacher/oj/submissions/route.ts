import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import type { OjCaseResult, OjLanguage, OjSubmissionDetail, OjVerdict } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const url = new URL(req.url);
    const classIdParam = url.searchParams.get("classId");
    const problemIdParam = url.searchParams.get("problemId");
    const verdictParam = url.searchParams.get("verdict");
    const studentIdParam = url.searchParams.get("studentId");

    const db = await getDb();
    const classRows = await db.queryAll<{ id: number }>(
      "SELECT id FROM classes WHERE teacher_id = ?",
      [auth.user.id]
    );
    const myClassIds = classRows.map((c) => Number(c.id));

    if (myClassIds.length === 0) {
      return NextResponse.json({ submissions: [] });
    }

    const filterClassIds =
      classIdParam && myClassIds.includes(Number(classIdParam))
        ? [Number(classIdParam)]
        : myClassIds;
    const cPh = filterClassIds.map(() => "?").join(",");

    const conditions: string[] = [
      `EXISTS (
        SELECT 1 FROM class_members cm
        WHERE cm.student_id = s.user_id AND cm.class_id IN (${cPh})
      )`,
    ];
    const args: Array<number | string | null> = [...filterClassIds];

    if (problemIdParam && Number.isInteger(Number(problemIdParam))) {
      conditions.push("s.problem_id = ?");
      args.push(Number(problemIdParam));
    }
    if (
      verdictParam &&
      ["AC", "PA", "WA", "TLE", "RE", "MLE", "CE", "SE"].includes(verdictParam)
    ) {
      conditions.push("s.verdict = ?");
      args.push(verdictParam);
    }
    if (studentIdParam && Number.isInteger(Number(studentIdParam))) {
      conditions.push("s.user_id = ?");
      args.push(Number(studentIdParam));
    }

    const rows = await db.queryAll<Record<string, unknown>>(
      `SELECT s.*, p.code AS problem_code, p.slug AS problem_slug, p.title AS problem_title,
              u.display_name AS student_name, u.username AS student_username
       FROM oj_submissions s
       JOIN oj_problems p ON p.id = s.problem_id
       JOIN users u ON u.id = s.user_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY s.id DESC
       LIMIT 80`,
      args
    );

    const submissions: OjSubmissionDetail[] = rows.map((raw) => {
      const r = toPlain<Record<string, unknown>>(raw);
      let caseResults: OjCaseResult[] = [];
      try {
        caseResults = JSON.parse(String(r.case_results_json ?? "[]")) as OjCaseResult[];
      } catch {
        caseResults = [];
      }
      return {
        id: Number(r.id),
        problem_id: Number(r.problem_id),
        problem_code: String(r.problem_code),
        problem_slug: String(r.problem_slug),
        problem_title: String(r.problem_title),
        user_id: r.user_id === null ? null : Number(r.user_id),
        student_name: String(r.student_name ?? ""),
        student_username: String(r.student_username ?? ""),
        language: r.language as OjLanguage,
        verdict: r.verdict as OjVerdict,
        score: Number(r.score ?? 0),
        passed_cases: Number(r.passed_cases ?? 0),
        total_cases: Number(r.total_cases ?? 0),
        runtime_ms: Number(r.runtime_ms ?? 0),
        memory_kb: Number(r.memory_kb ?? 0),
        runner_mode: String(r.runner_mode ?? "vercel-sandbox"),
        created_at: String(r.created_at),
        code: String(r.code ?? ""),
        compile_output: String(r.compile_output ?? ""),
        case_results: caseResults,
        subtasks: [],
      };
    });

    return NextResponse.json({ submissions });
  } catch (err) {
    console.error("GET /api/teacher/oj/submissions error", err);
    return NextResponse.json({ error: "載入學生提交紀錄失敗。" }, { status: 500 });
  }
}
