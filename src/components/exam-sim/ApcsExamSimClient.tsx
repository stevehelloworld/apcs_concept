"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Code2,
  FileCheck2,
  Sparkles,
} from "lucide-react";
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
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [sampleTrigger, setSampleTrigger] = useState(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!checklistOpen) return;
    function onDocClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setChecklistOpen(false);
      }
    }
    window.addEventListener("mousedown", onDocClick);
    return () => window.removeEventListener("mousedown", onDocClick);
  }, [checklistOpen]);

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
    <div className="mx-auto max-w-[1440px] px-2 sm:px-3 py-2 space-y-2 min-w-0">
      {/* Ultra-slim outer control strip so the simulated OS fills the viewport */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/15 bg-[#0E1733] px-2.5 py-1.5 text-white min-w-0">
        <div
          className="inline-flex flex-wrap items-center gap-1 min-w-0"
          role="tablist"
          aria-label="切換考場模擬模式"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "reading"}
            onClick={() => setMode("reading")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold ui-transition ${
              mode === "reading"
                ? "bg-white text-[#0B1230]"
                : "text-[#B8C5E0] hover:bg-white/10 hover:text-white"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
            <span>1. 程式識讀</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "practical"}
            onClick={() => setMode("practical")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold ui-transition ${
              mode === "practical"
                ? "bg-white text-[#0B1230]"
                : "text-[#B8C5E0] hover:bg-white/10 hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5 shrink-0" />
            <span>2. 程式實作（Linux 桌面 / IDLE / Code::Blocks）</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 relative shrink-0" ref={popoverRef}>
          {mode === "practical" && (
            <button
              type="button"
              onClick={() => setSampleTrigger((c) => c + 1)}
              title="在目前開啟的 IDLE 或 Code::Blocks 填入排序練習範例"
              className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/5 px-2 py-1 text-[11px] font-bold text-[#DCE6F7] hover:bg-white/15"
            >
              <Sparkles className="h-3 w-3 text-[#14B8C4]" />
              <span>填入排序範例</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={checklistOpen}
            onClick={() => setChecklistOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-[#DCE6F7] hover:bg-white/15 tabular-nums"
          >
            <span>
              操作檢查 {doneCount}/{tasks.length}
            </span>
            <ChevronDown className="h-3 w-3" />
          </button>

          {checklistOpen && (
            <div className="absolute right-0 top-full z-50 mt-1.5 w-60 rounded-md border border-white/20 bg-[#0E1733] p-2.5 shadow-2xl space-y-1.5 text-xs">
              <div className="font-bold text-[#B8C5E0] pb-1 border-b border-white/10">
                練習操作清單（不計入正式成績）
              </div>
              {tasks.map((t) => {
                const ok = done.has(t.key);
                return (
                  <div
                    key={t.key}
                    className={`flex items-center gap-1.5 text-[11px] ${
                      ok ? "text-[#4ADE80] font-bold" : "text-[#B8C5E0]"
                    }`}
                  >
                    {ok ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    )}
                    <span>{t.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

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
          sampleTrigger={sampleTrigger}
          onMilestone={markDone}
        />
      )}
    </div>
  );
}
