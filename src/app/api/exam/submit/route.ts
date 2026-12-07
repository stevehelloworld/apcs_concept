import { NextResponse } from "next/server";
import { canUserAccessQuestion, getCurrentUser } from "@/lib/auth";
import { getDb, hydrateQuestion } from "@/lib/db";
import {
  QUESTION_TYPE_LABELS,
  type ExamGradeItem,
  type ExamReportPayload,
  type QuestionType,
} from "@/lib/types";

export const dynamic = "force-dynamic";

function computeApcsLevel(score100: number): {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
} {
  if (score100 >= 90) return { level: 5, label: "5 級分（頂標）" };
  if (score100 >= 75) return { level: 4, label: "4 級分（前標）" };
  if (score100 >= 60) return { level: 3, label: "3 級分（均標）" };
  if (score100 >= 40) return { level: 2, label: "2 級分（後標）" };
  return { level: 1, label: "1 級分（待加強）" };
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = (await req.json()) as {
      examMode?: string;
      examTitle?: string;
      totalDurationSec?: number;
      answers?: Array<{
        questionId?: number;
        selectedOption?: string | null;
        durationSec?: number;
      }>;
    };

    const rawAnswers = Array.isArray(body.answers) ? body.answers : [];
    if (rawAnswers.length === 0 || rawAnswers.length > 50) {
      return NextResponse.json(
        { error: "請提供 1 至 50 題的模擬考答案清單。" },
        { status: 400 }
      );
    }

    const dedupedAnswers: Array<{
      questionId: number;
      selectedOption: "A" | "B" | "C" | "D" | null;
      durationSec: number;
    }> = [];
    const seenIds = new Set<number>();

    for (const item of rawAnswers) {
      const qid = Number(item.questionId);
      if (!qid || seenIds.has(qid)) continue;
      seenIds.add(qid);
      const rawOpt = item.selectedOption
        ? String(item.selectedOption).toUpperCase()
        : null;
      const validOpt =
        rawOpt && ["A", "B", "C", "D"].includes(rawOpt)
          ? (rawOpt as "A" | "B" | "C" | "D")
          : null;
      const dur = Math.max(0, Math.min(3600, Math.round(Number(item.durationSec ?? 0))));
      dedupedAnswers.push({ questionId: qid, selectedOption: validOpt, durationSec: dur });
    }

    if (dedupedAnswers.length === 0) {
      return NextResponse.json({ error: "找不到有效的題目 ID。" }, { status: 400 });
    }

    const db = await getDb();
    const qIds = dedupedAnswers.map((a) => a.questionId);
    const rows = await db.queryAll<Record<string, unknown>>(
      `SELECT q.*, t.slug AS topic_slug, t.title AS topic_title
       FROM questions q
       JOIN topics t ON t.id = q.topic_id
       WHERE q.id IN (${qIds.map(() => "?").join(",")})`,
      qIds
    );
    const rowById = new Map(rows.map((r) => [Number(r.id), hydrateQuestion(r)]));

    const items: ExamGradeItem[] = [];
    const attemptInserts: Array<{ sql: string; args: Array<string | number | null> }> = [];

    const totalDurationSec = Math.max(
      0,
      Math.min(7200, Math.round(Number(body.totalDurationSec ?? 0)))
    );
    const perQDuration = Math.max(
      0,
      Math.round(totalDurationSec / Math.max(1, dedupedAnswers.length))
    );

    for (const ans of dedupedAnswers) {
      const q = rowById.get(ans.questionId);
      if (!q) {
        return NextResponse.json({ error: `找不到題目 #${ans.questionId}。` }, { status: 404 });
      }
      if (!(await canUserAccessQuestion(user, q))) {
        return NextResponse.json(
          { error: "考卷包含您無權存取的題目。" },
          { status: 403 }
        );
      }

      const isCorrect =
        ans.selectedOption !== null && ans.selectedOption === q.correct_option;
      const chosenObj = ans.selectedOption
        ? q.options.find((o) => o.key === ans.selectedOption)
        : undefined;

      if (user && ans.selectedOption !== null) {
        attemptInserts.push({
          sql: `INSERT INTO attempts (user_id, question_id, assignment_id, selected_option, is_correct, duration_sec)
                VALUES (?, ?, NULL, ?, ?, ?)`,
          args: [
            user.id,
            q.id,
            ans.selectedOption,
            isCorrect ? 1 : 0,
            ans.durationSec > 0 ? ans.durationSec : perQDuration,
          ],
        });
      }

      items.push({
        questionId: q.id,
        officialRef: q.official_ref,
        title: q.title,
        topicSlug: q.topic_slug ?? "",
        topicTitle: q.topic_title ?? "",
        questionType: q.question_type,
        difficulty: q.difficulty,
        prompt: q.prompt,
        code: q.code,
        selectedOption: ans.selectedOption,
        correctOption: q.correct_option,
        isCorrect,
        selectedMisconception: chosenObj?.misconception ?? "本題未作答。",
        options: q.options,
        explanation: q.explanation,
        traceSteps: q.trace_steps,
      });
    }

    if (user && attemptInserts.length > 0) {
      await db.execBatch(attemptInserts);
    }

    const totalCount = items.length;
    const answeredCount = items.filter((i) => i.selectedOption !== null).length;
    const correctCount = items.filter((i) => i.isCorrect).length;
    const score100 = Math.round((correctCount / Math.max(1, totalCount)) * 100);
    const { level: apcsLevel, label: apcsLevelLabel } = computeApcsLevel(score100);

    const topicAgg = new Map<
      string,
      { topicSlug: string; topicTitle: string; correct: number; total: number }
    >();
    const typeAgg = new Map<QuestionType, { correct: number; total: number }>();

    for (const it of items) {
      const tCur = topicAgg.get(it.topicSlug) ?? {
        topicSlug: it.topicSlug,
        topicTitle: it.topicTitle,
        correct: 0,
        total: 0,
      };
      tCur.total += 1;
      if (it.isCorrect) tCur.correct += 1;
      topicAgg.set(it.topicSlug, tCur);

      const qtCur = typeAgg.get(it.questionType) ?? { correct: 0, total: 0 };
      qtCur.total += 1;
      if (it.isCorrect) qtCur.correct += 1;
      typeAgg.set(it.questionType, qtCur);
    }

    const examTitle = (body.examTitle ?? "APCS 模擬測驗").trim() || "APCS 模擬測驗";
    const examMode = (body.examMode ?? "custom").trim() || "custom";
    const byTopic = Array.from(topicAgg.values()).map((t) => ({
      ...t,
      accuracy: Math.round((t.correct / Math.max(1, t.total)) * 100),
    }));

    if (user) {
      await db.run(
        `INSERT INTO exam_sessions (
          user_id, exam_mode, exam_title, total_count, answered_count,
          correct_count, score_100, apcs_level, total_duration_sec, by_topic_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          examMode,
          examTitle,
          totalCount,
          answeredCount,
          correctCount,
          score100,
          apcsLevel,
          totalDurationSec,
          JSON.stringify(byTopic),
        ]
      );
    }

    const report: ExamReportPayload = {
      examTitle,
      totalCount,
      answeredCount,
      correctCount,
      score100,
      apcsLevel,
      apcsLevelLabel,
      totalDurationSec,
      avgDurationSec: Math.round(totalDurationSec / Math.max(1, totalCount)),
      savedToHistory: Boolean(user),
      byTopic,
      byType: Array.from(typeAgg.entries()).map(([type, stat]) => ({
        type,
        label: QUESTION_TYPE_LABELS[type],
        correct: stat.correct,
        total: stat.total,
        accuracy: Math.round((stat.correct / Math.max(1, stat.total)) * 100),
      })),
      items,
    };

    return NextResponse.json(report);
  } catch (err) {
    console.error("exam submit error", err);
    return NextResponse.json({ error: "模擬考批改失敗，請稍後再試。" }, { status: 500 });
  }
}
