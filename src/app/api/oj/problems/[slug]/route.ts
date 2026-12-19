import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOjProblemDetailBySlug, listUserSubmissions } from "@/lib/oj-queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const user = await getCurrentUser();
    const problem = await getOjProblemDetailBySlug(slug, user);
    if (!problem) {
      return NextResponse.json({ error: "找不到指定的實作題目或無權限檢視。" }, { status: 404 });
    }
    const submissions = user ? await listUserSubmissions(user.id, problem.id, 20) : [];
    return NextResponse.json({ problem, submissions });
  } catch (err) {
    console.error("GET /api/oj/problems/[slug] error", err);
    return NextResponse.json({ error: "載入題目詳情失敗。" }, { status: 500 });
  }
}
