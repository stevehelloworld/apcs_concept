import { NextResponse } from "next/server";
import {
  createSession,
  hashPassword,
  requireRole,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const auth = await requireRole("teacher");
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      username?: string;
      displayName?: string;
      newPassword?: string;
    };

    const currentPassword = body.currentPassword ?? "";
    if (!currentPassword) {
      return NextResponse.json(
        { error: "請輸入目前密碼以驗證身份。" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const row = await db.queryOne<{
      id: number;
      username: string;
      display_name: string;
      password_hash: string;
    }>(
      "SELECT id, username, display_name, password_hash FROM users WHERE id = ? AND role = 'teacher'",
      [auth.user.id]
    );

    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json(
        { error: "目前密碼不正確。" },
        { status: 403 }
      );
    }

    let nextUsername = row.username;
    if (body.username !== undefined) {
      const candidate = body.username.trim();
      if (!/^[a-zA-Z0-9_]{3,32}$/.test(candidate)) {
        return NextResponse.json(
          { error: "帳號須為 3–32 碼英數字或底線（_）。" },
          { status: 400 }
        );
      }
      if (candidate !== row.username) {
        const dup = await db.queryOne<{ id: number }>(
          "SELECT id FROM users WHERE username = ? AND id != ?",
          [candidate, auth.user.id]
        );
        if (dup) {
          return NextResponse.json(
            { error: `帳號「${candidate}」已被使用。` },
            { status: 409 }
          );
        }
      }
      nextUsername = candidate;
    }

    let nextDisplayName = row.display_name;
    if (body.displayName !== undefined) {
      const candidate = body.displayName.trim();
      if (candidate.length < 1 || candidate.length > 40) {
        return NextResponse.json(
          { error: "顯示名稱須介於 1–40 字之間。" },
          { status: 400 }
        );
      }
      nextDisplayName = candidate;
    }

    let nextHash = row.password_hash;
    if (body.newPassword !== undefined && body.newPassword !== "") {
      if (body.newPassword.length < 6) {
        return NextResponse.json(
          { error: "新密碼長度至少需要 6 個字元。" },
          { status: 400 }
        );
      }
      nextHash = hashPassword(body.newPassword);
    }

    await db.run(
      "UPDATE users SET username = ?, display_name = ?, password_hash = ? WHERE id = ?",
      [nextUsername, nextDisplayName, nextHash, auth.user.id]
    );

    await db.run("DELETE FROM sessions WHERE user_id = ?", [auth.user.id]);
    await createSession(auth.user.id);

    return NextResponse.json({
      user: {
        id: auth.user.id,
        username: nextUsername,
        display_name: nextDisplayName,
        role: "teacher" as const,
      },
    });
  } catch (err) {
    console.error("update teacher account error", err);
    return NextResponse.json({ error: "更新教師帳號失敗。" }, { status: 500 });
  }
}
