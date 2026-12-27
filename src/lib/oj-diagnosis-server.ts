import { NextResponse } from "next/server";
import { type DbClient, parseJsonSafe, toPlain } from "./db";
import type {
  OjAiDiagnosisRecord,
  OjAiFollowupRecord,
  OjDiagnosisContext,
} from "./oj-ai";
import type { OjCaseResult, OjLanguage, OjSampleCase, OjVerdict } from "./types";

export async function authorizeSubmissionAccess(
  db: DbClient,
  teacherId: number,
  submissionId: number
): Promise<
  | { ok: true; row: Record<string, unknown> }
  | { ok: false; response: NextResponse }
> {
  const raw = await db.queryOne<Record<string, unknown>>(
    `SELECT s.*,
            p.code AS problem_code, p.title AS problem_title, p.exam_ym,
            p.statement_md, p.input_format, p.output_format,
            p.constraints_text, p.samples_json, p.editorial_md,
            u.display_name AS student_name, u.username AS student_username
     FROM oj_submissions s
     JOIN oj_problems p ON p.id = s.problem_id
     LEFT JOIN users u ON u.id = s.user_id
     WHERE s.id = ?`,
    [submissionId]
  );
  if (!raw) {
    return {
      ok: false,
      response: NextResponse.json({ error: "找不到指定的提交紀錄。" }, { status: 404 }),
    };
  }
  const row = toPlain<Record<string, unknown>>(raw);
  const studentId =
    row.user_id === null || row.user_id === undefined ? null : Number(row.user_id);
  if (!studentId) {
    return {
      ok: false,
      response: NextResponse.json({ error: "無權限分析訪客提交紀錄。" }, { status: 403 }),
    };
  }

  const membership = await db.queryOne<{ id: number }>(
    `SELECT cm.id
     FROM class_members cm
     JOIN classes c ON c.id = cm.class_id
     WHERE cm.student_id = ? AND c.teacher_id = ?
     LIMIT 1`,
    [studentId, teacherId]
  );
  if (!membership) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "無權限檢視非本班學生的程式碼分析。" },
        { status: 403 }
      ),
    };
  }

  return { ok: true, row };
}

export async function buildDiagnosisContextForSubmission(
  db: DbClient,
  row: Record<string, unknown>
): Promise<OjDiagnosisContext> {
  const caseResults = parseJsonSafe<OjCaseResult[]>(
    String(row.case_results_json ?? "[]"),
    []
  );
  const problemId = Number(row.problem_id);
  const allCases = await db.queryAll<{
    id: number;
    subtask_group: number;
    subtask_name: string;
    is_sample: number;
    stdin_text: string;
    expected_output: string;
  }>(
    `SELECT id, subtask_group, subtask_name, is_sample, stdin_text, expected_output
     FROM oj_test_cases
     WHERE problem_id = ?
     ORDER BY sort_order ASC, id ASC`,
    [problemId]
  );
  const caseById = new Map(allCases.map((c) => [Number(c.id), c]));

  const failedHiddenCases = caseResults
    .filter((cr) => !cr.isSample && cr.verdict !== "AC")
    .slice(0, 3)
    .map((cr) => {
      const dbCase = caseById.get(Number(cr.caseId));
      return {
        caseIndex: cr.caseIndex,
        subtaskGroup: cr.subtaskGroup,
        subtaskName: cr.subtaskName || String(dbCase?.subtask_name ?? ""),
        verdict: cr.verdict,
        stdinPreview: String(dbCase?.stdin_text ?? "").slice(0, 350),
        expectedPreview: String(dbCase?.expected_output ?? "").slice(0, 200),
      };
    })
    .filter((hc) => hc.stdinPreview.length > 0);

  return {
    problemCode: String(row.problem_code ?? ""),
    problemTitle: String(row.problem_title ?? ""),
    examYm: String(row.exam_ym ?? ""),
    statementMd: String(row.statement_md ?? ""),
    inputFormat: String(row.input_format ?? ""),
    outputFormat: String(row.output_format ?? ""),
    constraintsText: String(row.constraints_text ?? ""),
    samples: parseJsonSafe<OjSampleCase[]>(String(row.samples_json ?? "[]"), []),
    editorialMd: String(row.editorial_md ?? ""),
    studentName: String(row.student_name || row.student_username || "學生"),
    language: (row.language === "cpp" ? "cpp" : "python") as OjLanguage,
    code: String(row.code ?? ""),
    verdict: String(row.verdict ?? "WA") as OjVerdict,
    score: Number(row.score ?? 0),
    passedCases: Number(row.passed_cases ?? 0),
    totalCases: Number(row.total_cases ?? 0),
    compileOutput: String(row.compile_output ?? ""),
    caseResults,
    failedHiddenCases,
  };
}

export function hydrateDiagnosis(
  raw: Record<string, unknown> | undefined
): OjAiDiagnosisRecord | null {
  if (!raw) return null;
  const r = toPlain<Record<string, unknown>>(raw);
  return {
    id: Number(r.id),
    submission_id: Number(r.submission_id),
    provider: String(r.provider ?? ""),
    model: String(r.model ?? ""),
    diagnosis_md: String(r.diagnosis_md ?? ""),
    created_at: String(r.created_at ?? ""),
  };
}

export function hydrateFollowupMessage(
  raw: Record<string, unknown>
): OjAiFollowupRecord {
  const r = toPlain<Record<string, unknown>>(raw);
  return {
    id: Number(r.id),
    submission_id: Number(r.submission_id),
    role: r.role === "assistant" ? "assistant" : "user",
    content: String(r.content ?? ""),
    provider: String(r.provider ?? ""),
    model: String(r.model ?? ""),
    created_at: String(r.created_at ?? ""),
  };
}

export async function listFollowupMessages(
  db: DbClient,
  submissionId: number
): Promise<OjAiFollowupRecord[]> {
  const rows = await db.queryAll<Record<string, unknown>>(
    `SELECT id, submission_id, role, content, provider, model, created_at
     FROM oj_ai_messages
     WHERE submission_id = ?
     ORDER BY id ASC`,
    [submissionId]
  );
  return rows.map(hydrateFollowupMessage);
}
