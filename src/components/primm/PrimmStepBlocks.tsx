"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  XCircle,
} from "lucide-react";
import { PrimmCodePane } from "./PrimmCodePane";
import type {
  PrimmLang,
  PrimmModuleMeta,
  PrimmPredictOption,
  PrimmSpotBugSpec,
} from "./primm-types";

interface PrimmPredictViewProps {
  title: string;
  prompt: string;
  codeTitle: string;
  lang: PrimmLang;
  pythonLines: string[];
  cppLines: string[];
  options: PrimmPredictOption[];
  highlightLinesPython?: number[];
  highlightLinesCpp?: number[];
  onAnswered?: (correct: boolean) => void;
}

export function PrimmPredictView({
  title,
  prompt,
  codeTitle,
  lang,
  pythonLines,
  cppLines,
  options,
  highlightLinesPython,
  highlightLinesCpp,
  onAnswered,
}: PrimmPredictViewProps) {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const picked = options.find((o) => o.id === pickedId) ?? null;

  return (
    <div className="space-y-4 min-w-0">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-black text-white">{title}</h2>
        <p className="text-xs sm:text-sm text-[#B8C5E0]">{prompt}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
        <PrimmCodePane
          title={codeTitle}
          lang={lang}
          lines={lang === "python" ? pythonLines : cppLines}
          highlightLines={lang === "python" ? highlightLinesPython : highlightLinesCpp}
        />

        <div className="space-y-2.5 min-w-0">
          <div className="font-code text-xs font-bold text-[#7E91B8]">
            先別按執行，直接猜這段程式的結果：
          </div>
          <div className="space-y-2">
            {options.map((opt) => {
              const selected = pickedId === opt.id;
              const revealed = pickedId !== null;
              let cls =
                "w-full text-left rounded border p-3 ui-transition flex items-start justify-between gap-2.5";
              if (!revealed) {
                cls += " border-white/20 bg-white/[0.04] hover:border-[#14B8C4] hover:bg-[#14B8C4]/10";
              } else if (opt.isCorrect) {
                cls += " border-[#22B14C]/70 bg-[#22B14C]/16";
              } else if (selected && !opt.isCorrect) {
                cls += " border-[#E21D2D]/70 bg-[#E21D2D]/16";
              } else {
                cls += " border-white/10 bg-white/[0.02] opacity-60";
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPickedId(opt.id);
                    onAnswered?.(opt.isCorrect);
                  }}
                  className={cls}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-code text-xs sm:text-sm font-bold text-white">
                      {opt.label}
                    </div>
                    {opt.detail && (
                      <div className="text-[11px] text-[#B8C5E0]">{opt.detail}</div>
                    )}
                  </div>
                  {revealed && opt.isCorrect && (
                    <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0 mt-0.5" />
                  )}
                  {revealed && selected && !opt.isCorrect && (
                    <XCircle className="h-4 w-4 text-[#FF7A85] shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {picked && (
            <div
              className={`rail-well p-3 text-xs sm:text-sm leading-relaxed font-medium ${
                picked.isCorrect
                  ? "border-[#22B14C]/55 bg-[#22B14C]/12 text-[#4ADE80]"
                  : "border-[#FFC20E]/55 bg-[#FFC20E]/12 text-[#FFD452]"
              }`}
            >
              {picked.feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface PrimmSpotBugViewProps {
  spec: PrimmSpotBugSpec;
  lang: PrimmLang;
  onSolved?: () => void;
}

export function PrimmSpotBugView({ spec, lang, onSolved }: PrimmSpotBugViewProps) {
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const lines = lang === "python" ? spec.pythonLines : spec.cppLines;
  const bugLines = lang === "python" ? spec.bugLinesPython : spec.bugLinesCpp;
  const isHit = pickedLine !== null && bugLines.includes(pickedLine);
  const decoyHint =
    pickedLine !== null && !isHit ? spec.decoyHints?.[pickedLine] : undefined;

  return (
    <div className="space-y-4 min-w-0">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-black text-white">點出出錯的那一行</h2>
        <p className="text-xs sm:text-sm text-[#B8C5E0]">{spec.prompt}</p>
        <div className="font-code text-xs text-[#FFD452]">
          觸發反例：{spec.counterexample}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
        <PrimmCodePane
          title="點選左邊行號找出 Bug"
          lang={lang}
          lines={lines}
          interactive
          pickedLine={pickedLine}
          bugLines={isHit ? bugLines : undefined}
          onPickLine={(lineNo) => {
            setPickedLine(lineNo);
            if (bugLines.includes(lineNo)) onSolved?.();
          }}
        />

        <div className="space-y-3 min-w-0">
          {pickedLine === null ? (
            <div className="rail-well p-4 text-xs sm:text-sm text-[#B8C5E0]">
              直接點擊左側程式碼裡「會讓反例爆炸或算錯」的那一行。
            </div>
          ) : isHit ? (
            <div className="rail-well border-[#22B14C]/55 bg-[#22B14C]/10 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-black text-[#4ADE80]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>抓到了！問題就在第 {bugLines.join("、")} 行</span>
              </div>
              <p className="text-xs sm:text-sm text-white leading-relaxed">
                {spec.bugReason}
              </p>
              <div className="space-y-1.5">
                <div className="font-code text-[11px] font-bold text-[#5EEAD4]">
                  修正寫法：{spec.fixNote}
                </div>
                <pre className="overflow-x-auto rounded border border-white/15 bg-white/[0.04] p-3 font-code text-xs text-[#4ADE80] whitespace-pre">
                  {lang === "python" ? spec.fixedSnippetPython : spec.fixedSnippetCpp}
                </pre>
              </div>
            </div>
          ) : (
            <div className="rail-well border-[#FFC20E]/55 bg-[#FFC20E]/10 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-black text-[#FFD452]">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>第 {pickedLine} 行沒問題，再往下找找</span>
              </div>
              <p className="text-xs sm:text-sm text-white leading-relaxed">
                {decoyHint ??
                  `把反例 ${spec.counterexample} 實際代入第 ${pickedLine} 行看看，真正的錯誤不在這一行。`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface PrimmExamBridgeViewProps {
  meta: PrimmModuleMeta;
  onJumpToRef: (officialRef: string) => void;
}

export function PrimmExamBridgeView({ meta, onJumpToRef }: PrimmExamBridgeViewProps) {
  return (
    <div className="space-y-4 min-w-0">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-black text-white">
          接回 APCS 真題與線上實作
        </h2>
        <p className="text-xs sm:text-sm text-[#B8C5E0]">
          剛練完「{meta.title}」，直接點底下題號帶全班刷真題或進 OJ 寫出來。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
        <div className="rail-well p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#7AA4FF]">
            <FileText className="h-4 w-4" />
            <span>對應觀念題（點了直接開題講解）</span>
          </div>
          <div className="space-y-2">
            {meta.examRefs.map((ref) => (
              <button
                key={ref.officialRef}
                type="button"
                onClick={() => onJumpToRef(ref.officialRef)}
                className="w-full rounded border border-white/20 bg-white/[0.04] px-3 py-2.5 text-left flex items-center justify-between gap-2 hover:border-[#14B8C4] hover:bg-[#14B8C4]/10 ui-transition"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 font-code text-xs">
                    <span className="font-bold text-white">{ref.officialRef}</span>
                    <span className="rounded border border-white/15 px-1.5 py-0 text-[10px] text-[#7E91B8]">
                      {ref.tag}
                    </span>
                  </div>
                  <div className="text-xs text-[#B8C5E0] truncate">{ref.label}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#14B8C4] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="rail-well p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#4ADE80]">
            <Code2 className="h-4 w-4" />
            <span>對應 APCS 實作題（OJ 線上批改）</span>
          </div>
          <div className="space-y-2">
            {meta.ojRefs.map((oj) => (
              <Link
                key={oj.code}
                href={`/oj/${oj.slug}`}
                className="w-full rounded border border-white/20 bg-white/[0.04] px-3 py-2.5 flex items-center justify-between gap-2 hover:border-[#22B14C] hover:bg-[#22B14C]/10 ui-transition"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 font-code text-xs">
                    <span className="font-bold text-white">{oj.code}</span>
                    <span className="font-bold text-[#4ADE80]">{oj.title}</span>
                    <span className="text-[10px] text-[#7E91B8]">{oj.ym}</span>
                  </div>
                  <div className="text-xs text-[#B8C5E0]">{oj.why}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#4ADE80] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
