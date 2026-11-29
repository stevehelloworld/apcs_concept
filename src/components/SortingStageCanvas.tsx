"use client";

import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import {
  SORT_PRESETS,
  type SortAlgoMeta,
  type SortStep,
} from "@/lib/sorting-engine";

interface SortingStageCanvasProps {
  algo: SortAlgoMeta;
  steps: SortStep[];
  stepIdx: number;
  isPlaying: boolean;
  speedMs: number;
  presetKey: string;
  customInput: string;
  customError: string | null;
  onStepChange: (nextIdx: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onNextPass: () => void;
  onSpeedChange: (ms: number) => void;
  onSelectPreset: (key: string) => void;
  onRandomize: () => void;
  onCustomInputChange: (val: string) => void;
  onApplyCustom: () => void;
}

const SPEEDS = [
  { label: "慢", ms: 1000 },
  { label: "中", ms: 550 },
  { label: "快", ms: 250 },
];

export function SortingStageCanvas({
  algo,
  steps,
  stepIdx,
  isPlaying,
  speedMs,
  presetKey,
  customInput,
  customError,
  onStepChange,
  onTogglePlay,
  onReset,
  onNextPass,
  onSpeedChange,
  onSelectPreset,
  onRandomize,
  onCustomInputChange,
  onApplyCustom,
}: SortingStageCanvasProps) {
  const safeIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const current = steps[safeIdx] ?? steps[0];
  if (!current) return null;

  const items = current.items;
  const values = items.map((it) => it.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);

  const comparingSet = new Set(current.comparing);
  const swappingSet = new Set(current.swapping);
  const pivotSet = new Set(current.pivotOrKey);
  const sortedSet = new Set(current.sorted);

  function barHeightPx(val: number): number {
    if (maxVal === minVal) return 96;
    const ratio = (val - minVal) / span;
    return Math.round(28 + ratio * 140);
  }

  function barStyle(idx: number): {
    cls: string;
    onAccent?: boolean;
  } {
    if (swappingSet.has(idx)) {
      return {
        cls: "bg-[#E21D2D] border border-[#E21D2D] text-white",
        onAccent: true,
      };
    }
    if (comparingSet.has(idx)) {
      return {
        cls: "bg-[#FFC20E] border border-[#FFC20E] text-[#0B1230]",
      };
    }
    if (pivotSet.has(idx)) {
      return {
        cls: "bg-[#1E5BFF] border border-[#1E5BFF] text-white",
        onAccent: true,
      };
    }
    if (sortedSet.has(idx)) {
      return {
        cls: "bg-[#168A3B] border border-[#168A3B] text-white",
        onAccent: true,
      };
    }
    return {
      cls: "bg-[#1E2A5E] border border-white/25 text-white",
    };
  }

  function pointersAt(idx: number): string[] {
    const labels: string[] = [];
    for (const [k, pIdx] of Object.entries(current.pointers)) {
      if (pIdx === idx) labels.push(k);
    }
    return labels;
  }

  const activePreset = SORT_PRESETS.find((p) => p.key === presetKey);
  const nextPassIdx = steps.findIndex(
    (s, idx) => idx > safeIdx && s.pass > current.pass
  );

  return (
    <div className="rail-frame p-3.5 sm:p-5 space-y-4 min-w-0">
      {/* Preset & Custom Data Toolbar */}
      <div className="space-y-2.5 border-b border-white/15 pb-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {SORT_PRESETS.map((p) => {
            const active = presetKey === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => onSelectPreset(p.key)}
                className={`px-2.5 py-1 text-xs font-bold ui-transition ${
                  active ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onRandomize}
            className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2.2} />
            <span>隨機 6 數</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onApplyCustom();
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={customInput}
            onChange={(e) => onCustomInputChange(e.target.value)}
            aria-label="自訂排序數列"
            placeholder="自訂數列（2–8 個整數，逗號或空白分隔，如 29, 10, 14, 37, 13）"
            className="rail-input flex-1 min-w-[200px] px-3 py-1.5 font-code text-xs"
          />
          <button
            type="submit"
            className="rail-btn px-3 py-1.5 text-xs font-bold shrink-0"
          >
            套用數列
          </button>
        </form>

        {customError ? (
          <p className="text-xs font-bold text-[#FF7A85]">{customError}</p>
        ) : activePreset ? (
          <p className="text-xs text-[#B8C5E0]">{activePreset.hint}</p>
        ) : null}
      </div>

      {/* Visual Bar Stage */}
      <div className="rail-well p-3.5 sm:p-5 space-y-4 min-w-0">
        {/* Stage Header: Range Badge + Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded px-2 py-0.5 font-code text-xs font-bold"
              style={{
                backgroundColor: algo.accentHex,
                color: algo.badgeTextColor,
              }}
            >
              {algo.name}
            </span>
            {current.range && (
              <span className="rounded border border-white/25 bg-[#0B1230] px-2 py-0.5 font-code text-xs font-bold text-[#FFD452]">
                作用區間 [{current.range[0]}..{current.range[1]}]
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[#B8C5E0]">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1E2A5E] border border-white/40" />
              未排序
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#FFC20E]" />
              比較中
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#E21D2D]" />
              交換／寫入
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1E5BFF]" />
              基準／目標
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#168A3B]" />
              已歸位
            </span>
          </div>
        </div>

        {/* Bar Chart Viewport */}
        <div className="overflow-x-auto pb-1">
          <div
            className="grid gap-2 sm:gap-3 items-end pt-6 pb-2 min-w-[280px]"
            style={{
              gridTemplateColumns: `repeat(${items.length}, minmax(34px, 1fr))`,
            }}
          >
            {items.map((item, idx) => {
              const h = barHeightPx(item.value);
              const { cls, onAccent } = barStyle(idx);
              const ptrs = pointersAt(idx);
              const inActiveRange =
                !current.range ||
                (idx >= current.range[0] && idx <= current.range[1]);

              return (
                <div
                  key={`${item.uid}-${idx}`}
                  className={`flex flex-col items-center min-w-0 ui-transition ${
                    inActiveRange ? "opacity-100" : "opacity-45"
                  }`}
                >
                  {/* Value & Stability Tag */}
                  <div className="mb-1.5 flex items-baseline gap-0.5 font-code text-sm sm:text-base font-black text-white tabular-nums">
                    <span>{item.value}</span>
                    {item.dupTag && (
                      <sub className="rounded bg-[#FFC20E] px-1 text-[10px] font-black text-[#0B1230] leading-none py-0.5">
                        {item.dupTag}
                      </sub>
                    )}
                  </div>

                  {/* Proportional Bar */}
                  <div
                    {...(onAccent ? { "data-on-accent": "true" } : {})}
                    className={`w-full max-w-[68px] rounded-t-md flex items-end justify-center pb-1.5 font-code text-xs font-bold ui-transition ${cls}`}
                    style={{ height: `${h}px` }}
                  >
                    <span className="opacity-80 text-[11px] leading-none">
                      [{idx}]
                    </span>
                  </div>

                  {/* Pointer Pills Below Bar */}
                  <div className="mt-1.5 min-h-[22px] flex flex-wrap items-center justify-center gap-1">
                    {ptrs.map((pName) => (
                      <span
                        key={pName}
                        className="rounded bg-white px-1.5 py-0.5 font-code text-[11px] font-black text-[#0B1230] leading-none"
                      >
                        {pName}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Auxiliary Slot Strip (Insertion key / Merge merged[]) */}
        {current.auxLabel && (
          <div className="rounded border border-[#1E5BFF]/45 bg-[#1E5BFF]/15 px-3 py-2.5 flex flex-wrap items-center gap-2">
            <span className="font-code text-xs font-bold text-[#7AA4FF]">
              {current.auxLabel}：
            </span>
            {current.auxItems && current.auxItems.length > 0 ? (
              current.auxItems.map((ax, i) => (
                <span
                  key={`${ax.uid}-${i}`}
                  data-on-accent="true"
                  className="inline-flex items-baseline gap-0.5 rounded bg-[#1E5BFF] px-2.5 py-1 font-code text-xs font-black text-white"
                >
                  <span>{ax.value}</span>
                  {ax.dupTag && (
                    <sub className="text-[10px] text-[#FFD452]">{ax.dupTag}</sub>
                  )}
                </span>
              ))
            ) : (
              <span className="font-code text-xs text-[#B8C5E0]">[ 空 ]</span>
            )}
          </div>
        )}
      </div>

      {/* Live Narration & Telemetry Strip */}
      <div className="rail-plate p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 font-code text-xs font-bold">
            <span className="rounded bg-white px-2 py-0.5 text-[#0B1230] tabular-nums">
              步驟 {safeIdx + 1} / {steps.length}
            </span>
            <span className="rounded border border-white/20 bg-[#070C22] px-2 py-0.5 text-[#FFD452] tabular-nums">
              第 {current.pass} 輪
            </span>
          </div>

          <div className="flex items-center gap-3 font-code text-xs font-bold tabular-nums">
            <span className="text-[#FFD452]">
              比較：{current.comparisons} 次
            </span>
            <span className="text-[#FF7A85]">
              寫入／交換：{current.writes} 次
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
          {current.note}
        </p>
      </div>

      {/* Playback Control Bar & Scrubber */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onReset}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>重置</span>
            </button>

            <button
              type="button"
              disabled={safeIdx <= 0}
              onClick={() => onStepChange(Math.max(0, safeIdx - 1))}
              className="rail-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>上一步</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className="rail-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>暫停</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>播放</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={safeIdx >= steps.length - 1}
              onClick={() =>
                onStepChange(Math.min(steps.length - 1, safeIdx + 1))
              }
              className="rail-btn-cobalt inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
            >
              <span>下一步</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              disabled={nextPassIdx === -1}
              onClick={onNextPass}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35"
              title="跳到下一輪剛開始"
            >
              <FastForward className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2.2} />
              <span>跳至下輪</span>
            </button>
          </div>

          <div className="flex items-center gap-1 font-code text-xs font-bold">
            <span className="text-[#7E91B8] mr-1">速度</span>
            {SPEEDS.map((sp) => (
              <button
                key={sp.ms}
                type="button"
                onClick={() => onSpeedChange(sp.ms)}
                className={`px-2 py-1 ui-transition ${
                  speedMs === sp.ms ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, steps.length - 1)}
          value={safeIdx}
          aria-label="動畫進度滑桿"
          onChange={(e) => onStepChange(Number(e.target.value))}
          className="w-full accent-[#1E5BFF] cursor-pointer"
        />
      </div>
    </div>
  );
}
