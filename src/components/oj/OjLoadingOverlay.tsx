"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export interface OjLoadingStage {
  afterSec: number;
  text: string;
}

interface OjLoadingOverlayProps {
  open: boolean;
  title: string;
  stages: OjLoadingStage[];
  badge?: string;
  scoped?: boolean;
}

export function OjLoadingOverlay({
  open,
  title,
  stages,
  badge,
  scoped = false,
}: OjLoadingOverlayProps) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!open) {
      setElapsedMs(0);
      return;
    }
    const started = Date.now();
    setElapsedMs(0);
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - started);
    }, 100);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  const elapsedSec = elapsedMs / 1000;
  const elapsedLabel = elapsedSec.toFixed(1);

  let activeText = stages[0]?.text ?? "處理中，請稍候…";
  for (const stage of stages) {
    if (elapsedSec >= stage.afterSec) {
      activeText = stage.text;
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`${
        scoped ? "absolute inset-0 z-30 rounded-[6px]" : "fixed inset-0 z-[60]"
      } flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm`}
    >
      <div className="rail-frame w-full max-w-sm p-5 text-center space-y-4">
        <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-[#14B8C4]/30 animate-ping"
          />
          <span
            aria-hidden="true"
            className="absolute inset-1 rounded-full border-2 border-[#1E5BFF]/40"
          />
          <Loader2 className="h-7 w-7 animate-spin text-[#5EEAD4]" strokeWidth={2.4} />
        </div>

        <div className="space-y-1.5">
          {badge && (
            <span className="inline-block rounded border border-[#14B8C4]/45 bg-[#14B8C4]/15 px-2 py-0.5 font-code text-[10px] font-bold text-[#5EEAD4]">
              {badge}
            </span>
          )}
          <div className="text-sm font-extrabold text-white">{title}</div>
          <p className="text-xs leading-relaxed text-[#B8C5E0]">{activeText}</p>
        </div>

        <div className="space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="oj-loading-bar h-full rounded-full bg-[#14B8C4]" />
          </div>
          <div className="font-code text-[11px] font-bold text-[#7AA4FF] tabular-nums">
            已等待 {elapsedLabel} 秒 · 系統正常運作中
          </div>
        </div>
      </div>
    </div>
  );
}
