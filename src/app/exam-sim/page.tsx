import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getDb, parseJsonSafe, toPlain } from "@/lib/db";
import { queryVisibleQuestions } from "@/lib/queries";
import type { OjSampleCase } from "@/lib/types";
import { ApcsExamSimClient } from "@/components/exam-sim/ApcsExamSimClient";
import type { PracticalProblemSim } from "@/components/exam-sim/sim-types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "APCS 考場作答系統模擬器 — APCS RAIL",
  description:
    "模擬官方 APCS 程式識讀與程式實作作答系統畫面，內建真實可執行的 Python IDLE 與 Code::Blocks C++ 練習環境。",
};

export default async function ExamSimPage() {
  const user = await getCurrentUser();
  const db = await getDb();

  const [questions, preferredRows] = await Promise.all([
    queryVisibleQuestions(user, { limit: 30 }),
    db.queryAll<Record<string, unknown>>(
      `SELECT id, code, slug, title, exam_ym, statement_md, input_format, output_format, constraints_text, samples_json
       FROM oj_problems
       WHERE is_published = 1 AND class_id IS NULL AND code IN ('P001', 'P002', 'P004')
       ORDER BY code ASC`
    ),
  ]);

  let problemRows = preferredRows;
  if (problemRows.length < 3) {
    problemRows = await db.queryAll<Record<string, unknown>>(
      `SELECT id, code, slug, title, exam_ym, statement_md, input_format, output_format, constraints_text, samples_json
       FROM oj_problems
       WHERE is_published = 1 AND class_id IS NULL AND difficulty = 'basic'
       ORDER BY sort_order ASC, id ASC
       LIMIT 3`
    );
  }

  const practicalProblems: PracticalProblemSim[] = problemRows.map((raw) => {
    const r = toPlain<Record<string, unknown>>(raw);
    return {
      id: Number(r.id),
      code: String(r.code ?? ""),
      slug: String(r.slug ?? ""),
      title: String(r.title ?? ""),
      exam_ym: String(r.exam_ym ?? ""),
      statement_md: String(r.statement_md ?? ""),
      input_format: String(r.input_format ?? ""),
      output_format: String(r.output_format ?? ""),
      constraints_text: String(r.constraints_text ?? ""),
      samples: parseJsonSafe<OjSampleCase[]>(String(r.samples_json ?? "[]"), []),
    };
  });

  return (
    <ApcsExamSimClient
      userName={user?.display_name ?? null}
      questions={questions}
      practicalProblems={practicalProblems}
    />
  );
}
