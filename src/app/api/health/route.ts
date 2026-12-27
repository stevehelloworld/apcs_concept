import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getOjRunnerMode } from "@/lib/oj-runner";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const [topicRow, questionRow, ojRow, ojCaseRow] = await Promise.all([
      db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM topics"),
      db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM questions"),
      db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM oj_problems"),
      db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM oj_test_cases"),
    ]);
    return NextResponse.json({
      ok: true,
      storage: db.storageMode,
      topics: Number(topicRow?.cnt ?? 0),
      questions: Number(questionRow?.cnt ?? 0),
      ojProblems: Number(ojRow?.cnt ?? 0),
      ojTestCases: Number(ojCaseRow?.cnt ?? 0),
      ojRunner: getOjRunnerMode(),
    });
  } catch (err) {
    console.error("health check error", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Database error" },
      { status: 500 }
    );
  }
}
