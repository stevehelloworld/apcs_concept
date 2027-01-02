"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Code2, Monitor, FileCheck2 } from "lucide-react";
import type { PublicQuestionRecord } from "@/lib/types";
import { PracticalExamDesktop } from "./PracticalExamDesktop";
import { ReadingExamSim } from "./ReadingExamSim";
import type { PracticalProblemSim, SimMilestoneKey, SimMode } from "./sim-types";

interface ApcsExamSimClientProps {
  userName: string | null;
  questions: PublicQuestionRecord[];
  practicalProblems: PracticalProblemSim[];
}

const READING_TASKS: Array<{ key: SimMilestoneKey; label: string }> = [
  { key: "r_login", label: "輸入證號登入" },
  { key: "r_answer", label: "作答 / 跳題" },
  { key: "r_submit", label: "確認並結束交卷" },
];

const PRACTICAL_TASKS: Array<{ key: SimMilestoneKey; label: string }> = [
  { key: "p_login", label: "登入並開始計時" },
  { key: "p_download", label: "下載題目 PDF" },
  { key: "p_ide_save", label: "在 IDE 存進 backup" },
  { key: "p_ide_run", label: "F5 / F9 執行測試" },
  { key: "p_upload", label: "選對語言並上傳" },
  { key: "p_submit", label: "提早/結束交卷" },
];

export function ApcsExamSimClient({
  userName,
  questions,
  practicalProblems,
}: ApcsExamSimClientProps) {
  const [mode, setMode] = useState<SimMode>("reading");
  const [done, setDone] = useState<Set<SimMilestoneKey>>(() => new Set());

  function markDone(key: SimMilestoneKey) {
    setDone((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }

  const tasks = mode === "reading" ? READING_TASKS : PRACTICAL_TASKS;
  const doneCount = tasks.filter((t) => done.has(t.key)).length;

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-4 space-y-3.5 min-w-0">
      {/* Top Switcher & Practice Checklist */}
      <header className="rail-frame p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h1 className="flex items-center gap-2 text-lg sm:text-xl font-black text-white">
              <Monitor className="h-5 w-5 text-[#14B8C4] shrink-0" />
              <span>APCS 考場作答系統模擬器</span>
            </h1>
            <p className="text-xs text-[#B8C5E0]">
              對照官方操作手冊（練習專用，不會寫入真實考試成績）。
            </p>
          </div>

          <div
            className="rail-well inline-flex flex-wrap gap-1 p-1"
            role="tablist"
            aria-label="切換考場模擬模式"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "reading"}
              onClick={() => setMode("reading")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold ui-transition ${
                mode === "reading"
                  ? "bg-white text-[#0B1230]"
                  : "text-[#B8C5E0] hover:text-white"
              }`}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>1. 程式識讀（p.1–3）</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "practical"}
              onClick={() => setMode("practical")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold ui-transition ${
                mode === "practical"
                  ? "bg-white text-[#0B1230]"
                  : "text-[#B8C5E0] hover:text-white"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>2. 程式實作＋IDLE＋Code::Blocks（p.4–10）</span>
            </button>
          </div>
        </div>

        {/* Compact Operation Checklist */}
        <div className="flex flex-wrap items-center gap-2 border-t border-white/15 pt-2.5 text-[11px]">
          <span className="font-code font-bold text-[#7E91B8] shrink-0 tabular-nums">
            操作演練 {doneCount}/{tasks.length}：
          </span>
          {tasks.map((t) => {
            const ok = done.has(t.key);
            return (
              <span
                key={t.key}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-bold ${
                  ok
                    ? "border-[#22B14C]/50 bg-[#22B14C]/15 text-[#4ADE80]"
                    : "border-white/15 bg-white/[0.03] text-[#B8C5E0]"
                }`}
              >
                {ok ? (
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                ) : (
                  <Circle className="h-3 w-3 shrink-0 opacity-60" />
                )}
                <span>{t.label}</span>
              </span>
            );
          })}
        </div>
      </header>

      {mode === "reading" ? (
        <ReadingExamSim
          userName={userName}
          questions={questions}
          onMilestone={markDone}
        />
      ) : (
        <PracticalExamDesktop
          userName={userName}
          problems={practicalProblems}
          onMilestone={markDone}
        />
      )}
    </div>
  );
}
