"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Terminal } from "lucide-react";
import type { FilmSceneDef } from "./film-types";

interface ConceptFilmPlayerProps {
  topicTitle: string;
  scenes: FilmSceneDef[];
  sceneIdx: number;
  onChangeScene: (nextIdx: number) => void;
  questionCount: number;
  onOpenPractice: () => void;
  nextTopicHref?: string | null;
  nextTopicTitle?: string | null;
}

export function ConceptFilmPlayer({
  topicTitle,
  scenes,
  sceneIdx,
  onChangeScene,
  questionCount,
  onOpenPractice,
  nextTopicHref = null,
  nextTopicTitle = null,
}: ConceptFilmPlayerProps) {
  const touchStartX = useRef<number | null>(null);
  const safeIdx = Math.max(0, Math.min(sceneIdx, scenes.length - 1));
  const current = scenes[safeIdx];
  const isFirst = safeIdx === 0;
  const isLast = safeIdx === scenes.length - 1;

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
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
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (safeIdx < scenes.length - 1) onChangeScene(safeIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (safeIdx > 0) onChangeScene(safeIdx - 1);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [safeIdx, scenes.length, onChangeScene]);

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 55) return;
    // Ignore swipe gestures that start on a range slider
    const target = e.target as HTMLElement | null;
    if (target?.tagName === "INPUT") return;
    if (dx < 0 && safeIdx < scenes.length - 1) {
      onChangeScene(safeIdx + 1);
    } else if (dx > 0 && safeIdx > 0) {
      onChangeScene(safeIdx - 1);
    }
  }

  if (!current) return null;

  return (
    <div
      className="film-paper min-h-[calc(100vh-52px)] w-full flex flex-col justify-between overflow-x-hidden pb-[68px] md:pb-0"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top slim chapter bar */}
      <div className="border-b border-[#1C1917]/15 px-3 sm:px-6 py-2.5">
        <div className="mx-auto max-w-[1280px] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/topics"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#57534E] hover:text-[#1C1917] shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">全部主題</span>
              </Link>
              <span className="h-3.5 w-px bg-[#1C1917]/20 hidden sm:inline-block" />
              <span className="font-film-serif text-sm sm:text-base font-bold text-[#1C1917] truncate">
                {topicTitle}
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-code text-xs font-bold text-[#57534E] tabular-nums">
                {safeIdx + 1} / {scenes.length}
              </span>
              <button
                type="button"
                onClick={onOpenPractice}
                className="inline-flex items-center gap-1.5 rounded border border-[#1C1917]/25 bg-[#F2ECE1] px-2.5 py-1 text-xs font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] ui-transition"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>帶做考題 ({questionCount})</span>
              </button>
            </div>
          </div>

          {/* YouTube-style segmented chapter bar */}
          <div
            className="flex items-center gap-1"
            role="tablist"
            aria-label="教學影片分鏡進度"
          >
            {scenes.map((sc, idx) => {
              const active = idx === safeIdx;
              const done = idx < safeIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`第 ${idx + 1} 幕：${sc.label}`}
                  title={`第 ${idx + 1} 幕：${sc.label}`}
                  onClick={() => onChangeScene(idx)}
                  className="group relative flex-1 py-1.5 focus:outline-none"
                >
                  <span
                    className={`block h-1.5 rounded-full ui-transition ${
                      active
                        ? "bg-[#B43B2B] h-2"
                        : done
                          ? "bg-[#1E5F4B]/65 group-hover:bg-[#1E5F4B]"
                          : "bg-[#1C1917]/15 group-hover:bg-[#1C1917]/35"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Center visual stage (>= 70% visual focus) */}
      <div className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-4 sm:py-6">
        <div
          key={current.id}
          className="film-enter w-full max-w-[1040px] flex flex-col items-center justify-center gap-4"
        >
          {current.render()}
        </div>
      </div>

      {/* Bottom subtitle + prev/next controls */}
      <div className="border-t border-[#1C1917]/15 bg-[#F2ECE1]/70 px-3 sm:px-6 py-3 sm:py-4">
        <div className="mx-auto max-w-[1180px] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onChangeScene(Math.max(0, safeIdx - 1))}
            className="order-2 sm:order-1 inline-flex items-center gap-1 rounded border border-[#1C1917]/25 bg-[#FAF7F2] px-3.5 py-2 text-xs font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] disabled:opacity-30 disabled:pointer-events-none ui-transition shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>上一幕</span>
          </button>

          <p className="order-1 sm:order-2 w-full sm:w-auto font-film-serif text-base sm:text-xl font-bold text-[#1C1917] text-center leading-snug max-w-[680px]">
            {current.subtitle}
          </p>

          <div className="order-3 flex items-center gap-2 shrink-0">
            {!isLast ? (
              <button
                type="button"
                onClick={() => onChangeScene(Math.min(scenes.length - 1, safeIdx + 1))}
                className="inline-flex items-center gap-1 rounded bg-[#1C1917] px-4 py-2 text-xs font-bold text-[#FAF7F2] hover:bg-[#B43B2B] ui-transition"
              >
                <span>下一幕</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenPractice}
                  className="inline-flex items-center gap-1 rounded bg-[#1E5F4B] px-3.5 py-2 text-xs font-bold text-[#FAF7F2] hover:opacity-90 ui-transition"
                >
                  <span>帶做考題</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {nextTopicHref && (
                  <Link
                    href={nextTopicHref}
                    className="inline-flex items-center gap-1 rounded border border-[#1C1917]/30 bg-[#FAF7F2] px-3 py-2 text-xs font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] ui-transition"
                    title={nextTopicTitle ?? "下一個主題"}
                  >
                    <span>下個主題</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
