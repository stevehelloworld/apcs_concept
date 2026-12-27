"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Terminal,
} from "lucide-react";
import type { ConceptLesson } from "@/lib/concept-lessons";
import type { TopicChannelTheme } from "@/lib/topic-theme";
import type {
  PublicQuestionRecord,
  TopicRecord,
  TopicSummary,
  UserRole,
} from "@/lib/types";
import { ConceptFilmPlayer } from "./concept-film/ConceptFilmPlayer";
import type { FilmSceneDef } from "./concept-film/film-types";
import { buildAlgorithmsScenes } from "./concept-film/scenes/AlgorithmsFilm";
import { buildControlFlowScenes } from "./concept-film/scenes/ControlFlowFilm";
import { buildFunctionsRecursionScenes } from "./concept-film/scenes/FunctionsRecursionFilm";
import { buildListsGridScenes } from "./concept-film/scenes/ListsGridFilm";
import { buildLoopsRangeScenes } from "./concept-film/scenes/LoopsRangeFilm";
import { ControlFlowPrimmStudio } from "./primm/ControlFlowPrimmStudio";
import { PracticeQuestionCard } from "./PracticeQuestionCard";

export type CockpitStage = "concepts" | "trace" | "lab" | "practice";

function buildScenesForTopic(slug: string): FilmSceneDef[] {
  switch (slug) {
    case "control-flow":
      return buildControlFlowScenes();
    case "loops-range":
      return buildLoopsRangeScenes();
    case "lists-grid":
      return buildListsGridScenes();
    case "functions-recursion":
      return buildFunctionsRecursionScenes();
    case "algorithms-complexity":
      return buildAlgorithmsScenes();
    default:
      return buildControlFlowScenes();
  }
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
  initialStage = "concepts",
  isLoggedIn,
  userRole,
}: TopicCockpitClientProps) {
  const [viewMode, setViewMode] = useState<"film" | "practice">(
    initialStage === "practice" ? "practice" : "film"
  );
  const [sceneIdx, setSceneIdx] = useState(0);
  const [practiceSource, setPracticeSource] = useState<"all" | "official" | "mock">(
    "all"
  );
  const [practiceIdx, setPracticeIdx] = useState(0);

  useEffect(() => {
    setViewMode(initialStage === "practice" ? "practice" : "film");
  }, [initialStage]);

  useEffect(() => {
    setSceneIdx(0);
    setPracticeIdx(0);
    setPracticeSource("all");
  }, [topic.slug]);

  const scenes = useMemo(() => buildScenesForTopic(topic.slug), [topic.slug]);

  const currentIdx = allTopics.findIndex((t) => t.slug === topic.slug);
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

  function handleJumpToRef(officialRef: string) {
    const targetUpper = officialRef.trim().toUpperCase();
    const foundIdx = questions.findIndex(
      (q) => (q.official_ref ?? "").toUpperCase() === targetUpper
    );
    setPracticeSource("all");
    setPracticeIdx(foundIdx >= 0 ? foundIdx : 0);
    setViewMode("practice");
  }

  const isPrimmPilot = topic.slug === "control-flow";

  if (viewMode === "film") {
    if (isPrimmPilot) {
      return (
        <ControlFlowPrimmStudio
          questionCount={questions.length}
          onOpenPractice={() => setViewMode("practice")}
          onJumpToRef={handleJumpToRef}
          nextTopicHref={nextTopic ? `/topics/${nextTopic.slug}` : null}
          nextTopicTitle={nextTopic ? nextTopic.title : null}
        />
      );
    }
    return (
      <ConceptFilmPlayer
        topicTitle={topic.title}
        scenes={scenes}
        sceneIdx={sceneIdx}
        onChangeScene={setSceneIdx}
        questionCount={questions.length}
        onOpenPractice={() => setViewMode("practice")}
        nextTopicHref={nextTopic ? `/topics/${nextTopic.slug}` : null}
        nextTopicTitle={nextTopic ? nextTopic.title : null}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1520px] px-3 sm:px-5 py-3.5 space-y-4">
      {/* Compact Practice Top Bar */}
      <header className="rail-frame overflow-hidden">
        <div className="h-1 w-full" style={{ backgroundColor: theme.hex }} />
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setViewMode("film")}
              className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
              <Film className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2} />
              <span>{isPrimmPilot ? "回到 PRIMM 互動課" : "回到互動教學影片"}</span>
            </button>
            <span
              data-on-light-accent={
                theme.buttonText === "#0B1230" ? "true" : undefined
              }
              data-on-accent={theme.buttonText === "#FFFFFF" ? "true" : undefined}
              className="rounded px-2 py-0.5 font-display text-xs font-extrabold shrink-0 hidden sm:inline-block"
              style={{ backgroundColor: theme.hex, color: theme.buttonText }}
            >
              {theme.code}
            </span>
            <h1 className="truncate text-base sm:text-xl font-black text-white">
              {topic.title}
            </h1>
          </div>

          <Link
            href={`/practice?topic=${topic.slug}`}
            className="rail-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold shrink-0"
          >
            <Terminal className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>完整刷題台</span>
          </Link>
        </div>
      </header>

      {/* Guided Question Practice */}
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

      {/* Bottom Flow Bar */}
      <footer className="rail-well flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setViewMode("film")}
          className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-bold"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>{isPrimmPilot ? "回到 PRIMM 互動課" : "回到互動教學影片"}</span>
        </button>

        {nextTopic ? (
          <Link
            href={`/topics/${nextTopic.slug}`}
            className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
          >
            <span>下個主題：{nextTopic.title}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </Link>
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
    </div>
  );
}
