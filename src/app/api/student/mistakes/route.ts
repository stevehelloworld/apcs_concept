import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStudentMistakeNotebook } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const payload = await getStudentMistakeNotebook(auth.user);
    return NextResponse.json(payload);
  } catch (err) {
    console.error("mistake notebook error", err);
    return NextResponse.json({ error: "載入錯題本失敗。" }, { status: 500 });
  }
}
