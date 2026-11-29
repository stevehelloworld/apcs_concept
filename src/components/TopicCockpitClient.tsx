"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HelpCircle,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react";
import type { ConceptLesson } from "@/lib/concept-lessons";
import type { TopicChannelTheme } from "@/lib/topic-theme";
import type {
  PublicQuestionRecord,
  TopicRecord,
  TopicSummary,
  UserRole,
} from "@/lib/types";
import { ConceptTeachSlideView } from "./ConceptTeachSlideView";
import { ConceptTraceView } from "./ConceptTraceView";
import { PitfallCompareClient } from "./PitfallCompareClient";
import { PracticeQuestionCard } from "./PracticeQuestionCard";
import { TopicVisualizerHost } from "./visualizers/TopicVisualizerHost";

export type CockpitStage = "concepts" | "trace" | "lab" | "practice";

const STAGE_META: Array<{
  key: CockpitStage;
  stepNum: string;
  label: string;
  shortNext: string;
}> = [
  { key: "concepts", stepNum: "①", label: "講觀念", shortNext: "看程式碼追蹤" },
  { key: "trace", stepNum: "②", label: "看追蹤", shortNext: "互動實驗與例題" },
  { key: "lab", stepNum: "③", label: "互動實驗", shortNext: "帶做本線考題" },
  { key: "practice", stepNum: "④", label: "帶做題", shortNext: "完整題庫練習" },
];

function resolveStage(raw?: string): { stage: CockpitStage; labMode: "sim" | "pitfall" } {
  if (raw === "trace") return { stage: "trace", labMode: "sim" };
  if (raw === "lab" || raw === "recon") return { stage: "lab", labMode: "sim" };
  if (raw === "pitfalls") return { stage: "lab", labMode: "pitfall" };
  if (raw === "practice") return { stage: "practice", labMode: "sim" };
  return { stage: "concepts", labMode: "sim" };
}

interface TopicCockpitClientProps {
  topic: TopicRecord;
  allTopics: TopicSummary[];
  questions: PublicQuestionRecord[];
  theme: TopicChannelTheme;
  conceptLessons: ConceptLesson[];
  syllabusTags: string[];
  initialStage?: string;
  isLoggedIn: boolean;
  userRole: UserRole | null;
}

export function TopicCockpitClient({
  topic,
  allTopics,
  questions,
  theme,
  conceptLessons,
  syllabusTags,
  initialStage = "concepts",
  isLoggedIn,
  userRole,
}: TopicCockpitClientProps) {
  const resolved = resolveStage(initialStage);
  const [stage, setStage] = useState<CockpitStage>(resolved.stage);
  const [labMode, setLabMode] = useState<"sim" | "pitfall">(resolved.labMode);
  const [lessonIdx, setLessonIdx] = useState(0);
  const [showBriefing, setShowBriefing] = useState(false);
  const [practiceSource, setPracticeSource] = useState<"all" | "official" | "mock">(
    "all"
  );
  const [practiceIdx, setPracticeIdx] = useState(0);

  useEffect(() => {
    const next = resolveStage(initialStage);
    setStage(next.stage);
    setLabMode(next.labMode);
  }, [initialStage]);

  useEffect(() => {
    if (!showBriefing) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setShowBriefing(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showBriefing]);

  const currentIdx = allTopics.findIndex((t) => t.slug === topic.slug);
  const prevTopic = currentIdx > 0 ? allTopics[currentIdx - 1] : null;
  const nextTopic =
    currentIdx >= 0 && currentIdx < allTopics.length - 1
      ? allTopics[currentIdx + 1]
      : null;

  const officialCount = questions.filter((q) =>
    q.official_ref?.startsWith("0915-")
  ).length;
  const mockCount = questions.filter((q) =>
    q.official_ref?.startsWith("SIM-")
  ).length;

  const filteredQuestions = useMemo(() => {
    if (practiceSource === "official") {
      return questions.filter((q) => !q.official_ref?.startsWith("SIM-"));
    }
    if (practiceSource === "mock") {
      return questions.filter((q) => q.official_ref?.startsWith("SIM-"));
    }
    return questions;
  }, [questions, practiceSource]);

  const safePracticeIdx =
    filteredQuestions.length > 0
      ? Math.min(practiceIdx, filteredQuestions.length - 1)
      : 0;
  const activePracticeQ = filteredQuestions[safePracticeIdx] ?? null;

  const stageIndex = STAGE_META.findIndex((s) => s.key === stage);
  const prevStageMeta = stageIndex > 0 ? STAGE_META[stageIndex - 1] : null;
  const nextStageMeta =
    stageIndex >= 0 && stageIndex < STAGE_META.length - 1
      ? STAGE_META[stageIndex + 1]
      : null;

  function handleJumpToRef(officialRef: string) {
    const targetUpper = officialRef.trim().toUpperCase();
    const foundIdx = questions.findIndex(
      (q) => (q.official_ref ?? "").toUpperCase() === targetUpper
    );
    setPracticeSource("all");
    if (foundIdx >= 0) {
      setPracticeIdx(foundIdx);
    } else {
      setPracticeIdx(0);
    }
    setStage("practice");
  }

  return (
    <div className="mx-auto max-w-[1520px] px-3 sm:px-5 py-3.5 space-y-4">
      {/* Single Clean Top Course Bar */}
      <header className="rail-frame overflow-hidden">
        <div className="h-1 w-full" style={{ backgroundColor: theme.hex }} />
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              data-on-light-accent={
                theme.buttonText === "#0B1230" ? "true" : undefined
              }
              data-on-accent={theme.buttonText === "#FFFFFF" ? "true" : undefined}
              className="rounded px-2 py-0.5 font-display text-xs font-extrabold shrink-0"
              style={{ backgroundColor: theme.hex, color: theme.buttonText }}
            >
              {theme.code}
            </span>
            <h1 className="truncate text-base sm:text-xl font-black text-white">
              {topic.title}
            </h1>
          </div>

          <nav
            aria-label="課程教學步驟"
            className="rail-well inline-flex flex-wrap items-center gap-1 p-1"
          >
            {STAGE_META.map((item) => {
              const active = stage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStage(item.key)}
                  aria-current={active ? "step" : undefined}
                  className={`inline-flex items-center gap-1 rounded px-3 py-1 text-xs sm:text-sm font-bold ui-transition ${
                    active ? "" : "text-[#B8C5E0] hover:text-white"
                  }`}
                  style={
                    active
                      ? { backgroundColor: theme.buttonBg, color: theme.buttonText }
                      : undefined
                  }
                >
                  <span>{item.stepNum}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setShowBriefing(true)}
            aria-label="課程簡報與快捷鍵說明"
            className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold shrink-0"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2.2} />
            <span className="hidden sm:inline">簡報</span>
          </button>
        </div>
      </header>

      {/* Stage 1: Whiteboard Concept Slides */}
      {stage === "concepts" && (
        <ConceptTeachSlideView
          theme={theme}
          lessons={conceptLessons}
          lessonIdx={lessonIdx}
          onSelectLesson={setLessonIdx}
          cmsConcepts={topic.core_concepts}
          onJumpToRef={handleJumpToRef}
        />
      )}

      {/* Stage 2: Guided Line-by-Line Execution Trace */}
      {stage === "trace" && (
        <ConceptTraceView
          lessons={conceptLessons}
          lessonIdx={lessonIdx}
          onSelectLesson={setLessonIdx}
        />
      )}

      {/* Stage 3: Interactive Visualizer (with full APCS Problem) & Pitfalls */}
      {stage === "lab" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="rail-well inline-flex gap-1 p-1">
              <button
                type="button"
                onClick={() => setLabMode("sim")}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs sm:text-sm font-bold ui-transition ${
                  labMode === "sim"
                    ? "bg-white text-[#0B1230]"
                    : "text-[#B8C5E0] hover:text-white"
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" strokeWidth={2} />
                <span>互動模擬（附原題）</span>
              </button>
              <button
                type="button"
                onClick={() => setLabMode("pitfall")}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs sm:text-sm font-bold ui-transition ${
                  labMode === "pitfall"
                    ? "bg-[#E21D2D] text-white"
                    : "text-[#B8C5E0] hover:text-white"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2} />
                <span>地雷對照 A/B ({topic.pitfalls.length})</span>
              </button>
            </div>
          </div>

          {labMode === "sim" ? (
            <TopicVisualizerHost
              type={topic.visualizer_type}
              questions={questions}
            />
          ) : (
            <PitfallCompareClient pitfalls={topic.pitfalls} />
          )}
        </div>
      )}

      {/* Stage 4: Classroom Guided Question Practice */}
      {stage === "practice" && (
        <div className="space-y-3">
          <div className="rail-frame flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "all", label: `全部 (${questions.length})` },
                { key: "official", label: `官方 (${officialCount})` },
                { key: "mock", label: `模擬 (${mockCount})` },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setPracticeSource(opt.key as "all" | "official" | "mock");
                    setPracticeIdx(0);
                  }}
                  className={`rounded px-2.5 py-1 font-code text-xs font-bold ui-transition ${
                    practiceSource === opt.key
                      ? opt.key === "mock"
                        ? "bg-[#1E5BFF] text-white"
                        : "bg-white text-[#0B1230]"
                      : "border border-white/20 text-[#B8C5E0] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePracticeIdx <= 0}
                onClick={() => setPracticeIdx((p) => Math.max(0, p - 1))}
                className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>上一題</span>
              </button>

              <select
                aria-label="選擇本章題目"
                value={safePracticeIdx}
                onChange={(e) => setPracticeIdx(Number(e.target.value))}
                className="rail-input px-2.5 py-1 font-code text-xs font-bold max-w-[230px]"
              >
                {filteredQuestions.map((q, idx) => (
                  <option key={q.id} value={idx}>
                    {idx + 1}/{filteredQuestions.length} ·{" "}
                    {q.official_ref ?? `Q${q.id}`} {q.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={safePracticeIdx >= filteredQuestions.length - 1}
                onClick={() =>
                  setPracticeIdx((p) =>
                    Math.min(Math.max(0, filteredQuestions.length - 1), p + 1)
                  )
                }
                className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
              >
                <span>下一題</span>
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {activePracticeQ ? (
            <PracticeQuestionCard
              question={activePracticeQ}
              isLoggedIn={isLoggedIn}
              userRole={userRole}
              projectorMode
            />
          ) : (
            <div className="rail-frame p-8 text-center text-sm text-[#B8C5E0]">
              此篩選分類目前無題目。
            </div>
          )}
        </div>
      )}

      {/* Guided Bottom Flow Bar */}
      <footer className="rail-well flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        {prevStageMeta ? (
          <button
            type="button"
            onClick={() => setStage(prevStageMeta.key)}
            className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>
              上一步：{prevStageMeta.stepNum} {prevStageMeta.label}
            </span>
          </button>
        ) : (
          <Link
            href="/topics"
            className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            <span>返回路線總覽</span>
          </Link>
        )}

        <div className="font-code text-xs font-bold text-[#7E91B8] hidden sm:block">
          步驟 {stageIndex + 1} / {STAGE_META.length}
        </div>

        {nextStageMeta ? (
          <button
            type="button"
            onClick={() => setStage(nextStageMeta.key)}
            className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
          >
            <span>下一步：{STAGE_META[stageIndex]?.shortNext}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        ) : (
          <Link
            href={`/practice?topic=${topic.slug}`}
            className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
          >
            <Terminal className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>進入完整刷題台</span>
          </Link>
        )}
      </footer>

      {/* Course Briefing & Shortcuts Modal (z-[80]) */}
      {showBriefing && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          onClick={() => setShowBriefing(false)}
          role="dialog"
          aria-modal="true"
          aria-label="課程簡報與快速鍵說明"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rail-frame w-full max-w-lg bg-[#0B1230] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 font-display text-xs font-extrabold"
                  style={{ backgroundColor: theme.hex, color: theme.buttonText }}
                >
                  {theme.code}
                </span>
                <h2 className="text-base font-black text-white">{topic.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowBriefing(false)}
                aria-label="關閉簡報"
                className="rail-btn p-1"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {topic.summary && (
              <p className="text-sm leading-relaxed text-[#B8C5E0]">
                {topic.summary}
              </p>
            )}

            <div className="space-y-1.5">
              <div className="font-code text-xs font-bold text-[#7E91B8]">
                對應官方檢測範圍（官方 {officialCount} 題 · 原創模擬 {mockCount} 題）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {syllabusTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-white/20 bg-[#070C22] px-2.5 py-0.5 font-code text-xs font-bold text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="rail-well p-3 space-y-1 font-code text-xs text-[#B8C5E0]">
              <div className="font-bold text-white">教學節奏與快捷鍵</div>
              <div>流程：① 講觀念 → ② 看追蹤 → ③ 互動實驗 → ④ 帶做題</div>
              <div>← / → ：單步前進或後退（看追蹤）</div>
              <div>R ：揭曉或收合地雷修正／考題解析</div>
              <div>Shift + G ：隨時開啟課堂速跳與題號搜尋</div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
              {prevTopic ? (
                <Link
                  href={`/topics/${prevTopic.slug}`}
                  onClick={() => setShowBriefing(false)}
                  className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{prevTopic.title}</span>
                </Link>
              ) : (
                <span />
              )}

              {nextTopic && (
                <Link
                  href={`/topics/${nextTopic.slug}`}
                  onClick={() => setShowBriefing(false)}
                  className="rail-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <span>{nextTopic.title}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
