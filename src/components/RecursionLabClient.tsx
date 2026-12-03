"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Lightbulb,
  Play,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  RECURSION_QUIZZES,
  RECURSION_SCENARIO_MAP,
  RECURSION_SCENARIOS,
  generateRecursionSteps,
  type OrderVariant,
  type RecursionScenarioId,
} from "@/lib/recursion-engine";
import { PythonCodeView } from "./PythonCodeView";
import { RecursionTreeStage } from "./RecursionTreeStage";

type RecStage = "concepts" | "animate" | "traps";

const STAGE_META: Array<{
  key: RecStage;
  stepNum: string;
  label: string;
}> = [
  { key: "concepts", stepNum: "①", label: "觀念圖解" },
  { key: "animate", stepNum: "②", label: "呼叫樹與堆疊動畫" },
  { key: "traps", stepNum: "③", label: "必考陷阱與隨堂考" },
];

const REC_TRAPS = [
  {
    title: "忘記寫終止條件或基底縮錯邊界",
    detail:
      "每次遞迴參數必須「嚴格往 Base Case 靠近」，若寫成 `n == 0` 卻傳入負數或偶數跳格會無限呼叫直到 `RecursionError`。",
  },
  {
    title: "連乘遞迴基底誤回傳 0（0915-Q11）",
    detail:
      "算 `n * fun(n - 1)` 時若基底寫 `return 0`，整串回傳乘起來永遠歸零；乘法基底必須是 `return 1`、加法累積基底才是 `return 0`。",
  },
  {
    title: "把「呼叫後」的 print 當成不會執行",
    detail:
      "只要有進入遞迴呼叫，後面還沒跑的 `print` 都會先存進 Call Stack；等底層 `return` 後逐層喚醒繼續印。",
  },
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

function cardToneClasses(tone: "good" | "bad" | "accent" | "neutral") {
  if (tone === "bad") {
    return {
      box: "border-[#E21D2D]/50 bg-[#E21D2D]/12",
      badge: "bg-[#E21D2D] text-white",
    };
  }
  if (tone === "good") {
    return {
      box: "border-[#22B14C]/50 bg-[#22B14C]/12",
      badge: "bg-[#168A3B] text-white",
    };
  }
  if (tone === "accent") {
    return {
      box: "border-[#1E5BFF]/50 bg-[#1E5BFF]/15",
      badge: "bg-[#1E5BFF] text-white",
    };
  }
  return {
    box: "border-white/20 bg-[#070C22]",
    badge: "bg-white text-[#0B1230]",
  };
}

export function RecursionLabClient() {
  const [scenarioId, setScenarioId] = useState<RecursionScenarioId>("fib");
  const [stage, setStage] = useState<RecStage>("concepts");
  const [nVal, setNVal] = useState<number>(RECURSION_SCENARIO_MAP.fib.defaultN);
  const [memoEnabled, setMemoEnabled] = useState<boolean>(false);
  const [orderVariant, setOrderVariant] = useState<OrderVariant>("post");
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(480);

  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizChoice, setQuizChoice] = useState<"A" | "B" | "C" | "D" | null>(null);

  const scenario = RECURSION_SCENARIO_MAP[scenarioId];
  const code = scenario.getCode({ memo: memoEnabled, orderVariant });

  const steps = useMemo(
    () =>
      generateRecursionSteps(scenarioId, {
        n: nVal,
        memo: memoEnabled,
        orderVariant,
      }),
    [scenarioId, nVal, memoEnabled, orderVariant]
  );

  const safeStepIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const currentStep = steps[safeStepIdx] ?? steps[0];

  useEffect(() => {
    if (!isPlaying || stage !== "animate") return;
    if (safeStepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= steps.length - 1) setIsPlaying(false);
        return Math.min(steps.length - 1, next);
      });
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stage, safeStepIdx, steps.length, speedMs]);

  useEffect(() => {
    if (stage !== "animate") return;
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
        setStepIdx((p) => Math.max(0, p - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((p) => Math.min(steps.length - 1, p + 1));
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => {
          if (!prev && safeStepIdx >= steps.length - 1) setStepIdx(0);
          return !prev;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, steps.length, safeStepIdx]);

  function handleSelectScenario(nextId: RecursionScenarioId) {
    setScenarioId(nextId);
    setNVal(RECURSION_SCENARIO_MAP[nextId].defaultN);
    setStepIdx(0);
    setIsPlaying(false);
  }

  function handleSelectStage(nextStage: RecStage) {
    setStage(nextStage);
    if (nextStage !== "animate") setIsPlaying(false);
  }

  const stageIndex = STAGE_META.findIndex((s) => s.key === stage);
  const prevStageMeta = stageIndex > 0 ? STAGE_META[stageIndex - 1] : null;
  const nextStageMeta =
    stageIndex >= 0 && stageIndex < STAGE_META.length - 1
      ? STAGE_META[stageIndex + 1]
      : null;

  const activeQuiz = RECURSION_QUIZZES[quizIdx] ?? RECURSION_QUIZZES[0];

  return (
    <div className="space-y-4">
      {/* Header + Scenario Selector + 3-Step Flow */}
      <header className="rail-frame overflow-hidden">
        <div
          className="h-1 w-full ui-transition"
          style={{ backgroundColor: scenario.accentHex }}
        />
        <div className="p-3.5 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-[#FFC20E] px-2 py-0.5 font-code text-xs font-black text-[#0B1230]">
                  <GitBranch className="h-3.5 w-3.5" strokeWidth={2.2} />
                  RECURSION LAB
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  圖解遞迴呼叫樹與堆疊
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-[#B8C5E0]">
                看懂「去程壓棧 → 觸底回傳 → 回程執行」三段旅程，並比較一般遞迴與記憶化 Memo 差異
              </p>
            </div>

            <Link
              href="/topics/functions-recursion"
              className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <span>回函式與遞迴路線</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {RECURSION_SCENARIOS.map((sc) => {
              const selected = sc.id === scenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectScenario(sc.id)}
                  data-on-accent={
                    selected && sc.badgeTextColor === "#FFFFFF" ? "true" : undefined
                  }
                  className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-bold ui-transition border ${
                    selected
                      ? "border-white/50 shadow-sm"
                      : "border-white/25 bg-[#070C22]/70 text-[#B8C5E0] hover:border-white/55 hover:text-white"
                  }`}
                  style={
                    selected
                      ? { backgroundColor: sc.accentHex, color: sc.badgeTextColor }
                      : undefined
                  }
                >
                  <span>{sc.name}</span>
                  <span className="ml-1.5 font-code text-[11px] opacity-80 hidden sm:inline">
                    {sc.enName}
                  </span>
                </button>
              );
            })}
          </div>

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
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="rounded px-2.5 py-1 font-code text-xs font-bold"
                style={{
                  backgroundColor: scenario.accentHex,
                  color: scenario.badgeTextColor,
                }}
              >
                {scenario.enName}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {scenario.name}
              </h2>
            </div>
          </div>

          <div className="rail-well px-4 py-3.5 text-base sm:text-lg font-bold text-white leading-relaxed">
            {renderRichInline(scenario.bigIdea)}
          </div>

          <ul className="space-y-2.5 text-sm sm:text-base text-[#B8C5E0] leading-relaxed">
            {scenario.plainPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-code text-xs font-black"
                  style={{
                    backgroundColor: scenario.accentHex,
                    color: scenario.badgeTextColor,
                  }}
                >
                  {idx + 1}
                </span>
                <span className="min-w-0">{renderRichInline(pt)}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5">
            <div className="font-code text-xs font-bold text-[#7E91B8]">
              {scenario.compareTitle}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {scenario.compareCards.map((card) => {
                const tc = cardToneClasses(card.tone);
                return (
                  <div
                    key={card.heading}
                    className={`rounded-md border p-3.5 sm:p-4 space-y-2.5 min-w-0 ${tc.box}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-black text-white">
                        {card.heading}
                      </span>
                      <span
                        data-on-accent={card.tone !== "neutral" ? "true" : undefined}
                        className={`rounded px-2 py-0.5 font-code text-[11px] font-bold ${tc.badge}`}
                      >
                        {card.badge}
                      </span>
                    </div>
                    <div className="space-y-1 font-code text-xs text-white/90 leading-relaxed">
                      {card.lines.map((line, li) => (
                        <div key={li} className="break-words">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#FFC20E]/45 bg-[#FFC20E]/12 px-4 py-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <Lightbulb
                className="h-5 w-5 shrink-0 text-[#FFD452] mt-0.5"
                strokeWidth={2.2}
              />
              <div className="text-sm font-bold text-white leading-relaxed">
                <span className="text-[#FFD452] mr-1.5">記憶口訣：</span>
                {renderRichInline(scenario.memoryRule)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectStage("animate")}
              className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold shrink-0"
            >
              <Play className="h-4 w-4" strokeWidth={2.2} />
              <span>看呼叫樹與堆疊動畫 →</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE ②: Live SVG Call-Tree + Stack + Synchronized Python Tracing */}
      {stage === "animate" && currentStep && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 min-w-0">
            <RecursionTreeStage
              scenario={scenario}
              nVal={nVal}
              memoEnabled={memoEnabled}
              orderVariant={orderVariant}
              steps={steps}
              stepIdx={safeStepIdx}
              isPlaying={isPlaying}
              speedMs={speedMs}
              onChangeN={(nextN) => {
                setIsPlaying(false);
                setNVal(nextN);
                setStepIdx(0);
              }}
              onToggleMemo={(nextMemo) => {
                setIsPlaying(false);
                setMemoEnabled(nextMemo);
                setStepIdx(0);
              }}
              onChangeOrderVariant={(nextVar) => {
                setIsPlaying(false);
                setOrderVariant(nextVar);
                setStepIdx(0);
              }}
              onStepChange={(idx) => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
              onTogglePlay={() => {
                if (!isPlaying && safeStepIdx >= steps.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              onReset={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              onJumpEnd={() => {
                setIsPlaying(false);
                setStepIdx(Math.max(0, steps.length - 1));
              }}
              onSpeedChange={setSpeedMs}
            />
          </div>

          <div className="lg:col-span-5 min-w-0 space-y-3">
            <PythonCodeView
              code={code}
              activeLine={currentStep.line}
              caption={`${scenario.enName} — PYTHON 3（第 ${currentStep.line} 行）`}
            />

            <div className="rail-frame p-3.5 space-y-2">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                目前區域變數 VARIABLES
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
        </section>
      )}

      {/* STAGE ③: APCS Pitfalls & Classroom Quiz */}
      {stage === "traps" && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {REC_TRAPS.map((trap) => (
              <div key={trap.title} className="rail-frame p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-black text-[#FF7A85]">
                  <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  <span>{trap.title}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#B8C5E0] leading-relaxed">
                  {renderRichInline(trap.detail)}
                </p>
              </div>
            ))}
          </div>

          {activeQuiz && (
            <div className="rail-frame p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#FFC20E] px-2 py-0.5 font-code text-xs font-black text-[#0B1230]">
                    遞迴隨堂考 {quizIdx + 1} / {RECURSION_QUIZZES.length}
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-white">
                    呼叫次數、印出順序與基底陷阱
                  </h2>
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
                    disabled={quizIdx >= RECURSION_QUIZZES.length - 1}
                    onClick={() => {
                      setQuizIdx((i) =>
                        Math.min(RECURSION_QUIZZES.length - 1, i + 1)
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
                <div className="lg:col-span-6 space-y-3">
                  <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                    {activeQuiz.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeQuiz.options.map((opt) => {
                      const picked = quizChoice === opt.key;
                      const isCorrect = opt.key === activeQuiz.answer;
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
                          key={opt.key}
                          type="button"
                          onClick={() => setQuizChoice(opt.key)}
                          className={cls}
                        >
                          <span className="font-code">
                            {opt.key}. {opt.text}
                          </span>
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
                          handleSelectScenario(activeQuiz.targetScenario);
                          handleSelectStage("animate");
                        }}
                        className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                      >
                        <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                        <span>切到動畫實地追蹤一次</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 min-w-0">
                  <PythonCodeView code={activeQuiz.code} compact />
                </div>
              </div>
            </div>
          )}

          <div className="rail-frame p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#B8C5E0]">
              {renderRichInline(
                "看完遞迴樹與 Call Stack，建議接著刷函式與遞迴歷屆考題（`0915-Q8`、`Q11`、`Q16`、`SIM-13..16`）。"
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/topics/functions-recursion?stage=concepts"
                className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
                <span>回「函式與遞迴」路線</span>
              </Link>
              <Link
                href="/practice?topic=functions-recursion"
                className="rail-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
              >
                <Terminal className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>去刷遞迴實戰題</span>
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
              href="/topics/functions-recursion"
              className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              <span>回函式與遞迴路線</span>
            </Link>
          )}
        </div>

        <div className="hidden sm:block font-code text-xs text-[#7E91B8]">
          遞迴步驟 {stageIndex + 1} / {STAGE_META.length} ・ {scenario.name}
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
              href="/practice?topic=functions-recursion"
              className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
            >
              <Terminal className="h-4 w-4" strokeWidth={2.2} />
              <span>前往題庫練遞迴題 →</span>
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
