import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, ClipboardCheck, LogIn } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getStudentMistakeNotebook } from "@/lib/queries";
import { MistakeNotebookClient } from "@/components/MistakeNotebookClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "個人錯題本 — APCS RAIL",
  description:
    "自動彙整所有刷題與模擬考曾答錯的題目，答對後自動歸檔至已訂正清單。",
};

export default async function MistakesPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 pb-24">
        <div className="rail-frame overflow-hidden">
          <div className="h-1 w-full bg-[#FFC20E]" />
          <div className="p-6 space-y-4 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FFC20E]/20 text-[#FFD452]">
              <BookOpen className="h-6 w-6" strokeWidth={2.2} />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              登入後開啟個人錯題本
            </h1>
            <p className="text-xs sm:text-sm text-[#B8C5E0] leading-relaxed">
              使用教師開通的學號帳號登入後，系統會自動彙整你在「實戰刷題」與「限時模擬考」曾經答錯的所有題目；重新答對後即會自動消滅並累積複習紀錄。
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <Link
                href="/login"
                className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
              >
                <LogIn className="h-4 w-4" strokeWidth={2.2} />
                <span>前往師生登入</span>
              </Link>
              <Link
                href="/exam"
                className="rail-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
              >
                <ClipboardCheck className="h-4 w-4" strokeWidth={2} />
                <span>體驗限時模擬考</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const notebook = await getStudentMistakeNotebook(user);

  return (
    <main className="mx-auto max-w-[1520px] px-3 py-4 sm:px-5 sm:py-6 pb-20 md:pb-8">
      <MistakeNotebookClient initialData={notebook} userRole={user.role} />
    </main>
  );
}
