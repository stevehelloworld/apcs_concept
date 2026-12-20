import { getDb, toPlain } from "./db";
import type {
  AuthUser,
  Difficulty,
  OjCaseResult,
  OjLanguage,
  OjProblemAdminRecord,
  OjProblemDetail,
  OjProblemListItem,
  OjSampleCase,
  OjScoreboardPayload,
  OjScoreboardRow,
  OjSubmissionDetail,
  OjSubmissionSummary,
  OjSubtaskResult,
  OjSubtaskSummary,
  OjTestCaseRecord,
  OjVerdict,
} from "./types";

function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function buildSubtaskSummaries(cases: OjTestCaseRecord[]): OjSubtaskSummary[] {
  const map = new Map<number, OjSubtaskSummary>();
  for (const tc of cases) {
    const existing = map.get(tc.subtask_group);
    if (!existing) {
      map.set(tc.subtask_group, {
        group: tc.subtask_group,
        name: tc.subtask_name,
        points: tc.subtask_points,
        caseCount: 1,
      });
    } else {
      existing.caseCount += 1;
    }
  }
  return Array.from(map.values()).sort((a, b) => a.group - b.group);
}

export function reconstructSubtasksFromCases(
  caseResults: OjCaseResult[],
  allSubtasks?: OjSubtaskSummary[]
): OjSubtaskResult[] {
  const ptsMap = new Map<number, number>();
  const nameMap = new Map<number, string>();
  if (allSubtasks) {
    for (const s of allSubtasks) {
      ptsMap.set(s.group, s.points);
      nameMap.set(s.group, s.name);
    }
  }
  const map = new Map<number, { passed: number; total: number; name: string }>();
  for (const cr of caseResults) {
    const cur = map.get(cr.subtaskGroup) ?? {
      passed: 0,
      total: 0,
      name: nameMap.get(cr.subtaskGroup) ?? cr.subtaskName,
    };
    cur.total += 1;
    if (cr.verdict === "AC") cur.passed += 1;
    map.set(cr.subtaskGroup, cur);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([group, val]) => {
      const points = ptsMap.get(group) ?? 0;
      const passed = val.total > 0 && val.passed === val.total;
      return {
        group,
        name: val.name,
        points,
        earned: passed ? points : 0,
        passedCases: val.passed,
        totalCases: val.total,
        passed,
      };
    });
}

function mapTestCaseRow(row: Record<string, unknown>): OjTestCaseRecord {
  const r = toPlain<Record<string, unknown>>(row);
  return {
    id: Number(r.id),
    problem_id: Number(r.problem_id),
    subtask_group: Number(r.subtask_group),
    subtask_name: String(r.subtask_name ?? "基本測資"),
    subtask_points: Number(r.subtask_points ?? 100),
    is_sample: Boolean(Number(r.is_sample)),
    stdin_text: String(r.stdin_text ?? ""),
    expected_output: String(r.expected_output ?? ""),
    sort_order: Number(r.sort_order ?? 1),
  };
}

export async function getProblemTestCases(problemId: number): Promise<OjTestCaseRecord[]> {
  const db = await getDb();
  const rows = await db.queryAll<Record<string, unknown>>(
    `SELECT id, problem_id, subtask_group, subtask_name, subtask_points,
            is_sample, stdin_text, expected_output, sort_order
     FROM oj_test_cases
     WHERE problem_id = ?
     ORDER BY subtask_group ASC, sort_order ASC, id ASC`,
    [problemId]
  );
  return rows.map(mapTestCaseRow);
}

export async function getUserVisibleClassIds(user: AuthUser | null): Promise<number[]> {
  if (!user) return [];
  const db = await getDb();
  if (user.role === "teacher") {
    const rows = await db.queryAll<{ id: number }>(
      "SELECT id FROM classes WHERE teacher_id = ?",
      [user.id]
    );
    return rows.map((r) => Number(r.id));
  }
  const rows = await db.queryAll<{ class_id: number }>(
    "SELECT class_id FROM class_members WHERE student_id = ?",
    [user.id]
  );
  return rows.map((r) => Number(r.class_id));
}

export async function listVisibleOjProblems(
  user: AuthUser | null
): Promise<OjProblemListItem[]> {
  const db = await getDb();
  const classIds = await getUserVisibleClassIds(user);

  let scopeClause = "p.is_published = 1 AND p.class_id IS NULL";
  const scopeArgs: Array<number | string | null> = [];
  if (user?.role === "teacher") {
    if (classIds.length > 0) {
      const ph = classIds.map(() => "?").join(",");
      scopeClause = `(p.class_id IS NULL OR p.class_id IN (${ph}) OR p.created_by = ?)`;
      scopeArgs.push(...classIds, user.id);
    } else {
      scopeClause = "(p.class_id IS NULL OR p.created_by = ?)";
      scopeArgs.push(user.id);
    }
  } else if (classIds.length > 0) {
    const ph = classIds.map(() => "?").join(",");
    scopeClause = `p.is_published = 1 AND (p.class_id IS NULL OR p.class_id IN (${ph}))`;
    scopeArgs.push(...classIds);
  }

  const rows = await db.queryAll<Record<string, unknown>>(
    `SELECT p.id, p.slug, p.code, p.title, p.difficulty, p.exam_ym, p.tags_json,
            p.time_limit_ms, p.memory_limit_mb, p.created_by, p.class_id,
            p.is_published, p.sort_order, c.name AS class_name,
            (SELECT COUNT(*) FROM oj_test_cases tc WHERE tc.problem_id = p.id) AS test_case_count,
            (SELECT COUNT(*) FROM oj_submissions s WHERE s.problem_id = p.id) AS submission_count,
            (SELECT COUNT(*) FROM oj_submissions s WHERE s.problem_id = p.id AND s.verdict = 'AC') AS ac_submission_count
     FROM oj_problems p
     LEFT JOIN classes c ON c.id = p.class_id
     WHERE ${scopeClause}
     ORDER BY p.sort_order ASC, p.id ASC`,
    scopeArgs
  );

  const userStats = new Map<
    number,
    { bestScore: number; attempts: number; hasAc: boolean }
  >();
  if (user) {
    const subRows = await db.queryAll<{
      problem_id: number;
      best_score: number;
      attempts: number;
      ac_cnt: number;
    }>(
      `SELECT problem_id,
              MAX(score) AS best_score,
              COUNT(*) AS attempts,
              SUM(CASE WHEN verdict = 'AC' THEN 1 ELSE 0 END) AS ac_cnt
       FROM oj_submissions
       WHERE user_id = ?
       GROUP BY problem_id`,
      [user.id]
    );
    for (const sr of subRows) {
      userStats.set(Number(sr.problem_id), {
        bestScore: Number(sr.best_score ?? 0),
        attempts: Number(sr.attempts ?? 0),
        hasAc: Number(sr.ac_cnt ?? 0) > 0,
      });
    }
  }

  return rows.map((raw) => {
    const r = toPlain<Record<string, unknown>>(raw);
    const id = Number(r.id);
    const st = userStats.get(id);
    let userStatus: OjProblemListItem["user_status"] = "TODO";
    if (st) {
      if (st.hasAc || st.bestScore >= 100) userStatus = "AC";
      else if (st.bestScore > 0) userStatus = "PA";
      else userStatus = "ATTEMPTED";
    }
    return {
      id,
      slug: String(r.slug),
      code: String(r.code),
      title: String(r.title),
      difficulty: r.difficulty as Difficulty,
      exam_ym: String(r.exam_ym ?? ""),
      tags: parseJsonSafe<string[]>(r.tags_json, []),
      time_limit_ms: Number(r.time_limit_ms ?? 1000),
      memory_limit_mb: Number(r.memory_limit_mb ?? 256),
      class_id: r.class_id === null || r.class_id === undefined ? null : Number(r.class_id),
      class_name: r.class_name ? String(r.class_name) : null,
      is_published: Boolean(Number(r.is_published)),
      is_builtin: r.created_by === null || r.created_by === undefined,
      sort_order: Number(r.sort_order ?? 100),
      test_case_count: Number(r.test_case_count ?? 0),
      submission_count: Number(r.submission_count ?? 0),
      ac_submission_count: Number(r.ac_submission_count ?? 0),
      user_status: userStatus,
      user_best_score: st ? st.bestScore : null,
      user_attempts: st ? st.attempts : 0,
    };
  });
}

export async function canUserAccessProblem(
  user: AuthUser | null,
  problemRow: { id: number; class_id: number | null; created_by: number | null; is_published: number }
): Promise<boolean> {
  if (user?.role === "teacher") {
    if (problemRow.created_by === null || Number(problemRow.created_by) === user.id) {
      return true;
    }
    if (problemRow.class_id === null) return true;
    const classIds = await getUserVisibleClassIds(user);
    return classIds.includes(Number(problemRow.class_id));
  }
  if (!Number(problemRow.is_published)) return false;
  if (problemRow.class_id === null) return true;
  if (!user) return false;
  const classIds = await getUserVisibleClassIds(user);
  return classIds.includes(Number(problemRow.class_id));
}

export async function getOjProblemDetailBySlug(
  slug: string,
  user: AuthUser | null
): Promise<OjProblemDetail | null> {
  const db = await getDb();
  const row = await db.queryOne<Record<string, unknown>>(
    `SELECT p.*, c.name AS class_name
     FROM oj_problems p
     LEFT JOIN classes c ON c.id = p.class_id
     WHERE p.slug = ?`,
    [slug]
  );
  if (!row) return null;
  const r = toPlain<Record<string, unknown>>(row);
  const accessRow = {
    id: Number(r.id),
    class_id: r.class_id === null || r.class_id === undefined ? null : Number(r.class_id),
    created_by: r.created_by === null || r.created_by === undefined ? null : Number(r.created_by),
    is_published: Number(r.is_published ?? 0),
  };
  if (!(await canUserAccessProblem(user, accessRow))) {
    return null;
  }

  const testCases = await getProblemTestCases(accessRow.id);
  const subtasks = buildSubtaskSummaries(testCases);

  let userStatus: OjProblemDetail["user_status"] = "TODO";
  let userBestScore: number | null = null;
  let hasAc = false;

  if (user) {
    const stat = await db.queryOne<{ best_score: number | null; cnt: number; ac_cnt: number }>(
      `SELECT MAX(score) AS best_score,
              COUNT(*) AS cnt,
              SUM(CASE WHEN verdict = 'AC' THEN 1 ELSE 0 END) AS ac_cnt
       FROM oj_submissions
       WHERE user_id = ? AND problem_id = ?`,
      [user.id, accessRow.id]
    );
    if (stat && Number(stat.cnt) > 0) {
      userBestScore = Number(stat.best_score ?? 0);
      hasAc = Number(stat.ac_cnt ?? 0) > 0;
      if (hasAc || userBestScore >= 100) userStatus = "AC";
      else if (userBestScore > 0) userStatus = "PA";
      else userStatus = "ATTEMPTED";
    }
  }

  const editorialUnlocked = user?.role === "teacher" || hasAc;

  return {
    id: accessRow.id,
    slug: String(r.slug),
    code: String(r.code),
    exam_ym: String(r.exam_ym ?? ""),
    title: String(r.title),
    difficulty: r.difficulty as Difficulty,
    tags: parseJsonSafe<string[]>(r.tags_json, []),
    time_limit_ms: Number(r.time_limit_ms ?? 1000),
    memory_limit_mb: Number(r.memory_limit_mb ?? 256),
    statement_md: String(r.statement_md ?? ""),
    input_format: String(r.input_format ?? ""),
    output_format: String(r.output_format ?? ""),
    constraints_text: String(r.constraints_text ?? ""),
    samples: parseJsonSafe<OjSampleCase[]>(r.samples_json, []),
    starter_python: String(r.starter_python ?? ""),
    starter_cpp: String(r.starter_cpp ?? ""),
    subtasks,
    class_id: accessRow.class_id,
    class_name: r.class_name ? String(r.class_name) : null,
    is_published: Boolean(accessRow.is_published),
    is_builtin: accessRow.created_by === null,
    editorial_unlocked: editorialUnlocked,
    editorial_md: editorialUnlocked ? String(r.editorial_md ?? "") : null,
    user_status: userStatus,
    user_best_score: userBestScore,
  };
}

export async function listUserSubmissions(
  userId: number,
  problemId?: number | null,
  limit = 40
): Promise<OjSubmissionSummary[]> {
  const db = await getDb();
  const where = problemId ? "s.user_id = ? AND s.problem_id = ?" : "s.user_id = ?";
  const args: Array<number | string | null> = problemId ? [userId, problemId] : [userId];
  args.push(limit);

  const rows = await db.queryAll<Record<string, unknown>>(
    `SELECT s.id, s.problem_id, s.user_id, s.language, s.verdict, s.score,
            s.passed_cases, s.total_cases, s.runtime_ms, s.memory_kb,
            s.runner_mode, s.created_at,
            p.code AS problem_code, p.slug AS problem_slug, p.title AS problem_title
     FROM oj_submissions s
     JOIN oj_problems p ON p.id = s.problem_id
     WHERE ${where}
     ORDER BY s.id DESC
     LIMIT ?`,
    args
  );

  return rows.map((raw) => {
    const r = toPlain<Record<string, unknown>>(raw);
    return {
      id: Number(r.id),
      problem_id: Number(r.problem_id),
      problem_code: String(r.problem_code),
      problem_slug: String(r.problem_slug),
      problem_title: String(r.problem_title),
      user_id: r.user_id === null ? null : Number(r.user_id),
      language: r.language as OjLanguage,
      verdict: r.verdict as OjVerdict,
      score: Number(r.score ?? 0),
      passed_cases: Number(r.passed_cases ?? 0),
      total_cases: Number(r.total_cases ?? 0),
      runtime_ms: Number(r.runtime_ms ?? 0),
      memory_kb: Number(r.memory_kb ?? 0),
      runner_mode: String(r.runner_mode ?? "vercel-sandbox"),
      created_at: String(r.created_at),
    };
  });
}

export async function getSubmissionDetailById(
  submissionId: number
): Promise<OjSubmissionDetail | null> {
  const db = await getDb();
  const row = await db.queryOne<Record<string, unknown>>(
    `SELECT s.*, p.code AS problem_code, p.slug AS problem_slug, p.title AS problem_title,
            u.display_name AS student_name, u.username AS student_username
     FROM oj_submissions s
     JOIN oj_problems p ON p.id = s.problem_id
     LEFT JOIN users u ON u.id = s.user_id
     WHERE s.id = ?`,
    [submissionId]
  );
  if (!row) return null;
  const r = toPlain<Record<string, unknown>>(row);
  const testCases = await getProblemTestCases(Number(r.problem_id));
  const subtaskSummaries = buildSubtaskSummaries(testCases);
  const caseResults = parseJsonSafe<OjCaseResult[]>(r.case_results_json, []);

  return {
    id: Number(r.id),
    problem_id: Number(r.problem_id),
    problem_code: String(r.problem_code),
    problem_slug: String(r.problem_slug),
    problem_title: String(r.problem_title),
    user_id: r.user_id === null ? null : Number(r.user_id),
    student_name: r.student_name ? String(r.student_name) : undefined,
    student_username: r.student_username ? String(r.student_username) : undefined,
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
    subtasks: reconstructSubtasksFromCases(caseResults, subtaskSummaries),
  };
}

export async function buildOjScoreboard(
  user: AuthUser | null,
  requestedClassId: number | null
): Promise<OjScoreboardPayload> {
  const db = await getDb();
  let classes: Array<{ id: number; name: string; join_code: string }> = [];

  if (user?.role === "teacher") {
    const rows = await db.queryAll<{ id: number; name: string; join_code: string }>(
      "SELECT id, name, join_code FROM classes WHERE teacher_id = ? ORDER BY id ASC",
      [user.id]
    );
    classes = rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      join_code: String(r.join_code),
    }));
  } else if (user?.role === "student") {
    const rows = await db.queryAll<{ id: number; name: string; join_code: string }>(
      `SELECT c.id, c.name, c.join_code
       FROM classes c
       JOIN class_members cm ON cm.class_id = c.id
       WHERE cm.student_id = ?
       ORDER BY c.id ASC`,
      [user.id]
    );
    classes = rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      join_code: String(r.join_code),
    }));
  }

  let selectedClassId: number | null = null;
  if (requestedClassId && classes.some((c) => c.id === requestedClassId)) {
    selectedClassId = requestedClassId;
  } else if (classes.length > 0) {
    selectedClassId = classes[0].id;
  }

  if (!selectedClassId) {
    return { classes, selectedClassId: null, problems: [], rows: [] };
  }

  const problemRows = await db.queryAll<{
    id: number;
    code: string;
    slug: string;
    title: string;
  }>(
    `SELECT id, code, slug, title
     FROM oj_problems
     WHERE is_published = 1 AND (class_id IS NULL OR class_id = ?)
     ORDER BY sort_order ASC, id ASC`,
    [selectedClassId]
  );
  const problems = problemRows.map((r) => ({
    id: Number(r.id),
    code: String(r.code),
    slug: String(r.slug),
    title: String(r.title),
  }));

  const studentRows = await db.queryAll<{
    id: number;
    username: string;
    display_name: string;
  }>(
    `SELECT u.id, u.username, u.display_name
     FROM class_members cm
     JOIN users u ON u.id = cm.student_id
     WHERE cm.class_id = ? AND u.role = 'student'
     ORDER BY u.username ASC`,
    [selectedClassId]
  );

  if (studentRows.length === 0 || problems.length === 0) {
    return {
      classes,
      selectedClassId,
      problems,
      rows: studentRows.map((s, idx) => ({
        rank: idx + 1,
        studentId: Number(s.id),
        username: String(s.username),
        displayName: String(s.display_name),
        solvedCount: 0,
        totalScore: 0,
        totalAttempts: 0,
        totalRuntimeMs: 0,
        cells: {},
      })),
    };
  }

  const sIds = studentRows.map((s) => Number(s.id));
  const pIds = problems.map((p) => p.id);
  const sPh = sIds.map(() => "?").join(",");
  const pPh = pIds.map(() => "?").join(",");

  const subRows = await db.queryAll<{
    user_id: number;
    problem_id: number;
    best_score: number;
    attempts: number;
    ac_cnt: number;
    best_runtime: number | null;
  }>(
    `SELECT user_id,
            problem_id,
            MAX(score) AS best_score,
            COUNT(*) AS attempts,
            SUM(CASE WHEN verdict = 'AC' THEN 1 ELSE 0 END) AS ac_cnt,
            MIN(CASE WHEN verdict = 'AC' THEN runtime_ms ELSE NULL END) AS best_runtime
     FROM oj_submissions
     WHERE user_id IN (${sPh}) AND problem_id IN (${pPh})
     GROUP BY user_id, problem_id`,
    [...sIds, ...pIds]
  );

  const byStudent = new Map<number, OjScoreboardRow["cells"]>();
  for (const sr of subRows) {
    const uid = Number(sr.user_id);
    const pid = Number(sr.problem_id);
    const bestScore = Number(sr.best_score ?? 0);
    const hasAc = Number(sr.ac_cnt ?? 0) > 0;
    const status: "AC" | "PA" | "ATTEMPTED" =
      hasAc || bestScore >= 100 ? "AC" : bestScore > 0 ? "PA" : "ATTEMPTED";
    const cells = byStudent.get(uid) ?? {};
    cells[pid] = {
      bestScore,
      status,
      attempts: Number(sr.attempts ?? 0),
      bestRuntimeMs: Number(sr.best_runtime ?? 0),
    };
    byStudent.set(uid, cells);
  }

  const rows: OjScoreboardRow[] = studentRows.map((s) => {
    const uid = Number(s.id);
    const cells = byStudent.get(uid) ?? {};
    let solvedCount = 0;
    let totalScore = 0;
    let totalAttempts = 0;
    let totalRuntimeMs = 0;
    for (const c of Object.values(cells)) {
      if (c.status === "AC") {
        solvedCount += 1;
        totalRuntimeMs += c.bestRuntimeMs;
      }
      totalScore += c.bestScore;
      totalAttempts += c.attempts;
    }
    return {
      rank: 0,
      studentId: uid,
      username: String(s.username),
      displayName: String(s.display_name),
      solvedCount,
      totalScore,
      totalAttempts,
      totalRuntimeMs,
      cells,
    };
  });

  rows.sort((a, b) => {
    if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.totalRuntimeMs !== b.totalRuntimeMs) return a.totalRuntimeMs - b.totalRuntimeMs;
    return a.username.localeCompare(b.username);
  });

  rows.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  return { classes, selectedClassId, problems, rows };
}

export async function listTeacherOjProblems(
  teacherId: number
): Promise<OjProblemAdminRecord[]> {
  const db = await getDb();
  const rows = await db.queryAll<Record<string, unknown>>(
    `SELECT p.*, c.name AS class_name
     FROM oj_problems p
     LEFT JOIN classes c ON c.id = p.class_id
     WHERE p.created_by IS NULL OR p.created_by = ? OR c.teacher_id = ?
     ORDER BY p.sort_order ASC, p.id ASC`,
    [teacherId, teacherId]
  );

  const result: OjProblemAdminRecord[] = [];
  for (const raw of rows) {
    const r = toPlain<Record<string, unknown>>(raw);
    const id = Number(r.id);
    const cases = await getProblemTestCases(id);
    result.push({
      id,
      slug: String(r.slug),
      code: String(r.code),
      title: String(r.title),
      difficulty: r.difficulty as Difficulty,
      exam_ym: String(r.exam_ym ?? ""),
      tags: parseJsonSafe<string[]>(r.tags_json, []),
      time_limit_ms: Number(r.time_limit_ms ?? 1000),
      memory_limit_mb: Number(r.memory_limit_mb ?? 256),
      statement_md: String(r.statement_md ?? ""),
      input_format: String(r.input_format ?? ""),
      output_format: String(r.output_format ?? ""),
      constraints_text: String(r.constraints_text ?? ""),
      samples: parseJsonSafe<OjSampleCase[]>(r.samples_json, []),
      starter_python: String(r.starter_python ?? ""),
      starter_cpp: String(r.starter_cpp ?? ""),
      editorial_md: String(r.editorial_md ?? ""),
      created_by: r.created_by === null || r.created_by === undefined ? null : Number(r.created_by),
      class_id: r.class_id === null || r.class_id === undefined ? null : Number(r.class_id),
      class_name: r.class_name ? String(r.class_name) : null,
      is_published: Boolean(Number(r.is_published)),
      is_builtin: r.created_by === null || r.created_by === undefined,
      sort_order: Number(r.sort_order ?? 100),
      created_at: String(r.created_at),
      updated_at: String(r.updated_at),
      test_cases: cases,
    });
  }
  return result;
}
