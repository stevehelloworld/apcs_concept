import type { Metadata } from "next";
import { SortingLabClient } from "@/components/SortingLabClient";

export const metadata: Metadata = {
  title: "圖解常見排序法 — APCS RAIL",
  description:
    "互動圖解氣泡、選擇、插入、合併與快速排序，搭配 Python 逐行追蹤與課堂比較考題。",
};

export default function SortingPage() {
  return (
    <main className="mx-auto max-w-[1520px] px-3 py-4 sm:px-5 sm:py-6 pb-20 md:pb-8">
      <SortingLabClient />
    </main>
  );
}
