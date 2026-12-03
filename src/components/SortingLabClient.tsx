"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Play,
  Swords,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  SORT_ALGO_MAP,
  SORT_ALGORITHMS,
  SORT_MIDPOINT_QUIZZES,
  SORT_PRESETS,
  generateSortSteps,
  type SortAlgoId,
} from "@/lib/sorting-engine";
import { PythonCodeView } from "./PythonCodeView";
import { SortingRacePanel } from "./SortingRacePanel";
import { SortingStageCanvas } from "./SortingStageCanvas";

type SortStage = "concepts" | "animate" | "compare";

const STAGE_META: Array<{
  key: SortStage;
  stepNum: string;
  label: string;
  shortNext: string;
}> = [
  { key: "concepts", stepNum: "①", label: "觀念圖解", shortNext: "看動畫逐步追蹤" },
  { key: "animate", stepNum: "②", label: "動畫單步追蹤", shortNext: "看總表與隨堂考" },
  { key: "compare", stepNum: "③", label: "總表比較與考題", shortNext: "回觀念複習" },
];

function renderCodeOnly(text: string, keyPrefix: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="mx-0.5 rounded border border-white/15 bg-[#0B1230]/75 px-1.5 py-0.5 font-code text-[0.9em] font-bold text-[#FFD452]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function renderRichInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="mx-0.5 rounded border border-white/15 bg-[#0B1230]/75 px-1.5 py-0.5 font-code text-[0.9em] font-bold text-[#FFD452]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-black text-white">
          {renderCodeOnly(part.slice(2, -2), `b-${idx}`)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function SortingLabClient() {
  const [algoId, setAlgoId] = useState<SortAlgoId>("bubble");
  const [stage, setStage] = useState<SortStage>("concepts");
  const [animateMode, setAnimateMode] = useState<"single" | "race">("single");

  // Stage ② Animation State
  const [presetKey, setPresetKey] = useState<string>("classic");
  const [numbers, setNumbers] = useState<number[]>(SORT_PRESETS[0].numbers);
  const [customInput, setCustomInput] = useState<string>(
    SORT_PRESETS[0].numbers.join(", ")
  );
  const [customError, setCustomError] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(550);

  // Stage ③ Classroom Midpoint Quiz State
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizChoice, setQuizChoice] = useState<SortAlgoId | null>(null);

  const activeAlgo = SORT_ALGO_MAP[algoId];

  const steps = useMemo(
    () => generateSortSteps(algoId, numbers),
    [algoId, numbers]
  );

  const safeStepIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const currentStep = steps[safeStepIdx] ?? steps[0];

  // Auto playback loop on Stage ②
  useEffect(() => {
    if (!isPlaying || stage !== "animate" || animateMode !== "single") return;
    if (safeStepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= steps.length - 1) {
          setIsPlaying(false);
        }
        return Math.min(steps.length - 1, next);
      });
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stage, animateMode, safeStepIdx, steps.length, speedMs]);

  // Keyboard shortcuts on Stage ②
  useEffect(() => {
    if (stage !== "animate" || animateMode !== "single") return;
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
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => {
          if (!prev && safeStepIdx >= steps.length - 1) {
            setStepIdx(0);
          }
          return !prev;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, animateMode, steps.length, safeStepIdx]);

  function handleSelectAlgo(nextAlgo: SortAlgoId) {
    setAlgoId(nextAlgo);
    setStepIdx(0);
    setIsPlaying(false);
  }

  function handleSelectStage(nextStage: SortStage) {
    setStage(nextStage);
    if (nextStage !== "animate") {
      setIsPlaying(false);
    }
  }

  function handleSelectPreset(key: string) {
    const found = SORT_PRESETS.find((p) => p.key === key);
    if (!found) return;
    setPresetKey(key);
    setNumbers(found.numbers);
    setCustomInput(found.numbers.join(", "));
    setCustomError(null);
    setStepIdx(0);
    setIsPlaying(false);
  }

  function handleRandomize() {
    const arr = Array.from(
      { length: 6 },
      () => Math.floor(Math.random() * 45) + 5
    );
    setPresetKey("custom");
    setNumbers(arr);
    setCustomInput(arr.join(", "));
    setCustomError(null);
    setStepIdx(0);
    setIsPlaying(false);
  }

  function handleApplyCustom() {
    const parts = customInput
      .split(/[\s,，、]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length < 2 || parts.length > 8) {
      setCustomError("請輸入 2 到 8 個整數（以逗號或空白分隔）。");
      return;
    }
    const parsed = parts.map((s) => Number(s));
    if (parsed.some((n) => !Number.isInteger(n) || n < -99 || n > 999)) {
      setCustomError("請輸入 -99 到 999 之間的整數。");
      return;
    }
    setPresetKey("custom");
    setNumbers(parsed);
    setCustomError(null);
    setStepIdx(0);
    setIsPlaying(false);
  }

  function handleTogglePlay() {
    if (!isPlaying && safeStepIdx >= steps.length - 1) {
      setStepIdx(0);
    }
    setIsPlaying((prev) => !prev);
  }

  function handleNextPass() {
    if (!currentStep) return;
    const nextPassIdx = steps.findIndex(
      (s, idx) => idx > safeStepIdx && s.pass > currentStep.pass
    );
    if (nextPassIdx !== -1) {
      setIsPlaying(false);
      setStepIdx(nextPassIdx);
    }
  }

  const stageIndex = STAGE_META.findIndex((s) => s.key === stage);
  const prevStageMeta = stageIndex > 0 ? STAGE_META[stageIndex - 1] : null;
  const nextStageMeta =
    stageIndex >= 0 && stageIndex < STAGE_META.length - 1
      ? STAGE_META[stageIndex + 1]
      : null;

  const activeQuiz = SORT_MIDPOINT_QUIZZES[quizIdx] ?? SORT_MIDPOINT_QUIZZES[0];

  return (
    <div className="space-y-4">
      {/* Compact Header + Algorithm Selector + 3-Step Teaching Flow */}
      <header className="rail-frame overflow-hidden">
        <div
          className="h-1 w-full ui-transition"
          style={{ backgroundColor: activeAlgo.accentHex }}
        />
        <div className="p-3.5 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-[#1E5BFF] px-2 py-0.5 font-code text-xs font-bold text-white">
                  <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={2.2} />
                  SORT LAB
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  圖解常見排序法
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-[#B8C5E0]">
                選一種排序法，按「① 觀念圖解 → ② 動畫追蹤 → ③ 比較考題」帶全班逐步看懂
              </p>
            </div>

            <Link
              href="/topics/algorithms-complexity"
              className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <span>回演算法路線</span>
            </Link>
          </div>

          {/* 5 Algorithm Selector Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {SORT_ALGORITHMS.map((alg) => {
              const selected = alg.id === algoId;
              return (
                <button
                  key={alg.id}
                  type="button"
                  onClick={() => handleSelectAlgo(alg.id)}
                  data-on-accent={
                    selected && alg.badgeTextColor === "#FFFFFF"
                      ? "true"
                      : undefined
                  }
                  className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-bold ui-transition border ${
                    selected
                      ? "border-white/50 shadow-sm"
                      : "border-white/25 bg-[#070C22]/70 text-[#B8C5E0] hover:border-white/55 hover:text-white"
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: alg.accentHex,
                          color: alg.badgeTextColor,
                        }
                      : undefined
                  }
                >
                  <span>{alg.name}</span>
                  <span className="ml-1.5 font-code text-[11px] opacity-80 hidden sm:inline">
                    {alg.enName}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3-Step Linear Guided Tabs */}
          <div className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3">
            {STAGE_META.map((st) => {
              const active = stage === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => handleSelectStage(st.key)}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs sm:text-sm font-bold ui-transition border ${
                    active
                      ? "bg-white text-[#0B1230] border-white"
                      : "bg-[#070C22]/70 text-[#B8C5E0] border-white/20 hover:border-white/50 hover:text-white"
                  }`}
                >
                  <span className="font-code">{st.stepNum}</span>
                  <span className="truncate">{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* STAGE ①: Concept Whiteboard Slide */}
      {stage === "concepts" && (
        <section className="rail-frame p-4 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="rounded px-2.5 py-1 font-code text-xs font-bold"
                style={{
                  backgroundColor: activeAlgo.accentHex,
                  color: activeAlgo.badgeTextColor,
                }}
              >
                {activeAlgo.enName}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {activeAlgo.name}
              </h2>
            </div>

            <span
              data-on-accent="true"
              className={`rounded px-2.5 py-1 font-code text-xs font-bold ${
                activeAlgo.stable
                  ? "bg-[#168A3B] text-white"
                  : "bg-[#E21D2D] text-white"
              }`}
            >
              {activeAlgo.stable ? "穩定排序 (Stable)" : "不穩定排序 (Unstable)"}
            </span>
          </div>

          {/* One-sentence Big Idea */}
          <div className="rail-well px-4 py-3.5 text-base sm:text-lg font-bold text-white leading-relaxed">
            {renderRichInline(activeAlgo.bigIdea)}
          </div>

          {/* 3 Plain-Language Bullets */}
          <ul className="space-y-2.5 text-sm sm:text-base text-[#B8C5E0] leading-relaxed">
            {activeAlgo.plainPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-code text-xs font-black"
                  style={{
                    backgroundColor: activeAlgo.accentHex,
                    color: activeAlgo.badgeTextColor,
                  }}
                >
                  {idx + 1}
                </span>
                <span className="min-w-0">{renderRichInline(pt)}</span>
              </li>
            ))}
          </ul>

          {/* 4-Card Complexity & Stability Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rail-well p-3 space-y-1">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                最佳時間 Best
              </div>
              <div className="font-code text-sm sm:text-base font-black text-[#4ADE80]">
                {activeAlgo.bestTime}
              </div>
            </div>
            <div className="rail-well p-3 space-y-1">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                平均時間 Average
              </div>
              <div className="font-code text-sm sm:text-base font-black text-[#FFD452]">
                {activeAlgo.avgTime}
              </div>
            </div>
            <div className="rail-well p-3 space-y-1">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                最壞時間 Worst
              </div>
              <div className="font-code text-sm sm:text-base font-black text-[#FF7A85]">
                {activeAlgo.worstTime}
              </div>
            </div>
            <div className="rail-well p-3 space-y-1">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                額外空間・穩定性原因
              </div>
              <div className="font-code text-sm font-black text-white">
                {activeAlgo.space}
              </div>
              <p className="text-xs text-[#B8C5E0] leading-relaxed">
                {renderRichInline(activeAlgo.stableReason)}
              </p>
            </div>
          </div>

          {/* Static Pass Snapshots on [29, 10, 14, 37, 13] */}
          <div className="space-y-2.5">
            <div className="font-code text-xs font-bold text-[#7E91B8]">
              以 [29, 10, 14, 37, 13] 為例：每輪變化長什麼樣？
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activeAlgo.passSnapshots.map((snap, i) => (
                <div
                  key={snap.label}
                  className="rail-well p-3.5 space-y-1.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-code text-xs font-black text-[#FFD452]">
                      {i === 0 ? "起點" : `STEP ${i}`} ・ {snap.label}
                    </span>
                  </div>
                  <div className="font-code text-sm sm:text-base font-black text-white break-words">
                    {snap.arr}
                  </div>
                  <p className="text-xs text-[#B8C5E0] leading-relaxed">
                    {snap.highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Memory Rule + CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#FFC20E]/45 bg-[#FFC20E]/12 px-4 py-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <Lightbulb
                className="h-5 w-5 shrink-0 text-[#FFD452] mt-0.5"
                strokeWidth={2.2}
              />
              <div className="text-sm font-bold text-white leading-relaxed">
                <span className="text-[#FFD452] mr-1.5">記憶口訣：</span>
                {renderRichInline(activeAlgo.memoryRule)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectStage("animate")}
              className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold shrink-0"
            >
              <Play className="h-4 w-4" strokeWidth={2.2} />
              <span>看動畫單步追蹤 →</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE ②: Live Animated Bar Stage + Synchronized Python Tracing / Dual Race */}
      {stage === "animate" && currentStep && (
        <section className="space-y-4">
          <div className="rail-frame p-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAnimateMode("single")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-bold ui-transition ${
                  animateMode === "single" ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>單一演算法追蹤（圖解 + Python）</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setAnimateMode("race");
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-bold ui-transition ${
                  animateMode === "race" ? "rail-btn-primary" : "rail-btn"
                }`}
              >
                <Swords className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>雙演算法並排競速（同數列對決）</span>
              </button>
            </div>
            <span className="hidden sm:inline font-code text-xs text-[#7E91B8] px-2">
              {animateMode === "single"
                ? "適合一步步對照 Python 程式碼"
                : "同時跑兩種排序，直接比次數與穩定性"}
            </span>
          </div>

          {animateMode === "single" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 min-w-0">
                <SortingStageCanvas
                  algo={activeAlgo}
                  steps={steps}
                  stepIdx={safeStepIdx}
                  isPlaying={isPlaying}
                  speedMs={speedMs}
                  presetKey={presetKey}
                  customInput={customInput}
                  customError={customError}
                  onStepChange={(idx) => {
                    setIsPlaying(false);
                    setStepIdx(idx);
                  }}
                  onTogglePlay={handleTogglePlay}
                  onReset={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  onNextPass={handleNextPass}
                  onSpeedChange={setSpeedMs}
                  onSelectPreset={handleSelectPreset}
                  onRandomize={handleRandomize}
                  onCustomInputChange={setCustomInput}
                  onApplyCustom={handleApplyCustom}
                />
              </div>

              <div className="lg:col-span-5 min-w-0 space-y-3">
                <PythonCodeView
                  code={activeAlgo.code}
                  activeLine={currentStep.line}
                  caption={`${activeAlgo.enName} — PYTHON 3（第 ${currentStep.line} 行）`}
                />

                {/* Variable Watch Strip */}
                <div className="rail-frame p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-code text-xs font-bold text-[#7E91B8]">
                      變數監看列 VARIABLES
                    </span>
                    <span className="font-code text-[11px] text-[#7E91B8]">
                      鍵盤 ← / → 單步，空白鍵播放/暫停
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(currentStep.vars).map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded border border-white/20 bg-[#070C22] px-2.5 py-1 font-code text-xs font-bold"
                      >
                        <span className="text-[#7AA4FF]">{k}</span>
                        <span className="text-[#7E91B8] mx-1">=</span>
                        <span className="text-[#FFD452]">{String(v)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <SortingRacePanel
              initialLeftAlgo={algoId}
              numbers={numbers}
              presetKey={presetKey}
              onSelectPreset={handleSelectPreset}
              onRandomize={handleRandomize}
            />
          )}
        </section>
      )}

      {/* STAGE ③: Summary Table & Classroom Midpoint Quiz */}
      {stage === "compare" && (
        <section className="space-y-4">
          {/* 5-Algorithm Comparison Table */}
          <div className="rail-frame p-4 sm:p-5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white">
                  五大常見排序法總表比較
                </h2>
                <p className="text-xs text-[#B8C5E0]">
                  點選任一列可切換至該排序法，並直接打開動畫示範
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rail-well">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/20 bg-[#0B1230] font-code text-xs text-[#7E91B8]">
                    <th className="px-3 py-2.5">演算法</th>
                    <th className="px-3 py-2.5">最佳時間</th>
                    <th className="px-3 py-2.5">平均時間</th>
                    <th className="px-3 py-2.5">最壞時間</th>
                    <th className="px-3 py-2.5">額外空間</th>
                    <th className="px-3 py-2.5">穩定性</th>
                    <th className="px-3 py-2.5">APCS 中途狀態特徵</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {SORT_ALGORITHMS.map((alg) => {
                    const isSelected = alg.id === algoId;
                    return (
                      <tr
                        key={alg.id}
                        onClick={() => handleSelectAlgo(alg.id)}
                        className={`cursor-pointer ui-transition ${
                          isSelected
                            ? "bg-white/[0.06]"
                            : "hover:bg-white/[0.03]"
                        }`}
                      >
                        <td className="px-3 py-3 font-bold text-white whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: alg.accentHex }}
                            />
                            <span>{alg.name}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectAlgo(alg.id);
                                handleSelectStage("animate");
                              }}
                              className="ml-1 rounded border border-white/25 px-1.5 py-0.5 font-code text-[11px] text-[#7AA4FF] hover:border-white hover:text-white"
                            >
                              演示
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-code text-[#4ADE80]">
                          {alg.bestTime}
                        </td>
                        <td className="px-3 py-3 font-code text-[#FFD452]">
                          {alg.avgTime}
                        </td>
                        <td className="px-3 py-3 font-code text-[#FF7A85]">
                          {alg.worstTime}
                        </td>
                        <td className="px-3 py-3 font-code text-[#B8C5E0]">
                          {alg.space}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            data-on-accent="true"
                            className={`rounded px-2 py-0.5 font-code text-xs font-bold ${
                              alg.stable
                                ? "bg-[#168A3B] text-white"
                                : "bg-[#E21D2D] text-white"
                            }`}
                          >
                            {alg.stable ? "穩定" : "不穩定"}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-[#B8C5E0] leading-relaxed">
                          {renderRichInline(alg.apcsKeyCue)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Classroom Midpoint Quiz (1 question per view) */}
          {activeQuiz && (
            <div className="rail-frame p-4 sm:p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#FFC20E] px-2 py-0.5 font-code text-xs font-black text-[#0B1230]">
                    課堂隨堂考 {quizIdx + 1} / {SORT_MIDPOINT_QUIZZES.length}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    看中途陣列猜排序法
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={quizIdx <= 0}
                    onClick={() => {
                      setQuizIdx((i) => Math.max(0, i - 1));
                      setQuizChoice(null);
                    }}
                    className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
                    <span>上一題</span>
                  </button>
                  <button
                    type="button"
                    disabled={quizIdx >= SORT_MIDPOINT_QUIZZES.length - 1}
                    onClick={() => {
                      setQuizIdx((i) =>
                        Math.min(SORT_MIDPOINT_QUIZZES.length - 1, i + 1)
                      );
                      setQuizChoice(null);
                    }}
                    className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
                  >
                    <span>下一題</span>
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-6 rail-well p-4 space-y-3">
                  <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                    {activeQuiz.prompt}
                  </p>
                  <div className="space-y-2 font-code text-xs sm:text-sm">
                    <div className="rounded border border-white/15 bg-[#0B1230] px-3 py-2">
                      <span className="text-[#7E91B8] mr-2">初始：</span>
                      <span className="font-bold text-white">
                        [{activeQuiz.initialArr.join(", ")}]
                      </span>
                    </div>
                    <div className="rounded border border-[#1E5BFF]/50 bg-[#1E5BFF]/15 px-3 py-2">
                      <span className="text-[#7AA4FF] mr-2">中途：</span>
                      <span className="font-black text-[#FFD452]">
                        [{activeQuiz.midArr.join(", ")}]
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#B8C5E0]">{activeQuiz.passNote}</p>
                </div>

                <div className="lg:col-span-6 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeQuiz.options.map((opt) => {
                      const picked = quizChoice === opt.id;
                      const isCorrect = opt.id === activeQuiz.answer;
                      let cls =
                        "rail-btn px-3 py-2.5 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2";
                      if (quizChoice !== null) {
                        if (isCorrect) {
                          cls =
                            "rounded-md border border-[#22B14C] bg-[#22B14C]/22 px-3 py-2.5 text-left text-xs sm:text-sm font-bold text-white flex items-center justify-between gap-2";
                        } else if (picked) {
                          cls =
                            "rounded-md border border-[#E21D2D] bg-[#E21D2D]/22 px-3 py-2.5 text-left text-xs sm:text-sm font-bold text-white flex items-center justify-between gap-2";
                        }
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setQuizChoice(opt.id)}
                          className={cls}
                        >
                          <span>{opt.label}</span>
                          {quizChoice !== null && isCorrect && (
                            <CheckCircle2
                              className="h-4 w-4 text-[#4ADE80] shrink-0"
                              strokeWidth={2.2}
                            />
                          )}
                          {quizChoice !== null && picked && !isCorrect && (
                            <XCircle
                              className="h-4 w-4 text-[#FF7A85] shrink-0"
                              strokeWidth={2.2}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizChoice !== null && (
                    <div className="rail-plate p-3.5 space-y-2">
                      <div className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                        {activeQuiz.explanation}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectAlgo(activeQuiz.answer);
                          handleSelectStage("animate");
                        }}
                        className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                      >
                        <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                        <span>切到這個排序法動畫驗證</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Topic & Practice Cross-Links */}
          <div className="rail-frame p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#B8C5E0]">
              看完排序圖解，可回到路線教材或直接刷排序與效能實戰題（含 <span className="font-code font-bold text-white">SIM-19</span> 插入排序中期狀態題與 <span className="font-code font-bold text-white">SIM-21..26</span>）。
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/topics/algorithms-complexity?stage=concepts"
                className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
                <span>回到「演算法與效能」路線</span>
              </Link>
              <Link
                href="/practice?topic=algorithms-complexity"
                className="rail-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
              >
                <Terminal className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>去刷排序與搜尋考題</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Guided Flow Bar */}
      <footer className="rail-frame px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          {prevStageMeta ? (
            <button
              type="button"
              onClick={() => handleSelectStage(prevStageMeta.key)}
              className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              <span>
                上一步：{prevStageMeta.stepNum} {prevStageMeta.label}
              </span>
            </button>
          ) : (
            <Link
              href="/topics/algorithms-complexity"
              className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              <span>回演算法路線</span>
            </Link>
          )}
        </div>

        <div className="hidden sm:block font-code text-xs text-[#7E91B8]">
          排序步驟 {stageIndex + 1} / {STAGE_META.length} ・ {activeAlgo.name}
        </div>

        <div>
          {nextStageMeta ? (
            <button
              type="button"
              onClick={() => handleSelectStage(nextStageMeta.key)}
              className="rail-btn-cobalt inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
            >
              <span>
                下一步：{nextStageMeta.stepNum} {nextStageMeta.label}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </button>
          ) : (
            <Link
              href="/practice?topic=algorithms-complexity"
              className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
            >
              <Terminal className="h-4 w-4" strokeWidth={2.2} />
              <span>前往題庫練排序題 →</span>
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
