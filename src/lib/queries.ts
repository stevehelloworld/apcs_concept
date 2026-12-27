import { getDb, hydrateQuestion, hydrateTopic, parseJsonSafe } from "./db";
import type {
  AuthUser,
  ExamHistoryItem,
  ExamModeId,
  ExamPaperPayload,
  MistakeNotebookItem,
  MistakeNotebookPayload,
  PublicQuestionRecord,
  QuestionType,
  StudentDashboardPayload,
  TopicRecord,
  TopicSummary,
} from "./types";
import { QUESTION_TYPE_LABELS } from "./types";

export async function listPublishedTopics(user?: AuthUser | null): Promise<TopicSummary[]> {
  const db = await getDb();

  const [topicRows, allQs, clsRows, attemptRows] = await Promise.all([
    db.queryAll<Record<string, unknown>>(
      "SELECT * FROM topics WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    ),
    db.queryAll<{
      id: number;
      topic_id: number;
      official_ref: string | null;
      question_type: QuestionType;
      class_id: number | null;
    }>(
      "SELECT id, topic_id, official_ref, question_type, class_id FROM questions WHERE is_published = 1"
    ),
    user?.role === "student"
      ? db.queryAll<{ class_id: number }>(
          "SELECT class_id FROM class_members WHERE student_id = ?",
          [user.id]
        )
      : Promise.resolve([]),
    user?.role === "student"
      ? db.queryAll<{ question_id: number; solved: number }>(
          "SELECT question_id, MAX(is_correct) AS solved FROM attempts WHERE user_id = ? GROUP BY question_id",
          [user.id]
        )
      : Promise.resolve([]),
  ]);

  const studentClassIds = clsRows.map((r) => Number(r.class_id));
  const qsByTopic = new Map<number, typeof allQs>();
  for (const q of allQs) {
    const tid = Number(q.topic_id);
    const list = qsByTopic.get(tid);
    if (list) {
      list.push(q);
    } else {
      qsByTopic.set(tid, [q]);
    }
  }

  const attemptMap = new Map<number, boolean>();
  if (user?.role === "student") {
    for (const a of attemptRows) {
      attemptMap.set(Number(a.question_id), Boolean(Number(a.solved)));
    }
  }

  return topicRows.map((raw): TopicSummary => {
    const topic = hydrateTopic(raw);
    const allTopicQs = qsByTopic.get(topic.id) ?? [];

    const qRows = allTopicQs.filter((q) => {
      if (q.class_id === null) return true;
      if (user?.role === "teacher") return true;
      return studentClassIds.includes(Number(q.class_id));
    });

    const refs = qRows
      .map((q) => q.official_ref)
      .filter((r): r is string => Boolean(r));
    const types = Array.from(new Set(qRows.map((q) => q.question_type)));

    let studentAttempted: number | undefined;
    let studentCorrect: number | undefined;

    if (user?.role === "student" && qRows.length > 0) {
      let attempted = 0;
      let correct = 0;
      for (const q of qRows) {
        const solved = attemptMap.get(Number(q.id));
        if (solved !== undefined) {
          attempted += 1;
          if (solved) correct += 1;
        }
      }
      studentAttempted = attempted;
      studentCorrect = correct;
    }

    return {
      ...topic,
      question_count: qRows.length,
      official_refs: refs,
      question_types: types,
      student_attempted: studentAttempted,
      student_correct: studentCorrect,
    };
  });
}

export async function getTopicBySlugForUser(
  slug: string,
  user: AuthUser | null
): Promise<{ topic: TopicRecord; questions: PublicQuestionRecord[] } | null> {
  const db = await getDb();
  const [row, questions] = await Promise.all([
    db.queryOne<Record<string, unknown>>(
      "SELECT * FROM topics WHERE slug = ?",
      [slug]
    ),
    queryVisibleQuestions(user, { topicSlug: slug }),
  ]);
  if (!row) return null;

  const topic = hydrateTopic(row);
  if (!topic.is_published && user?.role !== "teacher") {
    return null;
  }

  return { topic, questions };
}

export async function queryVisibleQuestions(
  user: AuthUser | null,
  filters: {
    topicSlug?: string;
    questionType?: string;
    difficulty?: string;
    source?: string; // "all" | "official" | "mock"
    assignmentId?: number;
    status?: string; // "all" | "unsolved" | "wrong" | "solved"
    limit?: number;
  }
): Promise<PublicQuestionRecord[]> {
  const db = await getDb();

  let studentClassIds: number[] = [];
  let assignmentQuestionOrder: number[] | null = null;
  let prefetchedRawRows: Record<string, unknown>[] | null = null;
  let prefetchedAttempts:
    | Array<{
        question_id: number;
        selected_option: "A" | "B" | "C" | "D";
        is_correct: number;
        created_at: string;
      }>
    | null = null;

  const buildMainQuery = () => {
    const clauses: string[] = ["q.is_published = 1", "t.is_published = 1"];
    const params: (string | number)[] = [];

    if (filters.topicSlug && filters.topicSlug !== "all") {
      clauses.push("t.slug = ?");
      params.push(filters.topicSlug);
    }
    if (filters.questionType && filters.questionType !== "all") {
      clauses.push("q.question_type = ?");
      params.push(filters.questionType);
    }
    if (filters.difficulty && filters.difficulty !== "all") {
      clauses.push("q.difficulty = ?");
      params.push(filters.difficulty);
    }
    if (filters.source === "official") {
      clauses.push("q.official_ref LIKE '0915-%'");
    } else if (filters.source === "mock") {
      clauses.push("q.official_ref LIKE 'SIM-%'");
    }
    if (assignmentQuestionOrder) {
      clauses.push(`q.id IN (${assignmentQuestionOrder.map(() => "?").join(",")})`);
      params.push(...assignmentQuestionOrder);
    }

    const sql = `
      SELECT q.*, t.slug AS topic_slug, t.title AS topic_title, c.name AS class_name, c.teacher_id AS class_teacher_id
      FROM questions q
      JOIN topics t ON t.id = q.topic_id
      LEFT JOIN classes c ON c.id = q.class_id
      WHERE ${clauses.join(" AND ")}
      ORDER BY t.sort_order ASC, q.id ASC
    `;
    return { sql, params };
  };

  if (filters.assignmentId) {
    const [clsRows, assignment] = await Promise.all([
      user?.role === "student"
        ? db.queryAll<{ class_id: number }>(
            "SELECT class_id FROM class_members WHERE student_id = ?",
            [user.id]
          )
        : Promise.resolve([]),
      db.queryOne<{
        id: number;
        class_id: number;
        question_ids_json: string;
        is_published: number;
        created_by: number;
      }>("SELECT * FROM assignments WHERE id = ?", [filters.assignmentId]),
    ]);
    studentClassIds = clsRows.map((r) => Number(r.class_id));
    if (!assignment) return [];

    if (user?.role === "student") {
      if (!assignment.is_published || !studentClassIds.includes(Number(assignment.class_id))) {
        return [];
      }
    } else if (user?.role === "teacher") {
      const cls = await db.queryOne<{ teacher_id: number }>(
        "SELECT teacher_id FROM classes WHERE id = ?",
        [assignment.class_id]
      );
      if (!cls || Number(cls.teacher_id) !== user.id) return [];
    } else {
      return [];
    }
    assignmentQuestionOrder = parseJsonSafe<number[]>(assignment.question_ids_json, []);
    if (assignmentQuestionOrder.length === 0) return [];
  } else {
    const { sql, params } = buildMainQuery();
    const [clsRows, rawRows, attempts] = await Promise.all([
      user?.role === "student"
        ? db.queryAll<{ class_id: number }>(
            "SELECT class_id FROM class_members WHERE student_id = ?",
            [user.id]
          )
        : Promise.resolve([]),
      db.queryAll<Record<string, unknown>>(sql, params),
      user
        ? db.queryAll<{
            question_id: number;
            selected_option: "A" | "B" | "C" | "D";
            is_correct: number;
            created_at: string;
          }>(
            `SELECT question_id, selected_option, is_correct, created_at
             FROM attempts
             WHERE user_id = ?
             ORDER BY id ASC`,
            [user.id]
          )
        : Promise.resolve([]),
    ]);
    studentClassIds = clsRows.map((r) => Number(r.class_id));
    prefetchedRawRows = rawRows;
    prefetchedAttempts = attempts;
  }

  let rawRows: Record<string, unknown>[];
  if (prefetchedRawRows !== null) {
    rawRows = prefetchedRawRows;
  } else {
    const { sql, params } = buildMainQuery();
    rawRows = await db.queryAll<Record<string, unknown>>(sql, params);
  }

  const visibleRows = rawRows.filter((r) => {
    const classId = r.class_id !== null && r.class_id !== undefined ? Number(r.class_id) : null;
    if (classId === null) return true;
    if (!user) return false;
    if (user.role === "teacher") {
      return Number(r.class_teacher_id) === user.id;
    }
    return studentClassIds.includes(classId);
  });

  const lastAttemptMap = new Map<
    number,
    { selected_option: "A" | "B" | "C" | "D"; is_correct: boolean; created_at: string }
  >();
  if (user) {
    const attempts =
      prefetchedAttempts ??
      (await db.queryAll<{
        question_id: number;
        selected_option: "A" | "B" | "C" | "D";
        is_correct: number;
        created_at: string;
      }>(
        `SELECT question_id, selected_option, is_correct, created_at
         FROM attempts
         WHERE user_id = ?
         ORDER BY id ASC`,
        [user.id]
      ));
    for (const a of attempts) {
      lastAttemptMap.set(Number(a.question_id), {
        selected_option: a.selected_option,
        is_correct: Boolean(a.is_correct),
        created_at: a.created_at,
      });
    }
  }

  let hydrated = visibleRows.map((r): PublicQuestionRecord => {
    const q = hydrateQuestion(r);
    return {
      id: q.id,
      topic_id: q.topic_id,
      topic_slug: q.topic_slug,
      topic_title: q.topic_title,
      official_ref: q.official_ref,
      title: q.title,
      prompt: q.prompt,
      code: q.code,
      question_type: q.question_type,
      difficulty: q.difficulty,
      options: q.options.map((o) => ({ key: o.key, text: o.text })),
      class_id: q.class_id,
      class_name: q.class_name,
      has_trace: q.trace_steps.length > 0,
      user_last_attempt: lastAttemptMap.get(q.id) ?? null,
    };
  });

  if (assignmentQuestionOrder) {
    const orderIdx = new Map(assignmentQuestionOrder.map((id, idx) => [id, idx]));
    hydrated.sort((a, b) => (orderIdx.get(a.id) ?? 999) - (orderIdx.get(b.id) ?? 999));
  }

  if (filters.status && filters.status !== "all" && user) {
    hydrated = hydrated.filter((q) => {
      if (filters.status === "unsolved") return !q.user_last_attempt;
      if (filters.status === "wrong") return q.user_last_attempt && !q.user_last_attempt.is_correct;
      if (filters.status === "solved") return q.user_last_attempt?.is_correct;
      return true;
    });
  }

  if (filters.limit && filters.limit > 0) {
    hydrated = hydrated.slice(0, filters.limit);
  }

  return hydrated;
}

export async function buildStudentDashboard(
  user: AuthUser
): Promise<StudentDashboardPayload> {
  const db = await getDb();
  const visibleQuestions = await queryVisibleQuestions(user, {});
  const visibleIds = visibleQuestions.map((q) => q.id);

  const attemptRows = await db.queryAll<{
    id: number;
    question_id: number;
    selected_option: "A" | "B" | "C" | "D";
    is_correct: number;
    duration_sec: number;
    created_at: string;
  }>(
    "SELECT id, question_id, selected_option, is_correct, duration_sec, created_at FROM attempts WHERE user_id = ? ORDER BY id DESC",
    [user.id]
  );

  const totalAttempts = attemptRows.length;
  const correctAttempts = attemptRows.filter((a) => Boolean(a.is_correct)).length;
  const solvedDistinctSet = new Set(
    attemptRows.filter((a) => Boolean(a.is_correct)).map((a) => Number(a.question_id))
  );
  const avgDurationSec =
    totalAttempts > 0
      ? Math.round(
          attemptRows.reduce((acc, a) => acc + Number(a.duration_sec || 0), 0) / totalAttempts
        )
      : 0;

  const topicRows = (
    await db.queryAll<Record<string, unknown>>(
      "SELECT * FROM topics WHERE is_published = 1 ORDER BY sort_order ASC"
    )
  ).map(hydrateTopic);

  const qById = new Map(visibleQuestions.map((q) => [q.id, q]));

  const topicMastery = topicRows.map((t) => {
    const tQuestions = visibleQuestions.filter((q) => q.topic_id === t.id);
    const tQIds = new Set(tQuestions.map((q) => q.id));
    const tAttempts = attemptRows.filter((a) => tQIds.has(Number(a.question_id)));
    const tCorrect = tAttempts.filter((a) => Boolean(a.is_correct)).length;
    const distinctAttempted = new Set(tAttempts.map((a) => Number(a.question_id))).size;
    const distinctSolved = new Set(
      tAttempts.filter((a) => Boolean(a.is_correct)).map((a) => Number(a.question_id))
    ).size;

    return {
      topicId: t.id,
      slug: t.slug,
      title: t.title,
      totalQuestions: tQuestions.length,
      solvedCorrect: distinctSolved,
      attemptedDistinct: distinctAttempted,
      accuracy: tAttempts.length > 0 ? Math.round((tCorrect / tAttempts.length) * 100) : null,
    };
  });

  const allTypes: QuestionType[] = [
    "trace",
    "fill",
    "debug",
    "counterexample",
    "static",
    "complexity",
  ];
  const typeMastery = allTypes.map((qt) => {
    const qtAttempts = attemptRows.filter(
      (a) => qById.get(Number(a.question_id))?.question_type === qt
    );
    const qtCorrect = qtAttempts.filter((a) => Boolean(a.is_correct)).length;
    return {
      type: qt,
      label: QUESTION_TYPE_LABELS[qt],
      attempts: qtAttempts.length,
      correct: qtCorrect,
      accuracy: qtAttempts.length > 0 ? Math.round((qtCorrect / qtAttempts.length) * 100) : null,
    };
  });

  const classes = await db.queryAll<{
    id: number;
    name: string;
    description: string;
    join_code: string;
    teacher_name: string;
    joined_at: string;
  }>(
    `SELECT c.id, c.name, c.description, c.join_code, u.display_name AS teacher_name, cm.joined_at
     FROM class_members cm
     JOIN classes c ON c.id = cm.class_id
     JOIN users u ON u.id = c.teacher_id
     WHERE cm.student_id = ?
     ORDER BY cm.joined_at DESC`,
    [user.id]
  );

  const classIds = classes.map((c) => Number(c.id));
  let assignments: StudentDashboardPayload["assignments"] = [];
  if (classIds.length > 0) {
    const assignRows = await db.queryAll<{
      id: number;
      class_id: number;
      class_name: string;
      title: string;
      description: string;
      due_date: string | null;
      question_ids_json: string;
    }>(
      `SELECT a.id, a.class_id, c.name AS class_name, a.title, a.description, a.due_date, a.question_ids_json
       FROM assignments a
       JOIN classes c ON c.id = a.class_id
       WHERE a.is_published = 1 AND a.class_id IN (${classIds.map(() => "?").join(",")})
       ORDER BY a.id DESC`,
      classIds
    );

    assignments = assignRows.map((a) => {
      const qIds = parseJsonSafe<number[]>(a.question_ids_json, []);
      const qSet = new Set(qIds);
      const relevant = attemptRows.filter((att) => qSet.has(Number(att.question_id)));
      const completedSet = new Set(relevant.map((att) => Number(att.question_id)));
      const correctSet = new Set(
        relevant.filter((att) => Boolean(att.is_correct)).map((att) => Number(att.question_id))
      );
      return {
        id: Number(a.id),
        class_id: Number(a.class_id),
        class_name: a.class_name,
        title: a.title,
        description: a.description,
        due_date: a.due_date,
        question_count: qIds.length,
        completed_count: completedSet.size,
        correct_count: correctSet.size,
      };
    });
  }

  const seenWrongQ = new Set<number>();
  const recentWrong: StudentDashboardPayload["recentWrong"] = [];
  for (const att of attemptRows) {
    if (att.is_correct) continue;
    const qid = Number(att.question_id);
    if (seenWrongQ.has(qid)) continue;
    const newerCorrect = attemptRows.find(
      (x) => Number(x.question_id) === qid && x.id > att.id && Boolean(x.is_correct)
    );
    if (newerCorrect) continue;

    seenWrongQ.add(qid);
    const fullRow = await db.queryOne<Record<string, unknown>>(
      `SELECT q.*, t.slug AS topic_slug, t.title AS topic_title
       FROM questions q JOIN topics t ON t.id = q.topic_id
       WHERE q.id = ?`,
      [qid]
    );
    if (!fullRow) continue;
    const q = hydrateQuestion(fullRow);
    const chosenOpt = q.options.find((o) => o.key === att.selected_option);
    recentWrong.push({
      attemptId: Number(att.id),
      questionId: q.id,
      title: q.title,
      officialRef: q.official_ref,
      topicSlug: q.topic_slug ?? "",
      topicTitle: q.topic_title ?? "",
      questionType: q.question_type,
      selectedOption: att.selected_option,
      correctOption: q.correct_option,
      misconception: chosenOpt?.misconception ?? "",
      createdAt: att.created_at,
    });
    if (recentWrong.length >= 8) break;
  }

  const examRows = await db.queryAll<{
    id: number;
    exam_mode: string;
    exam_title: string;
    total_count: number;
    answered_count: number;
    correct_count: number;
    score_100: number;
    apcs_level: number;
    total_duration_sec: number;
    created_at: string;
  }>(
    `SELECT id, exam_mode, exam_title, total_count, answered_count, correct_count,
            score_100, apcs_level, total_duration_sec, created_at
     FROM exam_sessions
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 10`,
    [user.id]
  );

  const examHistory: ExamHistoryItem[] = examRows.map((r) => ({
    id: Number(r.id),
    examMode: String(r.exam_mode),
    examTitle: String(r.exam_title),
    totalCount: Number(r.total_count),
    answeredCount: Number(r.answered_count),
    correctCount: Number(r.correct_count),
    score100: Number(r.score_100),
    apcsLevel: Number(r.apcs_level) as 1 | 2 | 3 | 4 | 5,
    totalDurationSec: Number(r.total_duration_sec),
    createdAt: String(r.created_at),
  }));

  return {
    user,
    stats: {
      totalAttempts,
      uniqueSolved: Array.from(solvedDistinctSet).filter((id) => visibleIds.includes(id)).length,
      totalVisibleQuestions: visibleIds.length,
      accuracy: totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
      avgDurationSec,
    },
    topicMastery,
    typeMastery,
    classes,
    assignments,
    recentWrong,
    examHistory,
  };
}

function shuffleCopy<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function pickBalancedByTopic(
  pool: PublicQuestionRecord[],
  targetTotal: number,
  perTopicTarget: number
): PublicQuestionRecord[] {
  const byTopic = new Map<string, PublicQuestionRecord[]>();
  for (const q of pool) {
    const key = q.topic_slug ?? String(q.topic_id);
    const list = byTopic.get(key) ?? [];
    list.push(q);
    byTopic.set(key, list);
  }

  const chosen: PublicQuestionRecord[] = [];
  const chosenIds = new Set<number>();

  for (const bucket of byTopic.values()) {
    const picked = shuffleCopy(bucket).slice(0, perTopicTarget);
    for (const q of picked) {
      if (chosen.length >= targetTotal) break;
      chosen.push(q);
      chosenIds.add(q.id);
    }
  }

  if (chosen.length < targetTotal) {
    const remaining = shuffleCopy(pool.filter((q) => !chosenIds.has(q.id)));
    for (const q of remaining) {
      if (chosen.length >= targetTotal) break;
      chosen.push(q);
      chosenIds.add(q.id);
    }
  }

  return shuffleCopy(chosen);
}

export async function buildExamPaper(
  user: AuthUser | null,
  mode: ExamModeId
): Promise<ExamPaperPayload> {
  if (mode === "sorting10") {
    const pool = await queryVisibleQuestions(user, {
      topicSlug: "algorithms-complexity",
    });
    const priorityRefs = new Set([
      "SIM-19",
      "SIM-21",
      "SIM-22",
      "SIM-23",
      "SIM-24",
      "SIM-25",
      "SIM-26",
    ]);
    const priority = shuffleCopy(
      pool.filter((q) => q.official_ref && priorityRefs.has(q.official_ref))
    );
    const others = shuffleCopy(
      pool.filter((q) => !q.official_ref || !priorityRefs.has(q.official_ref))
    );
    const selected = [...priority, ...others].slice(0, 10);
    return {
      mode,
      title: "排序與演算法 10 題小考",
      durationMinutes: 20,
      questions: shuffleCopy(selected),
    };
  }

  if (mode === "mock20") {
    const pool = await queryVisibleQuestions(user, { source: "mock" });
    return {
      mode,
      title: "原創模擬 20 題專卷",
      durationMinutes: 40,
      questions: pickBalancedByTopic(pool, 20, 4),
    };
  }

  const pool = await queryVisibleQuestions(user, {});
  if (mode === "sprint20") {
    return {
      mode,
      title: "檢定班 20 題衝刺卷",
      durationMinutes: 40,
      questions: pickBalancedByTopic(pool, 20, 4),
    };
  }

  return {
    mode: "full25",
    title: "APCS 全真 25 題模考",
    durationMinutes: 50,
    questions: pickBalancedByTopic(pool, 25, 5),
  };
}

export async function getStudentMistakeNotebook(
  user: AuthUser
): Promise<MistakeNotebookPayload> {
  const db = await getDb();
  const visibleQuestions = await queryVisibleQuestions(user, {});
  const visibleMap = new Map(visibleQuestions.map((q) => [q.id, q]));

  const attemptRows = await db.queryAll<{
    id: number;
    question_id: number;
    selected_option: "A" | "B" | "C" | "D";
    is_correct: number;
    created_at: string;
  }>(
    `SELECT id, question_id, selected_option, is_correct, created_at
     FROM attempts
     WHERE user_id = ?
     ORDER BY id ASC`,
    [user.id]
  );

  const grouped = new Map<
    number,
    {
      wrongCount: number;
      attemptCount: number;
      lastSelectedOption: "A" | "B" | "C" | "D";
      lastWrongOption: "A" | "B" | "C" | "D";
      lastIsCorrect: boolean;
      lastAttemptAt: string;
    }
  >();

  for (const att of attemptRows) {
    const qid = Number(att.question_id);
    if (!visibleMap.has(qid)) continue;
    const isCorrect = Boolean(att.is_correct);
    const existing = grouped.get(qid);
    if (!existing) {
      grouped.set(qid, {
        wrongCount: isCorrect ? 0 : 1,
        attemptCount: 1,
        lastSelectedOption: att.selected_option,
        lastWrongOption: att.selected_option,
        lastIsCorrect: isCorrect,
        lastAttemptAt: att.created_at,
      });
    } else {
      existing.attemptCount += 1;
      if (!isCorrect) {
        existing.wrongCount += 1;
        existing.lastWrongOption = att.selected_option;
      }
      existing.lastSelectedOption = att.selected_option;
      existing.lastIsCorrect = isCorrect;
      existing.lastAttemptAt = att.created_at;
    }
  }

  const everWrongIds = Array.from(grouped.entries())
    .filter(([, g]) => g.wrongCount > 0)
    .map(([qid]) => qid);

  const optionsByQid = new Map<
    number,
    Array<{ key: "A" | "B" | "C" | "D"; text: string; misconception: string }>
  >();
  if (everWrongIds.length > 0) {
    const rows = await db.queryAll<Record<string, unknown>>(
      `SELECT * FROM questions WHERE id IN (${everWrongIds.map(() => "?").join(",")})`,
      everWrongIds
    );
    for (const raw of rows) {
      const hydrated = hydrateQuestion(raw);
      optionsByQid.set(hydrated.id, hydrated.options);
    }
  }

  const activeMistakes: MistakeNotebookItem[] = [];
  const clearedMistakes: MistakeNotebookItem[] = [];

  for (const qid of everWrongIds) {
    const g = grouped.get(qid)!;
    const question = visibleMap.get(qid)!;
    const opts = optionsByQid.get(qid) ?? [];
    const refOpt = g.lastIsCorrect ? g.lastWrongOption : g.lastSelectedOption;
    const matched = opts.find((o) => o.key === refOpt);
    const item: MistakeNotebookItem = {
      question,
      wrongCount: g.wrongCount,
      attemptCount: g.attemptCount,
      lastSelectedOption: g.lastSelectedOption,
      lastIsCorrect: g.lastIsCorrect,
      lastAttemptAt: g.lastAttemptAt,
      lastMisconception: matched?.misconception ?? "",
    };
    if (g.lastIsCorrect) {
      clearedMistakes.push(item);
    } else {
      activeMistakes.push(item);
    }
  }

  activeMistakes.sort((a, b) => b.lastAttemptAt.localeCompare(a.lastAttemptAt));
  clearedMistakes.sort((a, b) => b.lastAttemptAt.localeCompare(a.lastAttemptAt));

  const totalEverWrong = activeMistakes.length + clearedMistakes.length;
  const clearanceRate =
    totalEverWrong > 0 ? Math.round((clearedMistakes.length / totalEverWrong) * 100) : 100;

  return {
    activeMistakes,
    clearedMistakes,
    totalEverWrong,
    clearanceRate,
  };
}
