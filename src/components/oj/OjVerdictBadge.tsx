"use client";

import type { OjVerdict } from "@/lib/types";
import { OJ_VERDICT_LABELS } from "@/lib/types";

const VERDICT_STYLES: Record<OjVerdict, string> = {
  AC: "bg-[#22B14C]/18 border-[#22B14C]/60 text-[#4ADE80]",
  PA: "bg-[#FFC20E]/18 border-[#FFC20E]/60 text-[#FFD452]",
  WA: "bg-[#E21D2D]/18 border-[#E21D2D]/60 text-[#FF7A85]",
  TLE: "bg-[#FFC20E]/18 border-[#F59E0B]/65 text-[#FFD452]",
  MLE: "bg-[#E21D2D]/18 border-[#E21D2D]/60 text-[#FF7A85]",
  RE: "bg-[#E21D2D]/18 border-[#E21D2D]/60 text-[#FF7A85]",
  CE: "bg-[#1E5BFF]/20 border-[#1E5BFF]/65 text-[#7AA4FF]",
  SE: "bg-white/10 border-white/30 text-[#B8C5E0]",
};

export function OjVerdictBadge({
  verdict,
  full = false,
  className = "",
}: {
  verdict: OjVerdict;
  full?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-code text-[11px] font-extrabold whitespace-nowrap ${VERDICT_STYLES[verdict]} ${className}`}
    >
      {full ? OJ_VERDICT_LABELS[verdict] : verdict}
    </span>
  );
}
