import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listVisibleOjProblems } from "@/lib/oj-queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const problems = await listVisibleOjProblems(user);
    return NextResponse.json({ problems });
  } catch (err) {
    console.error("GET /api/oj/problems error", err);
    return NextResponse.json({ error: "載入實作題庫失敗。" }, { status: 500 });
  }
}
