import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { buildOjScoreboard, listTeacherOjProblems } from "@/lib/oj-queries";
import { TeacherOjClient } from "@/components/teacher/TeacherOjClient";
import type {
  ClassRecord,
  OjCaseResult,
  OjLanguage,
  OjSubmissionDetail,
  OjVerdict,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TeacherOjPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    redirect("/login");
  }

  const db = await getDb();
  const [problems, classes, scoreboard] = await Promise.all([
    listTeacherOjProblems(user.id),
    db.queryAll<ClassRecord>(
      "SELECT * FROM classes WHERE teacher_id = ? ORDER BY id ASC",
      [user.id]
    ),
    buildOjScoreboard(user, null),
  ]);

  let submissions: OjSubmissionDetail[] = [];
  if (classes.length > 0) {
    const ph = classes.map(() => "?").join(",");
    const rows = await db.queryAll<Record<string, unknown>>(
      `SELECT s.*, p.code AS problem_code, p.slug AS problem_slug, p.title AS problem_title,
              u.display_name AS student_name, u.username AS student_username
       FROM oj_submissions s
       JOIN oj_problems p ON p.id = s.problem_id
       JOIN users u ON u.id = s.user_id
       WHERE EXISTS (
         SELECT 1 FROM class_members cm
         WHERE cm.student_id = s.user_id AND cm.class_id IN (${ph})
       )
       ORDER BY s.id DESC
       LIMIT 60`,
      classes.map((c) => c.id)
    );
    submissions = rows.map((raw) => {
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
  }

  return (
    <TeacherOjClient
      initialProblems={problems}
      classes={classes}
      initialScoreboard={scoreboard}
      initialSubmissions={submissions}
    />
  );
}
