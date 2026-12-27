"use client";

import type { PrimmLang, PrimmTone } from "./primm-types";

interface PrimmCodePaneProps {
  title: string;
  lang: PrimmLang;
  lines: string[];
  activeLine?: number | null;
  annotations?: Record<number, { text: string; tone?: PrimmTone }>;
  highlightLines?: number[];
  interactive?: boolean;
  pickedLine?: number | null;
  bugLines?: number[];
  onPickLine?: (lineNo: number) => void;
}

function toneBadgeClass(tone: PrimmTone | undefined): string {
  switch (tone) {
    case "ok":
      return "border-[#22B14C]/55 bg-[#22B14C]/18 text-[#4ADE80]";
    case "bad":
      return "border-[#E21D2D]/55 bg-[#E21D2D]/18 text-[#FF7A85]";
    case "warn":
      return "border-[#FFC20E]/55 bg-[#FFC20E]/18 text-[#FFD452]";
    default:
      return "border-[#14B8C4]/45 bg-[#14B8C4]/15 text-[#5EEAD4]";
  }
}

export function PrimmCodePane({
  title,
  lang,
  lines,
  activeLine = null,
  annotations,
  highlightLines,
  interactive = false,
  pickedLine = null,
  bugLines,
  onPickLine,
}: PrimmCodePaneProps) {
  const hiSet = new Set(highlightLines ?? []);
  const bugSet = new Set(bugLines ?? []);

  return (
    <div className="rail-well overflow-hidden flex flex-col min-w-0">
      <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-white/[0.04] px-3 py-2">
        <span className="font-code text-xs font-bold text-white truncate">
          {title}
        </span>
        <span className="rounded border border-white/20 px-1.5 py-0.5 font-code text-[10px] font-bold text-[#7AA4FF] shrink-0">
          {lang === "python" ? "Python 3" : "C++ 17"}
        </span>
      </div>

      <div className="overflow-x-auto py-1.5">
        <table className="w-full border-collapse font-code text-xs sm:text-[13px] leading-relaxed">
          <tbody>
            {lines.map((rawLine, idx) => {
              const lineNo = idx + 1;
              const isActive = activeLine === lineNo;
              const isPicked = pickedLine === lineNo;
              const isBug = bugSet.has(lineNo) && pickedLine !== null && bugSet.has(pickedLine);
              const isHi = hiSet.has(lineNo);
              const ann = annotations?.[lineNo];

              let rowClass = "transition-colors";
              if (isBug) {
                rowClass += " bg-[#E21D2D]/20";
              } else if (isActive) {
                rowClass += " bg-[#1E5BFF]/22";
              } else if (isPicked) {
                rowClass += " bg-[#FFC20E]/16";
              } else if (isHi) {
                rowClass += " bg-[#14B8C4]/10";
              }
              if (interactive) {
                rowClass += " cursor-pointer hover:bg-white/[0.07]";
              }

              return (
                <tr
                  key={lineNo}
                  className={rowClass}
                  onClick={interactive && onPickLine ? () => onPickLine(lineNo) : undefined}
                  role={interactive ? "button" : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  onKeyDown={
                    interactive && onPickLine
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onPickLine(lineNo);
                          }
                        }
                      : undefined
                  }
                >
                  <td className="w-6 pl-2 pr-1 py-0.5 text-center align-top select-none">
                    {isActive ? (
                      <span className="text-[#14B8C4] font-bold" aria-label="目前執行行">
                        ▶
                      </span>
                    ) : isBug ? (
                      <span className="text-[#FF7A85] font-bold">✕</span>
                    ) : isPicked ? (
                      <span className="text-[#FFD452] font-bold">?</span>
                    ) : (
                      <span className="text-transparent">·</span>
                    )}
                  </td>
                  <td className="w-8 pr-2 py-0.5 text-right align-top select-none border-r border-white/10 text-[#7E91B8] tabular-nums">
                    {lineNo}
                  </td>
                  <td className="px-3 py-0.5 align-top whitespace-pre text-white">
                    {rawLine || " "}
                  </td>
                  {ann ? (
                    <td className="pr-2.5 py-0.5 align-top text-right whitespace-nowrap">
                      <span
                        className={`inline-block rounded border px-1.5 py-0 font-code text-[10px] font-bold ${toneBadgeClass(
                          ann.tone
                        )}`}
                      >
                        {ann.text}
                      </span>
                    </td>
                  ) : (
                    <td className="w-1" />
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
