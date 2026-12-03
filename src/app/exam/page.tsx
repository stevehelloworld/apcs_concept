import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { ExamModeClient } from "@/components/ExamModeClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "APCS 全真模擬考 — APCS RAIL",
  description:
    "25 題全真計時模擬考、20 題衝刺卷與排序 10 題小考，交卷立即換算 APCS 級分並產出五大主題弱點報告。",
};

export default async function ExamPage() {
  const user = await getCurrentUser();

  return (
    <main className="mx-auto max-w-[1520px] px-3 py-4 sm:px-5 sm:py-6 pb-20 md:pb-8">
      <ExamModeClient
        isLoggedIn={Boolean(user)}
        userName={user?.display_name ?? null}
      />
    </main>
  );
}
