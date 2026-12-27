"use client";

import { useEffect } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

export function FilmScrubber({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="w-full max-w-[680px] flex items-center gap-3 px-1">
      <span className="font-code text-xs sm:text-sm font-bold text-[#57534E] shrink-0 whitespace-nowrap">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="film-slider flex-1 min-w-0"
      />
      <span className="font-code text-sm sm:text-base font-extrabold text-[#1C1917] tabular-nums min-w-[54px] text-right shrink-0">
        {displayValue ?? value}
      </span>
    </div>
  );
}

export function FilmPlayBar({
  playing,
  onTogglePlay,
  onReset,
  step,
  maxStep,
  onChangeStep,
  label = "步驟",
}: {
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  step: number;
  maxStep: number;
  onChangeStep: (next: number) => void;
  label?: string;
}) {
  return (
    <div className="w-full max-w-[680px] flex items-center gap-2.5 px-1">
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={playing ? "暫停播放" : "播放動畫"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/30 bg-[#1C1917] text-[#FAF7F2] hover:bg-[#B43B2B] ui-transition shrink-0"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label="從頭開始"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/25 bg-[#F2ECE1] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] ui-transition shrink-0"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
      <FilmScrubber
        label={label}
        value={step}
        min={0}
        max={maxStep}
        displayValue={`${step} / ${maxStep}`}
        onChange={onChangeStep}
      />
    </div>
  );
}

export function useAutoStep(
  playing: boolean,
  step: number,
  maxStep: number,
  intervalMs: number,
  setStep: (n: number) => void,
  setPlaying: (b: boolean) => void
) {
  useEffect(() => {
    if (!playing) return;
    if (step >= maxStep) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStep(step + 1);
    }, intervalMs);
    return () => window.clearTimeout(id);
  }, [playing, step, maxStep, intervalMs, setStep, setPlaying]);
}

export function FilmChoiceRow({
  options,
  picked,
  onPick,
}: {
  options: Array<{ id: string; label: string; isCorrect: boolean }>;
  picked: string | null;
  onPick: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
      {options.map((opt) => {
        const selected = picked === opt.id;
        let cls =
          "border-[#1C1917]/30 bg-[#FAF7F2] text-[#1C1917] hover:border-[#1C1917] hover:bg-[#F2ECE1]";
        if (picked !== null) {
          if (opt.isCorrect) {
            cls = "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]";
          } else if (selected) {
            cls = "border-[#B43B2B] bg-[#B43B2B] text-[#FAF7F2]";
          } else {
            cls = "border-[#1C1917]/15 bg-[#F2ECE1]/60 text-[#57534E]";
          }
        }
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onPick(opt.id)}
            className={`min-w-[100px] rounded border-2 px-4 py-2 font-code text-sm sm:text-base font-extrabold ui-transition ${cls}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function FilmTakeawayCard({
  line,
  sub,
}: {
  line: string;
  sub: string;
}) {
  return (
    <div className="w-full max-w-[780px] py-12 sm:py-16 px-4 text-center space-y-6">
      <div className="mx-auto h-1 w-16 bg-[#B43B2B]" />
      <h2 className="font-film-serif text-3xl sm:text-5xl font-black text-[#1C1917] leading-tight tracking-tight">
        {line}
      </h2>
      <p className="font-code text-xs sm:text-sm font-bold text-[#57534E] tracking-wide">
        {sub}
      </p>
      <div className="mx-auto h-px w-32 bg-[#1C1917]/20" />
    </div>
  );
}
