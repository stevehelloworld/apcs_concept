import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { buildExamPaper } from "@/lib/queries";
import type { ExamModeId } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_MODES = new Set<ExamModeId>([
  "full25",
  "sprint20",
  "mock20",
  "sorting10",
]);

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawMode = (searchParams.get("mode") ?? "full25") as ExamModeId;
    const mode: ExamModeId = VALID_MODES.has(rawMode) ? rawMode : "full25";

    const user = await getCurrentUser();
    const paper = await buildExamPaper(user, mode);
    return NextResponse.json(paper);
  } catch (err) {
    console.error("exam paper error", err);
    return NextResponse.json({ error: "載入模擬考卷失敗。" }, { status: 500 });
  }
}
