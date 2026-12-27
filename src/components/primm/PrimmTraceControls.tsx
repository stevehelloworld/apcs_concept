"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import type { PrimmTraceFrame } from "./primm-types";

interface PrimmTraceControlsProps {
  frames: PrimmTraceFrame[];
  step: number;
  playing: boolean;
  onChangeStep: (next: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
}

export function PrimmTraceControls({
  frames,
  step,
  playing,
  onChangeStep,
  onTogglePlay,
  onReset,
}: PrimmTraceControlsProps) {
  const maxIdx = Math.max(0, frames.length - 1);
  const safeStep = Math.max(0, Math.min(step, maxIdx));
  const cur = frames[safeStep];
  const varEntries = cur ? Object.entries(cur.vars) : [];
  const changedSet = new Set(cur?.changed ?? []);

  return (
    <div className="space-y-3 min-w-0">
      {/* Playback toolbar */}
      <div className="rail-well p-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className="rail-btn-cobalt inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold shrink-0"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{playing ? "暫停" : safeStep >= maxIdx ? "重播" : "播放"}</span>
        </button>

        <button
          type="button"
          disabled={safeStep <= 0}
          onClick={() => onChangeStep(Math.max(0, safeStep - 1))}
          aria-label="上一步追蹤"
          className="rail-btn p-1 disabled:opacity-35 shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <input
          type="range"
          min={0}
          max={maxIdx}
          value={safeStep}
          onChange={(e) => onChangeStep(Number(e.target.value))}
          aria-label="追蹤步驟滑桿"
          className="flex-1 min-w-[90px] accent-[#14B8C4] cursor-pointer"
        />

        <button
          type="button"
          disabled={safeStep >= maxIdx}
          onClick={() => onChangeStep(Math.min(maxIdx, safeStep + 1))}
          aria-label="下一步追蹤"
          className="rail-btn p-1 disabled:opacity-35 shrink-0"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="重設追蹤"
          className="rail-btn p-1 shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <span className="font-code text-xs font-bold text-[#7E91B8] tabular-nums shrink-0">
          {safeStep + 1} / {frames.length}
        </span>
      </div>

      {/* Live note + memory slots */}
      {cur && (
        <div
          className={`rail-well p-3 space-y-2.5 ${
            cur.crashed ? "border-[#E21D2D]/60 bg-[#E21D2D]/10" : ""
          }`}
        >
          <p
            className={`text-xs sm:text-sm font-bold leading-relaxed ${
              cur.crashed
                ? "text-[#FF7A85]"
                : cur.tone === "ok"
                  ? "text-[#4ADE80]"
                  : cur.tone === "warn"
                    ? "text-[#FFD452]"
                    : "text-white"
            }`}
          >
            {cur.note}
          </p>

          {varEntries.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {varEntries.map(([name, value]) => {
                const isChanged = changedSet.has(name);
                return (
                  <div
                    key={name}
                    className={`rounded border px-2 py-1 font-code text-xs tabular-nums flex items-center gap-1.5 ${
                      isChanged
                        ? "border-[#14B8C4]/70 bg-[#14B8C4]/15 text-white font-bold"
                        : "border-white/15 bg-white/[0.03] text-[#B8C5E0]"
                    }`}
                  >
                    <span className="text-[#7E91B8]">{name}</span>
                    <span>=</span>
                    <span className={isChanged ? "text-[#5EEAD4]" : "text-white"}>
                      {String(value)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {cur.output !== undefined && cur.output !== "" && (
            <div className="rounded border border-white/15 bg-white/[0.04] px-2.5 py-1.5 font-code text-xs text-[#4ADE80]">
              <span className="text-[#7E91B8] mr-2">stdout:</span>
              <span>{cur.output}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
