"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, FileText } from "lucide-react";
import type { PublicQuestionRecord } from "@/lib/types";
import { PythonCodeView } from "../PythonCodeView";

interface VisualizerProblemHeaderProps {
  questions?: PublicQuestionRecord[];
  officialRef: string;
  showCodeByDefault?: boolean;
  fallbackTitle?: string;
  fallbackPrompt?: string;
}

export function VisualizerProblemHeader({
  questions = [],
  officialRef,
  showCodeByDefault = true,
  fallbackTitle,
  fallbackPrompt,
}: VisualizerProblemHeaderProps) {
  const [showCode, setShowCode] = useState(showCodeByDefault);

  const normalized = officialRef.trim().toUpperCase();
  const question =
    questions.find((q) => (q.official_ref ?? "").toUpperCase() === normalized) ??
    questions.find((q) => (q.official_ref ?? "").toUpperCase().includes(normalized));

  if (!question && !fallbackPrompt) {
    return null;
  }

  const title = question?.title ?? fallbackTitle ?? officialRef;
  const prompt = question?.prompt ?? fallbackPrompt ?? "";
  const isSim = (question?.official_ref ?? officialRef).startsWith("SIM-");

  return (
    <div className="rail-well p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-code text-xs font-bold shrink-0 ${
              isSim
                ? "border border-[#1E5BFF]/50 bg-[#1E5BFF]/22 text-[#7AA4FF]"
                : "bg-white text-[#0B1230]"
            }`}
          >
            <FileText className="h-3 w-3" strokeWidth={2.2} />
            <span>{question?.official_ref ?? officialRef}</span>
          </span>
          <h4 className="text-sm sm:text-base font-black text-white">{title}</h4>
        </div>

        {question && (
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 font-code text-xs font-bold"
          >
            <span>{showCode ? "收合原題程式與選項" : "展開原題程式與選項"}</span>
            {showCode ? (
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>
        )}
      </div>

      <p className="whitespace-pre-line text-sm sm:text-base font-bold leading-relaxed text-white">
        {prompt}
      </p>

      {question && showCode && (
        <div className="cockpit-2col-question pt-1">
          <div className="grid gap-1.5 sm:grid-cols-2 min-[820px]:grid-cols-1">
            {question.options.map((opt) => (
              <div
                key={opt.key}
                className="flex items-start gap-2 rounded border border-white/15 bg-[#0B1230]/75 px-3 py-2 text-xs sm:text-sm"
              >
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-white/30 font-code text-xs font-bold text-white">
                  {opt.key}
                </span>
                <span className="font-code text-xs sm:text-sm text-[#B8C5E0] break-all leading-snug pt-0.5">
                  {opt.text}
                </span>
              </div>
            ))}
          </div>

          <div className="min-w-0">
            <PythonCodeView
              code={question.code}
              caption={`${question.official_ref ?? officialRef} · 原題程式`}
              compact
            />
          </div>
        </div>
      )}
    </div>
  );
}
