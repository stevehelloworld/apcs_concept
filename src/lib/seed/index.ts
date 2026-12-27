import { randomBytes, scryptSync } from "node:crypto";
import type { DbClient } from "../db";
import { SEED_TOPICS } from "./topics";
import { SEED_QUESTIONS_CONTROL_FLOW } from "./q-control-flow";
import { SEED_QUESTIONS_LOOPS_RANGE } from "./q-loops-range";
import { SEED_QUESTIONS_LISTS_GRID } from "./q-lists-grid";
import { SEED_QUESTIONS_FUNCTIONS_RECURSION } from "./q-functions-recursion";
import { SEED_QUESTIONS_ALGORITHMS_COMPLEXITY } from "./q-algorithms-complexity";
import { SEED_MOCK_QUESTIONS_PART1 } from "./q-mock-part1";
import { SEED_MOCK_QUESTIONS_PART2 } from "./q-mock-part2";
import { SEED_MOCK_QUESTIONS_SORTING } from "./q-mock-sorting";
import { SEED_MOCK_QUESTIONS_APCS_A } from "./q-mock-apcs-a";
import { SEED_MOCK_QUESTIONS_APCS_B } from "./q-mock-apcs-b";
import { SEED_OJ_PROBLEMS } from "./oj-problems";

export const SEED_SCHEMA_VERSION = "2026-12-27-v5";

function createPasswordHash(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function ensureUniqueBuiltinOfficialRefIndex(db: DbClient): Promise<void> {
  const duplicates = await db.queryAll<{
    official_ref: string;
    keep_id: number;
  }>(
    `SELECT official_ref, MIN(id) AS keep_id
     FROM questions
     WHERE created_by IS NULL AND official_ref IS NOT NULL
     GROUP BY official_ref
     HAVING COUNT(*) > 1`
  );

  if (duplicates.length > 0) {
    const repairStmts: Array<{ sql: string; args: Array<string | number | null> }> = [];
    for (const dup of duplicates) {
      const keepId = Number(dup.keep_id);
      repairStmts.push({
        sql: `UPDATE attempts
              SET question_id = ?
              WHERE question_id IN (
                SELECT id FROM questions
                WHERE created_by IS NULL AND official_ref = ? AND id <> ?
              )`,
        args: [keepId, dup.official_ref, keepId],
      });
      repairStmts.push({
        sql: `DELETE FROM questions
              WHERE created_by IS NULL AND official_ref = ? AND id <> ?`,
        args: [dup.official_ref, keepId],
      });
    }
    await db.execBatch(repairStmts);
  }

  try {
    await db.run(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_builtin_official_ref
       ON questions(official_ref)
       WHERE created_by IS NULL AND official_ref IS NOT NULL`
    );
  } catch {
    // Ignore benign concurrent DDL race when two cold serverless workers create the index simultaneously.
  }
}

async function ensureUniqueOjTestCasesIndex(db: DbClient): Promise<void> {
  const dupRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM (
       SELECT 1
       FROM oj_test_cases
       GROUP BY problem_id, sort_order
       HAVING COUNT(*) > 1
     ) dup_cases`
  );

  if (Number(dupRow?.cnt ?? 0) > 0) {
    await db.run(
      `DELETE FROM oj_test_cases
       WHERE id NOT IN (
         SELECT MIN(id)
         FROM oj_test_cases
         GROUP BY problem_id, sort_order
       )`
    );
  }

  try {
    await db.run(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_oj_test_cases_problem_sort
       ON oj_test_cases(problem_id, sort_order)`
    );
  } catch {
    // Ignore benign concurrent DDL race when two cold serverless workers create the index simultaneously.
  }
}

export async function syncSupplementalSeedQuestions(db: DbClient): Promise<void> {
  await ensureUniqueBuiltinOfficialRefIndex(db);

  const supplemental = [
    ...SEED_MOCK_QUESTIONS_PART1,
    ...SEED_MOCK_QUESTIONS_PART2,
    ...SEED_MOCK_QUESTIONS_SORTING,
    ...SEED_MOCK_QUESTIONS_APCS_A,
    ...SEED_MOCK_QUESTIONS_APCS_B,
  ];
  const existingRows = await db.queryAll<{ official_ref: string | null }>(
    "SELECT official_ref FROM questions WHERE created_by IS NULL AND official_ref LIKE 'SIM-%'"
  );
  const existingSet = new Set(
    existingRows.map((r) => r.official_ref).filter((x): x is string => Boolean(x))
  );
  const missing = supplemental.filter((q) => !existingSet.has(q.official_ref));
  if (missing.length === 0) return;

  const topicRows = await db.queryAll<{ id: number; slug: string }>(
    "SELECT id, slug FROM topics"
  );
  const topicSlugToId = new Map(topicRows.map((t) => [t.slug, Number(t.id)]));

  const stmts = missing
    .map((q) => {
      const topicId = topicSlugToId.get(q.topic_slug);
      if (!topicId) return null;
      return {
        sql: `INSERT OR IGNORE INTO questions (
          topic_id, official_ref, title, prompt, code, question_type,
          difficulty, options_json, correct_option, explanation, trace_steps_json,
          created_by, class_id, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1)`,
        args: [
          topicId,
          q.official_ref,
          q.title,
          q.prompt,
          q.code,
          q.question_type,
          q.difficulty,
          JSON.stringify(q.options),
          q.correct_option,
          q.explanation,
          JSON.stringify(q.trace_steps),
        ],
      };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null);

  if (stmts.length > 0) {
    await db.execBatch(stmts);
  }
}

export async function syncSeedOjProblems(db: DbClient): Promise<void> {
  const existingRows = await db.queryAll<{
    id: number;
    code: string;
    exam_ym: string;
    title: string;
    difficulty: string;
    tags_json: string;
    time_limit_ms: number;
    memory_limit_mb: number;
    statement_md: string;
    input_format: string;
    output_format: string;
    constraints_text: string;
    samples_json: string;
    starter_python: string;
    starter_cpp: string;
    editorial_md: string;
    sort_order: number;
  }>(
    `SELECT id, code, exam_ym, title, difficulty, tags_json, time_limit_ms, memory_limit_mb,
            statement_md, input_format, output_format, constraints_text, samples_json,
            starter_python, starter_cpp, editorial_md, sort_order
     FROM oj_problems
     WHERE created_by IS NULL`
  );
  const existingByCode = new Map(existingRows.map((r) => [String(r.code), r]));

  const updateStmts: Array<{ sql: string; args: Array<string | number | null> }> = [];
  const insertStmts: Array<{ sql: string; args: Array<string | number | null> }> = [];

  for (const problem of SEED_OJ_PROBLEMS) {
    const tagsJson = JSON.stringify(problem.tags);
    const samplesJson = JSON.stringify(problem.samples);
    const existing = existingByCode.get(problem.code);
    if (existing) {
      const changed =
        String(existing.exam_ym ?? "") !== problem.exam_ym ||
        String(existing.title ?? "") !== problem.title ||
        String(existing.difficulty ?? "") !== problem.difficulty ||
        String(existing.tags_json ?? "[]") !== tagsJson ||
        Number(existing.time_limit_ms ?? 1000) !== problem.time_limit_ms ||
        Number(existing.memory_limit_mb ?? 256) !== problem.memory_limit_mb ||
        String(existing.statement_md ?? "") !== problem.statement_md ||
        String(existing.input_format ?? "") !== problem.input_format ||
        String(existing.output_format ?? "") !== problem.output_format ||
        String(existing.constraints_text ?? "") !== problem.constraints_text ||
        String(existing.samples_json ?? "[]") !== samplesJson ||
        String(existing.starter_python ?? "") !== problem.starter_python ||
        String(existing.starter_cpp ?? "") !== problem.starter_cpp ||
        String(existing.editorial_md ?? "") !== problem.editorial_md ||
        Number(existing.sort_order ?? 100) !== problem.sort_order;

      if (changed) {
        updateStmts.push({
          sql: `UPDATE oj_problems
                SET exam_ym = ?, title = ?, difficulty = ?, tags_json = ?,
                    time_limit_ms = ?, memory_limit_mb = ?,
                    statement_md = ?, input_format = ?, output_format = ?, constraints_text = ?,
                    samples_json = ?, starter_python = ?, starter_cpp = ?, editorial_md = ?,
                    sort_order = ?, updated_at = datetime('now')
                WHERE code = ? AND created_by IS NULL`,
          args: [
            problem.exam_ym,
            problem.title,
            problem.difficulty,
            tagsJson,
            problem.time_limit_ms,
            problem.memory_limit_mb,
            problem.statement_md,
            problem.input_format,
            problem.output_format,
            problem.constraints_text,
            samplesJson,
            problem.starter_python,
            problem.starter_cpp,
            problem.editorial_md,
            problem.sort_order,
            problem.code,
          ],
        });
      }
      continue;
    }

    insertStmts.push({
      sql: `INSERT OR IGNORE INTO oj_problems (
        slug, code, exam_ym, title, difficulty, tags_json, time_limit_ms, memory_limit_mb,
        statement_md, input_format, output_format, constraints_text, samples_json,
        starter_python, starter_cpp, editorial_md, created_by, class_id,
        is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1, ?)`,
      args: [
        problem.slug,
        problem.code,
        problem.exam_ym,
        problem.title,
        problem.difficulty,
        tagsJson,
        problem.time_limit_ms,
        problem.memory_limit_mb,
        problem.statement_md,
        problem.input_format,
        problem.output_format,
        problem.constraints_text,
        samplesJson,
        problem.starter_python,
        problem.starter_cpp,
        problem.editorial_md,
        problem.sort_order,
      ],
    });
  }

  for (let i = 0; i < updateStmts.length; i += 30) {
    await db.execBatch(updateStmts.slice(i, i + 30));
  }
  for (let i = 0; i < insertStmts.length; i += 30) {
    await db.execBatch(insertStmts.slice(i, i + 30));
  }

  await ensureUniqueOjTestCasesIndex(db);

  const allBuiltinRows = await db.queryAll<{ id: number; code: string }>(
    "SELECT id, code FROM oj_problems WHERE created_by IS NULL"
  );
  const codeToId = new Map(allBuiltinRows.map((r) => [String(r.code), Number(r.id)]));
  const builtinIds = new Set(codeToId.values());

  const existingCaseRows = await db.queryAll<{
    problem_id: number;
    sort_order: number;
    subtask_group: number;
    subtask_name: string;
    subtask_points: number;
    is_sample: number;
    stdin_text: string;
    expected_output: string;
  }>(
    `SELECT problem_id, sort_order, subtask_group, subtask_name, subtask_points,
            is_sample, stdin_text, expected_output
     FROM oj_test_cases`
  );
  const existingCaseMap = new Map<string, (typeof existingCaseRows)[number]>();
  for (const row of existingCaseRows) {
    const pid = Number(row.problem_id);
    if (!builtinIds.has(pid)) continue;
    existingCaseMap.set(`${pid}:${Number(row.sort_order)}`, row);
  }

  const caseStmts: Array<{ sql: string; args: Array<string | number | null> }> = [];
  for (const problem of SEED_OJ_PROBLEMS) {
    const problemId = codeToId.get(problem.code);
    if (!problemId) continue;
    for (const tc of problem.test_cases) {
      const existingCase = existingCaseMap.get(`${problemId}:${tc.sort_order}`);
      const isSampleInt = tc.is_sample ? 1 : 0;
      if (!existingCase) {
        caseStmts.push({
          sql: `INSERT OR IGNORE INTO oj_test_cases (
            problem_id, subtask_group, subtask_name, subtask_points,
            is_sample, stdin_text, expected_output, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            problemId,
            tc.subtask_group,
            tc.subtask_name,
            tc.subtask_points,
            isSampleInt,
            tc.stdin_text,
            tc.expected_output,
            tc.sort_order,
          ],
        });
      } else if (
        Number(existingCase.subtask_group) !== tc.subtask_group ||
        String(existingCase.subtask_name ?? "") !== tc.subtask_name ||
        Number(existingCase.subtask_points) !== tc.subtask_points ||
        Number(existingCase.is_sample) !== isSampleInt ||
        String(existingCase.stdin_text ?? "") !== tc.stdin_text ||
        String(existingCase.expected_output ?? "") !== tc.expected_output
      ) {
        caseStmts.push({
          sql: `UPDATE oj_test_cases
                SET subtask_group = ?, subtask_name = ?, subtask_points = ?,
                    is_sample = ?, stdin_text = ?, expected_output = ?
                WHERE problem_id = ? AND sort_order = ?`,
          args: [
            tc.subtask_group,
            tc.subtask_name,
            tc.subtask_points,
            isSampleInt,
            tc.stdin_text,
            tc.expected_output,
            problemId,
            tc.sort_order,
          ],
        });
      }
    }
  }

  for (let i = 0; i < caseStmts.length; i += 80) {
    await db.execBatch(caseStmts.slice(i, i + 80));
  }
}

export async function seedDatabaseIfEmpty(db: DbClient): Promise<void> {
  const topicCount = await db.queryOne<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM topics"
  );
  if (topicCount && Number(topicCount.cnt) > 0) {
    await syncSupplementalSeedQuestions(db);
    await syncSeedOjProblems(db);
    return;
  }

  // 1. Insert 5 Topics (idempotent batch)
  await db.execBatch(
    SEED_TOPICS.map((topic) => ({
      sql: `INSERT OR IGNORE INTO topics (
        slug, title, subtitle, summary, exam_weight, study_minutes,
        sort_order, visualizer_type, core_concepts_json, pitfalls_json, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        topic.slug,
        topic.title,
        topic.subtitle,
        topic.summary,
        topic.exam_weight,
        topic.study_minutes,
        topic.sort_order,
        topic.visualizer_type,
        JSON.stringify(topic.core_concepts),
        JSON.stringify(topic.pitfalls),
        topic.is_published ? 1 : 0,
      ],
    }))
  );

  const topicRows = await db.queryAll<{ id: number; slug: string }>(
    "SELECT id, slug FROM topics"
  );
  const topicSlugToId = new Map(topicRows.map((t) => [t.slug, Number(t.id)]));

  // 2. Insert 30 Official APCS 0915 Python Questions (if table empty)
  await ensureUniqueBuiltinOfficialRefIndex(db);
  const qCount = await db.queryOne<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM questions"
  );
  if (!qCount || Number(qCount.cnt) === 0) {
    const allQuestions = [
      ...SEED_QUESTIONS_CONTROL_FLOW,
      ...SEED_QUESTIONS_LOOPS_RANGE,
      ...SEED_QUESTIONS_LISTS_GRID,
      ...SEED_QUESTIONS_FUNCTIONS_RECURSION,
      ...SEED_QUESTIONS_ALGORITHMS_COMPLEXITY,
    ];

    await db.execBatch(
      allQuestions.map((q) => {
        const topicId = topicSlugToId.get(q.topic_slug);
        if (!topicId) {
          throw new Error(`Missing topic_id for slug ${q.topic_slug}`);
        }
        return {
          sql: `INSERT OR IGNORE INTO questions (
            topic_id, official_ref, title, prompt, code, question_type,
            difficulty, options_json, correct_option, explanation, trace_steps_json,
            created_by, class_id, is_published
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1)`,
          args: [
            topicId,
            q.official_ref,
            q.title,
            q.prompt,
            q.code,
            q.question_type,
            q.difficulty,
            JSON.stringify(q.options),
            q.correct_option,
            q.explanation,
            JSON.stringify(q.trace_steps),
          ],
        };
      })
    );
  }

  await syncSupplementalSeedQuestions(db);

  const questionRows = await db.queryAll<{ id: number; official_ref: string | null }>(
    "SELECT id, official_ref FROM questions WHERE official_ref IS NOT NULL"
  );
  const refToQuestionId = new Map<string, number>();
  for (const r of questionRows) {
    if (r.official_ref) refToQuestionId.set(r.official_ref, Number(r.id));
  }

  // 3. Insert Demo Teachers and Students (idempotent)
  const teacherHash = createPasswordHash("teacher123");
  const studentHash = createPasswordHash("student123");

  await db.execBatch([
    {
      sql: "INSERT OR IGNORE INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["teacher_lin", "林老師（高二資訊甲班）", teacherHash, "teacher"],
    },
    {
      sql: "INSERT OR IGNORE INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["teacher_chen", "陳老師（APCS 衝刺班）", teacherHash, "teacher"],
    },
    {
      sql: "INSERT OR IGNORE INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["stu_wang", "王小明", studentHash, "student"],
    },
    {
      sql: "INSERT OR IGNORE INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["stu_lee", "李佳穎", studentHash, "student"],
    },
    {
      sql: "INSERT OR IGNORE INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["stu_chang", "張宇軒", studentHash, "student"],
    },
    {
      sql: "INSERT OR IGNORE INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["stu_wu", "吳承翰", studentHash, "student"],
    },
  ]);

  const userRows = await db.queryAll<{ id: number; username: string }>(
    "SELECT id, username FROM users"
  );
  const userByName = new Map(userRows.map((u) => [u.username, Number(u.id)]));

  const linId = userByName.get("teacher_lin")!;
  const chenId = userByName.get("teacher_chen")!;
  const wangId = userByName.get("stu_wang")!;
  const leeId = userByName.get("stu_lee")!;
  const changId = userByName.get("stu_chang")!;
  const wuId = userByName.get("stu_wu")!;

  // 4. Insert Demo Classes (idempotent)
  await db.execBatch([
    {
      sql: "INSERT OR IGNORE INTO classes (name, description, join_code, teacher_id) VALUES (?, ?, ?, ?)",
      args: [
        "高二資訊甲班",
        "115 學年度高二 Python 程式識讀與追蹤能力培訓班",
        "APCS2A",
        linId,
      ],
    },
    {
      sql: "INSERT OR IGNORE INTO classes (name, description, join_code, teacher_id) VALUES (?, ?, ?, ?)",
      args: [
        "APCS 衝刺班",
        "針對遞迴、搜尋邊界與演算法題型強化之密集班",
        "APCS99",
        chenId,
      ],
    },
  ]);

  const classRows = await db.queryAll<{ id: number; join_code: string }>(
    "SELECT id, join_code FROM classes"
  );
  const classByCode = new Map(classRows.map((c) => [c.join_code, Number(c.id)]));
  const class2aId = classByCode.get("APCS2A")!;
  const class99Id = classByCode.get("APCS99")!;

  // 5. Enroll Students into Classes (idempotent)
  await db.execBatch([
    { sql: "INSERT OR IGNORE INTO class_members (class_id, student_id) VALUES (?, ?)", args: [class2aId, wangId] },
    { sql: "INSERT OR IGNORE INTO class_members (class_id, student_id) VALUES (?, ?)", args: [class2aId, leeId] },
    { sql: "INSERT OR IGNORE INTO class_members (class_id, student_id) VALUES (?, ?)", args: [class2aId, changId] },
    { sql: "INSERT OR IGNORE INTO class_members (class_id, student_id) VALUES (?, ?)", args: [class99Id, wuId] },
  ]);

  // 6. Insert Class Assignments (if empty)
  const assignCount = await db.queryOne<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM assignments"
  );
  const qIds = (refs: string[]) =>
    JSON.stringify(refs.map((r) => refToQuestionId.get(r)).filter(Boolean));

  if (!assignCount || Number(assignCount.cnt) === 0) {
    await db.execBatch([
      {
        sql: `INSERT INTO assignments (class_id, title, description, question_ids_json, due_date, is_published, created_by)
              VALUES (?, ?, ?, ?, ?, 1, ?)`,
        args: [
          class2aId,
          "第一週：條件遮蔽與迴圈追蹤特訓",
          "先完成主題 1、2 視覺化實驗後作答本任務，重點檢驗 Q17 區間遮蔽與 Q19 負步長邊界。",
          qIds(["0915-Q10", "0915-Q17", "0915-Q29", "0915-Q2", "0915-Q19", "0915-Q26"]),
          "2026-12-05",
          linId,
        ],
      },
      {
        sql: `INSERT INTO assignments (class_id, title, description, question_ids_json, due_date, is_published, created_by)
              VALUES (?, ?, ?, ?, ?, 1, ?)`,
        args: [
          class99Id,
          "遞迴呼叫堆疊與演算法邊界週考",
          "針對高失分題型（遞迴展開與二分搜尋邊界反例）進行實戰練習。",
          qIds(["0915-Q8", "0915-Q11", "0915-Q16", "0915-Q4", "0915-Q22", "0915-Q28"]),
          "2026-12-07",
          chenId,
        ],
      },
    ]);
  }

  const assignRows = await db.queryAll<{ id: number; class_id: number }>(
    "SELECT id, class_id FROM assignments ORDER BY id ASC"
  );
  const assign1Id = assignRows.find((a) => Number(a.class_id) === class2aId)?.id ?? null;
  const assign2Id = assignRows.find((a) => Number(a.class_id) === class99Id)?.id ?? null;

  // 7. Insert Realistic Seed Attempts (if empty)
  const attemptCount = await db.queryOne<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM attempts"
  );
  if (!attemptCount || Number(attemptCount.cnt) === 0) {
    const attemptStatements: Array<{ sql: string; args: (string | number | null)[] }> = [];
    const addAttempt = (
      userId: number,
      ref: string,
      assignmentId: number | null,
      selected: "A" | "B" | "C" | "D",
      correct: "A" | "B" | "C" | "D",
      sec: number,
      createdAt: string
    ) => {
      const qId = refToQuestionId.get(ref);
      if (!qId) return;
      attemptStatements.push({
        sql: `INSERT INTO attempts (
          user_id, question_id, assignment_id, selected_option, is_correct, duration_sec, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [userId, qId, assignmentId, selected, selected === correct ? 1 : 0, sec, createdAt],
      });
    };

    // APCS2A (teacher_lin) initial analytics data
    addAttempt(wangId, "0915-Q10", assign1Id, "D", "D", 32, "2026-11-20 10:12:00");
    addAttempt(wangId, "0915-Q17", assign1Id, "D", "B", 48, "2026-11-20 10:14:00");
    addAttempt(wangId, "0915-Q29", assign1Id, "B", "B", 41, "2026-11-20 10:16:00");
    addAttempt(wangId, "0915-Q2", assign1Id, "A", "A", 29, "2026-11-20 10:18:00");
    addAttempt(wangId, "0915-Q19", assign1Id, "D", "C", 54, "2026-11-20 10:21:00");
    addAttempt(wangId, "0915-Q15", null, "A", "C", 61, "2026-11-21 15:02:00");
    addAttempt(wangId, "0915-Q1", null, "B", "C", 45, "2026-11-21 15:05:00");

    addAttempt(leeId, "0915-Q10", assign1Id, "D", "D", 25, "2026-11-20 11:02:00");
    addAttempt(leeId, "0915-Q17", assign1Id, "B", "B", 38, "2026-11-20 11:04:00");
    addAttempt(leeId, "0915-Q29", assign1Id, "B", "B", 33, "2026-11-20 11:07:00");
    addAttempt(leeId, "0915-Q2", assign1Id, "A", "A", 22, "2026-11-20 11:09:00");
    addAttempt(leeId, "0915-Q19", assign1Id, "C", "C", 40, "2026-11-20 11:11:00");
    addAttempt(leeId, "0915-Q26", assign1Id, "D", "D", 28, "2026-11-20 11:13:00");
    addAttempt(leeId, "0915-Q30", null, "D", "D", 31, "2026-11-21 19:10:00");

    addAttempt(changId, "0915-Q10", assign1Id, "C", "D", 37, "2026-11-21 09:30:00");
    addAttempt(changId, "0915-Q17", assign1Id, "D", "B", 44, "2026-11-21 09:33:00");
    addAttempt(changId, "0915-Q29", assign1Id, "A", "B", 52, "2026-11-21 09:36:00");
    addAttempt(changId, "0915-Q26", assign1Id, "C", "D", 39, "2026-11-21 09:40:00");

    // APCS99 (teacher_chen) isolated analytics data
    addAttempt(wuId, "0915-Q8", assign2Id, "C", "C", 42, "2026-11-21 20:05:00");
    addAttempt(wuId, "0915-Q11", assign2Id, "B", "B", 24, "2026-11-21 20:07:00");
    addAttempt(wuId, "0915-Q16", assign2Id, "C", "D", 75, "2026-11-21 20:10:00");
    addAttempt(wuId, "0915-Q4", assign2Id, "D", "B", 82, "2026-11-21 20:14:00");
    addAttempt(wuId, "0915-Q22", assign2Id, "D", "D", 48, "2026-11-21 20:16:00");
    addAttempt(wuId, "0915-Q28", assign2Id, "D", "C", 64, "2026-11-21 20:20:00");

    await db.execBatch(attemptStatements);
  }

  await syncSeedOjProblems(db);
}
