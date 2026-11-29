"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import type { ConceptLesson } from "@/lib/concept-lessons";
import { PythonCodeView } from "./PythonCodeView";

interface ConceptTraceViewProps {
  lessons: ConceptLesson[];
  lessonIdx: number;
  onSelectLesson: (idx: number) => void;
}

function formatVarVal(v: unknown): string {
  if (Array.isArray(v)) return `[${v.join(", ")}]`;
  if (typeof v === "boolean") return v ? "True" : "False";
  return String(v);
}

export function ConceptTraceView({
  lessons,
  lessonIdx,
  onSelectLesson,
}: ConceptTraceViewProps) {
  const [traceStarted, setTraceStarted] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [pickedOptionIdx, setPickedOptionIdx] = useState<number | null>(null);

  const activeLesson = lessons[lessonIdx] ?? lessons[0];
  const steps = activeLesson?.steps ?? [];
  const currentStep = steps[stepIdx] ?? steps[0];
  const varEntries = Object.entries(currentStep?.vars ?? {});
  const pickedOption =
    activeLesson && pickedOptionIdx !== null
      ? activeLesson.predictOptions[pickedOptionIdx]
      : null;

  useEffect(() => {
    setTraceStarted(false);
    setStepIdx(0);
    setQuizOpen(false);
    setPickedOptionIdx(null);
  }, [lessonIdx]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (!traceStarted) {
          setTraceStarted(true);
          setStepIdx(0);
        } else {
          setStepIdx((p) => Math.min(Math.max(0, steps.length - 1), p + 1));
        }
      } else if (e.key === "ArrowLeft" && traceStarted) {
        e.preventDefault();
        setStepIdx((p) => Math.max(0, p - 1));
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [traceStarted, steps.length]);

  if (!activeLesson) return null;

  return (
    <div className="rail-frame p-4 sm:p-5 space-y-4">
      {/* Shared Unit Switcher + Optional Classroom Prediction Mode */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={lessonIdx <= 0}
            onClick={() => onSelectLesson(Math.max(0, lessonIdx - 1))}
            className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>上個觀念</span>
          </button>

          <select
            aria-label="選擇追蹤單元"
            value={lessonIdx}
            onChange={(e) => onSelectLesson(Number(e.target.value))}
            className="rail-input px-3 py-1.5 text-xs sm:text-sm font-bold w-full sm:w-auto sm:max-w-[340px] min-w-0"
          >
            {lessons.map((l, idx) => (
              <option key={l.id} value={idx}>
                單元 {idx + 1}/{lessons.length}：{l.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={lessonIdx >= lessons.length - 1}
            onClick={() =>
              onSelectLesson(Math.min(lessons.length - 1, lessonIdx + 1))
            }
            className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35"
          >
            <span>下個觀念</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setQuizOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
            quizOpen ? "rail-btn-cobalt" : "rail-btn"
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>{quizOpen ? "返回執行狀態表" : "先出隨堂快問考全班"}</span>
        </button>
      </div>

      {/* Calm Dual-Pane Walkthrough */}
      <div className="cockpit-2col">
        {/* Left: Code + Step Controls */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {!traceStarted ? (
              <button
                type="button"
                onClick={() => {
                  setTraceStarted(true);
                  setStepIdx(0);
                }}
                className="rail-btn-primary inline-flex items-center gap-2 px-4 py-1.5 text-xs sm:text-sm font-bold"
              >
                <Play className="h-3.5 w-3.5 fill-current" strokeWidth={2} />
                <span>開始單步追蹤 (→)</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 w-full justify-between">
                <div className="flex items-center gap-1">
                  {steps.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setStepIdx(i)}
                      className={`h-7 min-w-[28px] rounded px-1.5 font-code text-xs font-bold tabular-nums ui-transition ${
                        stepIdx === i
                          ? "bg-[#E21D2D] text-white"
                          : "border border-white/20 text-[#B8C5E0] hover:text-white"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
                    className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
                  >
                    <SkipBack className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>上一步</span>
                  </button>
                  <button
                    type="button"
                    disabled={stepIdx >= steps.length - 1}
                    onClick={() =>
                      setStepIdx((p) => Math.min(steps.length - 1, p + 1))
                    }
                    className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
                  >
                    <span>下一步</span>
                    <SkipForward className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTraceStarted(false);
                      setStepIdx(0);
                    }}
                    aria-label="重設單步追蹤"
                    title="重設追蹤"
                    className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-xs font-bold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <PythonCodeView
            code={activeLesson.code}
            activeLine={traceStarted ? currentStep?.line ?? null : null}
            caption={
              traceStarted
                ? `STEP ${stepIdx + 1}/${steps.length} · L${currentStep?.line ?? 1}`
                : "PYTHON 3 · 範本程式"
            }
          />
        </div>

        {/* Right: Single Calm Focus Pane (Trace Readout OR Optional Prediction Quiz) */}
        <div className="min-w-0">
          {quizOpen ? (
            <div className="rail-well p-4 space-y-3">
              <div className="font-code text-xs font-bold text-[#FFD452]">
                隨堂快問（先讓學生猜輸出）
              </div>
              <div className="text-base font-black text-white leading-relaxed">
                {activeLesson.predictQuestion}
              </div>

              <div className="space-y-2 pt-1">
                {activeLesson.predictOptions.map((opt, idx) => {
                  const picked = pickedOptionIdx === idx;
                  let cls =
                    "border-white/20 bg-[#0B1230] text-[#B8C5E0] hover:border-white/55 hover:text-white";
                  if (pickedOptionIdx !== null) {
                    if (opt.isCorrect) {
                      cls =
                        "border-[#22B14C] bg-[#22B14C]/18 text-[#4ADE80] font-bold";
                    } else if (picked && !opt.isCorrect) {
                      cls = "border-[#E21D2D] bg-[#E21D2D]/18 text-[#FF7A85]";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPickedOptionIdx(idx)}
                      className={`w-full rounded border px-3.5 py-2.5 text-left font-code text-sm ui-transition ${cls}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {pickedOption && (
                <div
                  className={`rounded border p-3 text-xs sm:text-sm leading-relaxed ${
                    pickedOption.isCorrect
                      ? "border-[#22B14C]/55 bg-[#22B14C]/12 text-[#4ADE80]"
                      : "border-[#E21D2D]/55 bg-[#E21D2D]/12 text-[#FF7A85]"
                  }`}
                >
                  {pickedOption.why}
                </div>
              )}
            </div>
          ) : !traceStarted ? (
            <div className="rail-well p-5 space-y-3">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                講解節奏建議
              </div>
              <p className="text-base font-bold text-white leading-relaxed">
                先讓學生看左側程式口頭預測執行結果，準備好再按
                <strong className="mx-1 text-[#FFD452]">「開始單步追蹤 (→)」</strong>
                逐行檢視變數變化。
              </p>
              <button
                type="button"
                onClick={() => {
                  setTraceStarted(true);
                  setStepIdx(0);
                }}
                className="rail-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-bold"
              >
                <Play className="h-3.5 w-3.5 fill-current" strokeWidth={2} />
                <span>立即開始第 1 步</span>
              </button>
            </div>
          ) : (
            <div className="rail-plate p-4 space-y-4">
              <div className="space-y-1">
                <div className="font-code text-xs font-bold text-[#7E91B8]">
                  STEP {stepIdx + 1} / {steps.length} · LINE {currentStep?.line}
                </div>
                <p className="text-base sm:text-lg font-black text-white leading-relaxed">
                  {currentStep?.note}
                </p>
              </div>

              {varEntries.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-code text-xs font-bold text-[#7E91B8]">
                    變數即時狀態
                  </div>
                  <div className="flex flex-wrap gap-2 font-code text-xs sm:text-sm">
                    {varEntries.map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded border border-white/20 bg-[#070C22] px-3 py-1 text-[#FFD452] tabular-nums font-bold"
                      >
                        {k} = {formatVarVal(v)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {currentStep?.stack && currentStep.stack.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-code text-xs font-bold text-[#7E91B8]">
                    呼叫堆疊 CALL STACK
                  </div>
                  <div className="flex flex-col-reverse gap-1">
                    {currentStep.stack.map((frame, i) => {
                      const isTop = i === currentStep.stack!.length - 1;
                      return (
                        <div
                          key={`${frame}-${i}`}
                          className={`rounded border px-3 py-1.5 font-code text-xs font-bold ${
                            isTop
                              ? "border-[#1E5BFF] bg-[#1E5BFF]/20 text-[#7AA4FF]"
                              : "border-white/15 bg-[#070C22] text-[#B8C5E0]"
                          }`}
                        >
                          {frame}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentStep?.output !== undefined && (
                <div className="space-y-1">
                  <div className="font-code text-xs font-bold text-[#7E91B8]">
                    STDOUT 輸出
                  </div>
                  <div className="rail-well px-3.5 py-2 font-code text-sm font-bold text-[#4ADE80]">
                    {currentStep.output}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
