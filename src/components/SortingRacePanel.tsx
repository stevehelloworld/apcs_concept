"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Swords,
} from "lucide-react";
import {
  SORT_ALGO_MAP,
  SORT_ALGORITHMS,
  SORT_PRESETS,
  generateSortSteps,
  type SortAlgoId,
  type SortAlgoMeta,
  type SortItem,
  type SortStep,
} from "@/lib/sorting-engine";

interface SortingRacePanelProps {
  initialLeftAlgo: SortAlgoId;
  numbers: number[];
  presetKey: string;
  onSelectPreset: (key: string) => void;
  onRandomize: () => void;
}

const RACE_SPEEDS = [
  { label: "慢", ms: 850 },
  { label: "中", ms: 450 },
  { label: "快", ms: 180 },
];

const QUICK_MATCHUPS: Array<{
  label: string;
  preset: string;
  left: SortAlgoId;
  right: SortAlgoId;
}> = [
  {
    label: "幾乎有序：插入 vs 選擇",
    preset: "nearly",
    left: "insertion",
    right: "selection",
  },
  {
    label: "看穩定性：插入 vs 快速",
    preset: "duplicates",
    left: "insertion",
    right: "quick",
  },
  {
    label: "反序效能：氣泡 vs 合併",
    preset: "reversed",
    left: "bubble",
    right: "merge",
  },
];

function laneBarTone(idx: number, step: SortStep): { cls: string; onAccent?: boolean } {
  if (step.swapping.includes(idx)) {
    return { cls: "bg-[#E21D2D] border border-[#E21D2D] text-white", onAccent: true };
  }
  if (step.comparing.includes(idx)) {
    return { cls: "bg-[#FFC20E] border border-[#FFC20E] text-[#0B1230]" };
  }
  if (step.pivotOrKey.includes(idx)) {
    return { cls: "bg-[#1E5BFF] border border-[#1E5BFF] text-white", onAccent: true };
  }
  if (step.sorted.includes(idx)) {
    return { cls: "bg-[#168A3B] border border-[#168A3B] text-white", onAccent: true };
  }
  return { cls: "bg-[#1E2A5E] border border-white/25 text-white" };
}

function duplicateOrderLabel(items: SortItem[]): string | null {
  const tagged = items.filter((it) => Boolean(it.dupTag));
  if (tagged.length === 0) return null;
  return tagged.map((it) => `${it.value}${it.dupTag}`).join(" → ");
}

interface RaceLaneCardProps {
  sideLabel: string;
  algoId: SortAlgoId;
  algo: SortAlgoMeta;
  steps: SortStep[];
  tick: number;
  onChangeAlgo: (id: SortAlgoId) => void;
}

function RaceLaneCard({
  sideLabel,
  algoId,
  algo,
  steps,
  tick,
  onChangeAlgo,
}: RaceLaneCardProps) {
  const maxLaneIdx = Math.max(0, steps.length - 1);
  const laneIdx = Math.min(tick, maxLaneIdx);
  const step = steps[laneIdx] ?? steps[0];
  if (!step) return null;

  const isDone = tick >= maxLaneIdx;
  const items = step.items;
  const values = items.map((it) => it.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);

  function barHeight(val: number): number {
    if (maxVal === minVal) return 76;
    return Math.round(24 + ((val - minVal) / span) * 104);
  }

  return (
    <div className="rail-frame p-3.5 sm:p-4 space-y-3 min-w-0">
      {/* Top Lane Selector & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="rounded px-2 py-0.5 font-code text-xs font-black shrink-0"
            style={{ backgroundColor: algo.accentHex, color: algo.badgeTextColor }}
          >
            {sideLabel}
          </span>
          <select
            aria-label={`${sideLabel}演算法選擇`}
            value={algoId}
            onChange={(e) => onChangeAlgo(e.target.value as SortAlgoId)}
            className="rail-input px-2.5 py-1 text-xs sm:text-sm font-bold min-w-0"
          >
            {SORT_ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}（{a.enName}）
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            data-on-accent="true"
            className={`rounded px-2 py-0.5 font-code text-[11px] font-bold ${
              algo.stable ? "bg-[#168A3B] text-white" : "bg-[#E21D2D] text-white"
            }`}
          >
            {algo.stable ? "穩定" : "不穩定"}
          </span>
          <span
            data-on-accent={isDone ? "true" : undefined}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-code text-[11px] font-bold ${
              isDone
                ? "bg-[#168A3B] text-white"
                : "border border-white/20 bg-[#070C22] text-[#FFD452]"
            }`}
          >
            {isDone && <CheckCircle2 className="h-3 w-3" strokeWidth={2.4} />}
            <span>{isDone ? "已完成" : "進行中"}</span>
          </span>
        </div>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-3 gap-2 font-code text-xs font-bold tabular-nums">
        <div className="rail-well px-2.5 py-1.5 text-center">
          <span className="text-[#7E91B8] mr-1">步驟</span>
          <span className="text-white">
            {laneIdx + 1}/{steps.length}
          </span>
        </div>
        <div className="rail-well px-2.5 py-1.5 text-center">
          <span className="text-[#7E91B8] mr-1">比較</span>
          <span className="text-[#FFD452]">{step.comparisons}</span>
        </div>
        <div className="rail-well px-2.5 py-1.5 text-center">
          <span className="text-[#7E91B8] mr-1">寫入</span>
          <span className="text-[#FF7A85]">{step.writes}</span>
        </div>
      </div>

      {/* Proportional Bar Stage */}
      <div className="rail-well p-3 space-y-2 min-w-0">
        <div className="overflow-x-auto pb-1">
          <div
            className="grid gap-1.5 sm:gap-2 items-end pt-4 pb-1 min-w-[240px]"
            style={{
              gridTemplateColumns: `repeat(${items.length}, minmax(28px, 1fr))`,
            }}
          >
            {items.map((item, idx) => {
              const { cls, onAccent } = laneBarTone(idx, step);
              const ptrs = Object.entries(step.pointers)
                .filter(([, pIdx]) => pIdx === idx)
                .map(([k]) => k);
              return (
                <div key={`${item.uid}-${idx}`} className="flex flex-col items-center min-w-0">
                  <div className="mb-1 flex items-baseline gap-0.5 font-code text-xs sm:text-sm font-black text-white tabular-nums">
                    <span>{item.value}</span>
                    {item.dupTag && (
                      <sub className="rounded bg-[#FFC20E] px-1 text-[10px] font-black text-[#0B1230] leading-none py-0.5">
                        {item.dupTag}
                      </sub>
                    )}
                  </div>
                  <div
                    {...(onAccent ? { "data-on-accent": "true" } : {})}
                    className={`w-full max-w-[54px] rounded-t flex items-end justify-center pb-1 font-code text-[10px] font-bold ui-transition ${cls}`}
                    style={{ height: `${barHeight(item.value)}px` }}
                  >
                    <span className="opacity-80">[{idx}]</span>
                  </div>
                  <div className="mt-1 min-h-[18px] flex flex-wrap justify-center gap-0.5">
                    {ptrs.map((p) => (
                      <span
                        key={p}
                        className="rounded bg-white px-1 py-0.5 font-code text-[10px] font-black text-[#0B1230] leading-none"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {step.auxLabel && (
          <div className="rounded border border-[#1E5BFF]/40 bg-[#1E5BFF]/15 px-2.5 py-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-code font-bold text-[#7AA4FF]">{step.auxLabel}：</span>
            {step.auxItems && step.auxItems.length > 0 ? (
              step.auxItems.map((ax, i) => (
                <span
                  key={`${ax.uid}-${i}`}
                  data-on-accent="true"
                  className="rounded bg-[#1E5BFF] px-1.5 py-0.5 font-code font-bold text-white"
                >
                  {ax.value}
                  {ax.dupTag ?? ""}
                </span>
              ))
            ) : (
              <span className="font-code text-[#B8C5E0]">[ 空 ]</span>
            )}
          </div>
        )}
      </div>

      {/* Step Note */}
      <p className="rail-plate px-3 py-2 text-xs sm:text-sm font-bold text-white leading-relaxed">
        {step.note}
      </p>
    </div>
  );
}

export function SortingRacePanel({
  initialLeftAlgo,
  numbers,
  presetKey,
  onSelectPreset,
  onRandomize,
}: SortingRacePanelProps) {
  const [leftAlgo, setLeftAlgo] = useState<SortAlgoId>(initialLeftAlgo);
  const [rightAlgo, setRightAlgo] = useState<SortAlgoId>(
    initialLeftAlgo === "selection" ? "insertion" : "selection"
  );
  const [tick, setTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(450);

  const leftSteps = useMemo(
    () => generateSortSteps(leftAlgo, numbers),
    [leftAlgo, numbers]
  );
  const rightSteps = useMemo(
    () => generateSortSteps(rightAlgo, numbers),
    [rightAlgo, numbers]
  );
  const maxSteps = Math.max(leftSteps.length, rightSteps.length);

  // Reset shared clock when matchup or input array changes
  useEffect(() => {
    setTick(0);
    setIsPlaying(false);
  }, [leftAlgo, rightAlgo, numbers]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    if (tick >= maxSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setTick((prev) => {
        const next = prev + 1;
        if (next >= maxSteps - 1) setIsPlaying(false);
        return Math.min(maxSteps - 1, next);
      });
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, tick, maxSteps, speedMs]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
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
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIsPlaying(false);
        setTick((t) => Math.max(0, t - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setTick((t) => Math.min(maxSteps - 1, t + 1));
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => {
          if (!prev && tick >= maxSteps - 1) setTick(0);
          return !prev;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [maxSteps, tick]);

  const leftMeta = SORT_ALGO_MAP[leftAlgo];
  const rightMeta = SORT_ALGO_MAP[rightAlgo];
  const leftLast = leftSteps[leftSteps.length - 1];
  const rightLast = rightSteps[rightSteps.length - 1];
  const isAllDone = tick >= maxSteps - 1;
  const leftDup = leftLast ? duplicateOrderLabel(leftLast.items) : null;
  const rightDup = rightLast ? duplicateOrderLabel(rightLast.items) : null;

  return (
    <div className="space-y-4">
      {/* Shared Controls Card */}
      <div className="rail-frame p-3.5 sm:p-4 space-y-3">
        {/* Quick Classroom Matchups */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/15 pb-3">
          <span className="inline-flex items-center gap-1 font-code text-xs font-bold text-[#FFD452]">
            <Swords className="h-3.5 w-3.5" strokeWidth={2.2} />
            經典對決：
          </span>
          {QUICK_MATCHUPS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => {
                setLeftAlgo(m.left);
                setRightAlgo(m.right);
                onSelectPreset(m.preset);
              }}
              className="rail-btn px-2.5 py-1 text-xs font-bold"
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Shared Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SORT_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => onSelectPreset(p.key)}
                className={`px-2.5 py-1 text-xs font-bold ui-transition ${
                  presetKey === p.key ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onRandomize}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2.2} />
              <span>隨機 6 數</span>
            </button>
          </div>

          <span className="font-code text-xs font-bold text-[#B8C5E0]">
            共用數列：[{numbers.join(", ")}]
          </span>
        </div>

        {/* Shared Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTick(0);
              }}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>重置</span>
            </button>

            <button
              type="button"
              disabled={tick <= 0}
              onClick={() => {
                setIsPlaying(false);
                setTick((t) => Math.max(0, t - 1));
              }}
              className="rail-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>上一步</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isPlaying && tick >= maxSteps - 1) setTick(0);
                setIsPlaying((p) => !p);
              }}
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
                  <span>同時播放</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={tick >= maxSteps - 1}
              onClick={() => {
                setIsPlaying(false);
                setTick((t) => Math.min(maxSteps - 1, t + 1));
              }}
              className="rail-btn-cobalt inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
            >
              <span>下一步</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              disabled={tick >= maxSteps - 1}
              onClick={() => {
                setIsPlaying(false);
                setTick(maxSteps - 1);
              }}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35"
            >
              <FastForward className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2.2} />
              <span>一鍵跑完</span>
            </button>
          </div>

          <div className="flex items-center gap-1 font-code text-xs font-bold">
            <span className="text-[#7E91B8] mr-1">速度</span>
            {RACE_SPEEDS.map((sp) => (
              <button
                key={sp.ms}
                type="button"
                onClick={() => setSpeedMs(sp.ms)}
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
          max={Math.max(0, maxSteps - 1)}
          value={tick}
          aria-label="雙演算法同步進度滑桿"
          onChange={(e) => {
            setIsPlaying(false);
            setTick(Number(e.target.value));
          }}
          className="w-full accent-[#1E5BFF] cursor-pointer"
        />
      </div>

      {/* Side-by-Side 2-Lane Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <RaceLaneCard
          sideLabel="選手 A"
          algoId={leftAlgo}
          algo={leftMeta}
          steps={leftSteps}
          tick={tick}
          onChangeAlgo={setLeftAlgo}
        />
        <RaceLaneCard
          sideLabel="選手 B"
          algoId={rightAlgo}
          algo={rightMeta}
          steps={rightSteps}
          tick={tick}
          onChangeAlgo={setRightAlgo}
        />
      </div>

      {/* Completion Verdict Banner */}
      {isAllDone && leftLast && rightLast && (
        <div className="rail-frame p-4 border-[#22B14C]/50 bg-[#22B14C]/12 space-y-2">
          <div className="font-code text-xs font-black text-[#4ADE80]">
            課堂對照結論 RACE VERDICT
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm font-bold text-white">
            <div className="rail-well p-3 space-y-1">
              <div className="text-[#FFD452]">
                {leftMeta.name}（{leftSteps.length} 步）
              </div>
              <div>
                比較 {leftLast.comparisons} 次 ・ 寫入／交換 {leftLast.writes} 次
              </div>
              {leftDup && (
                <div className="font-code text-xs text-[#B8C5E0]">
                  重複值順序：{leftDup}（{leftMeta.stable ? "維持穩定" : "順序翻轉"}）
                </div>
              )}
            </div>
            <div className="rail-well p-3 space-y-1">
              <div className="text-[#FFD452]">
                {rightMeta.name}（{rightSteps.length} 步）
              </div>
              <div>
                比較 {rightLast.comparisons} 次 ・ 寫入／交換 {rightLast.writes} 次
              </div>
              {rightDup && (
                <div className="font-code text-xs text-[#B8C5E0]">
                  重複值順序：{rightDup}（{rightMeta.stable ? "維持穩定" : "順序翻轉"}）
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
