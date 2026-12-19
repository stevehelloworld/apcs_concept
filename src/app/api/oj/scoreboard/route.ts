import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { buildOjScoreboard } from "@/lib/oj-queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    const url = new URL(req.url);
    const classIdParam = url.searchParams.get("classId");
    const classId =
      classIdParam && Number.isInteger(Number(classIdParam)) ? Number(classIdParam) : null;
    const scoreboard = await buildOjScoreboard(user, classId);
    return NextResponse.json(scoreboard);
  } catch (err) {
    console.error("GET /api/oj/scoreboard error", err);
    return NextResponse.json({ error: "載入班級記分板失敗。" }, { status: 500 });
  }
}
