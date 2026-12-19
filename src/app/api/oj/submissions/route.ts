import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { listUserSubmissions } from "@/lib/oj-queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const url = new URL(req.url);
    const problemIdParam = url.searchParams.get("problemId");
    const problemId = problemIdParam ? Number(problemIdParam) : null;
    const submissions = await listUserSubmissions(
      auth.user.id,
      problemId && Number.isInteger(problemId) ? problemId : null,
      60
    );
    return NextResponse.json({ submissions });
  } catch (err) {
    console.error("GET /api/oj/submissions error", err);
    return NextResponse.json({ error: "載入提交紀錄失敗。" }, { status: 500 });
  }
}
