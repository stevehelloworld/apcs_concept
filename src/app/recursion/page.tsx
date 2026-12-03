import type { Metadata } from "next";
import { RecursionLabClient } from "@/components/RecursionLabClient";

export const metadata: Metadata = {
  title: "圖解遞迴呼叫樹 — APCS RAIL",
  description:
    "互動圖解費氏遞迴呼叫樹、記憶化快取、前序與後序印出、二進位轉換與 APCS 互遞迴堆疊。",
};

export default function RecursionPage() {
  return (
    <div className="mx-auto max-w-[1520px] px-3 py-4 sm:px-5 sm:py-6 pb-20 md:pb-8">
      <RecursionLabClient />
    </div>
  );
}
