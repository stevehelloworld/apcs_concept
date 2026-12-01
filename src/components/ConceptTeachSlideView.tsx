"use client";

import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import type { ConceptLesson } from "@/lib/concept-lessons";
import type { TopicChannelTheme } from "@/lib/topic-theme";
import type { CoreConcept } from "@/lib/types";
import { PythonCodeView } from "./PythonCodeView";

interface ConceptTeachSlideViewProps {
  theme: TopicChannelTheme;
  lessons: ConceptLesson[];
  lessonIdx: number;
  onSelectLesson: (idx: number) => void;
  cmsConcepts: CoreConcept[];
  onJumpToRef?: (officialRef: string) => void;
}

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

export function ConceptTeachSlideView({
  theme,
  lessons,
  lessonIdx,
  onSelectLesson,
  cmsConcepts,
  onJumpToRef,
}: ConceptTeachSlideViewProps) {
  const [showCmsNotes, setShowCmsNotes] = useState(false);

  const activeLesson = lessons[lessonIdx] ?? lessons[0];
  if (!activeLesson) return null;

  const { teachSlide } = activeLesson;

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

  return (
    <div className="rail-frame p-4 sm:p-6 space-y-5 min-w-0">
      {/* Compact Shared Unit Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0 w-full sm:w-auto">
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
            aria-label="選擇觀念單元"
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

        <span className="rounded border border-white/20 bg-[#070C22] px-2.5 py-1 font-code text-xs font-bold text-[#B8C5E0]">
          {activeLesson.syllabusTag}
        </span>
      </div>

      {/* Whiteboard Core Idea + Plain-Language Explanation */}
      <div className="space-y-3.5 min-w-0">
        <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
          {activeLesson.title}
        </h2>

        <div className="rail-well p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-start gap-2.5">
            <Lightbulb
              className="h-5 w-5 shrink-0 mt-0.5 text-[#FFC20E]"
              strokeWidth={2.2}
            />
            <p className="text-base sm:text-lg font-black text-white leading-relaxed">
              {renderRichInline(teachSlide.bigIdea)}
            </p>
          </div>

          <ul className="space-y-2 pl-7 list-disc text-sm sm:text-base text-[#B8C5E0] leading-relaxed">
            {teachSlide.plainPoints.map((pt, i) => (
              <li key={i}>{renderRichInline(pt)}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Side-by-Side Visual Mental Model Diagrams */}
      <div className="space-y-2.5 min-w-0">
        <div className="font-code text-xs font-bold text-[#7E91B8]">
          {teachSlide.compareTitle}
        </div>
        <div className="grid gap-4 min-[820px]:grid-cols-2 min-w-0">
          {teachSlide.visuals.map((vis, idx) => {
            const cls = cardToneClasses(vis.tone);
            return (
              <div
                key={idx}
                className={`min-w-0 w-full rounded-md border p-4 space-y-3 ${cls.box}`}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <h3 className="text-sm sm:text-base font-black text-white min-w-0">
                    {vis.heading}
                  </h3>
                  <span
                    className={`rounded px-2 py-0.5 font-code text-xs font-bold shrink-0 ${cls.badge}`}
                  >
                    {vis.badge}
                  </span>
                </div>

                <div className="rail-well w-full min-w-0 max-w-full p-3 font-code text-xs sm:text-sm leading-relaxed text-white space-y-1 overflow-x-auto">
                  {vis.diagram.map((line, lineIdx) => (
                    <div key={lineIdx} className="whitespace-pre">
                      {line}
                    </div>
                  ))}
                </div>

                <p className="text-xs sm:text-sm font-medium text-[#B8C5E0] leading-relaxed">
                  {renderRichInline(vis.caption)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Rule + Next Bridge + Related Exam Link */}
      <div className="rail-plate p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="text-sm sm:text-base font-bold text-white">
            <span className="mr-2" style={{ color: theme.text }}>
              記憶口訣：
            </span>
            {activeLesson.rule}
          </div>
          <div className="font-code text-xs text-[#7E91B8]">
            {renderRichInline(teachSlide.exampleBridge)}
          </div>
        </div>

        {teachSlide.relatedRef && onJumpToRef && (
          <button
            type="button"
            onClick={() => onJumpToRef(teachSlide.relatedRef!)}
            className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-code text-xs font-bold shrink-0"
          >
            <span>對應題目 {teachSlide.relatedRef}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        )}
      </div>

      {/* Collapsed Teacher CMS Notes */}
      {cmsConcepts.length > 0 && (
        <div className="border-t border-white/15 pt-3">
          <button
            type="button"
            onClick={() => setShowCmsNotes((v) => !v)}
            className="inline-flex items-center gap-1.5 font-code text-xs font-bold text-[#B8C5E0] hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={2} />
            <span>講義備忘筆記 ({cmsConcepts.length})</span>
            {showCmsNotes ? (
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>

          {showCmsNotes && (
            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              {cmsConcepts.map((c, i) => (
                <div key={i} className="rail-well p-3 space-y-2">
                  <div className="text-xs font-black text-white">{c.title}</div>
                  {c.code && <PythonCodeView code={c.code} compact />}
                  <div className="text-xs leading-relaxed text-[#B8C5E0]">
                    {c.note}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
