"use client";

import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type {
  OrderVariant,
  RecursionScenarioMeta,
  RecursionStep,
  RecursionTreeNode,
  TreeNodeStatus,
} from "@/lib/recursion-engine";

interface RecursionTreeStageProps {
  scenario: RecursionScenarioMeta;
  nVal: number;
  memoEnabled: boolean;
  orderVariant: OrderVariant;
  steps: RecursionStep[];
  stepIdx: number;
  isPlaying: boolean;
  speedMs: number;
  onChangeN: (n: number) => void;
  onToggleMemo: (next: boolean) => void;
  onChangeOrderVariant: (v: OrderVariant) => void;
  onStepChange: (idx: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onJumpEnd: () => void;
  onSpeedChange: (ms: number) => void;
}

const SPEEDS = [
  { label: "慢", ms: 900 },
  { label: "中", ms: 480 },
  { label: "快", ms: 200 },
];

const ORDER_VARIANTS: Array<{ id: OrderVariant; label: string }> = [
  { id: "pre", label: "去程印出（前序）" },
  { id: "post", label: "回程印出（後序）" },
  { id: "both", label: "去程＋回程（鏡像）" },
];

function nodeColors(status: TreeNodeStatus, isDuplicate?: boolean) {
  if (status === "cache_hit") {
    return {
      fill: "#FFC20E",
      stroke: "#FFFFFF",
      text: "#0B1230",
    };
  }
  if (status === "active") {
    return {
      fill: "#1E5BFF",
      stroke: "#FFFFFF",
      text: "#FFFFFF",
    };
  }
  if (status === "base") {
    return {
      fill: "#14B8C4",
      stroke: "#FFFFFF",
      text: "#0B1230",
    };
  }
  if (status === "done") {
    return {
      fill: "#168A3B",
      stroke: "#4ADE80",
      text: "#FFFFFF",
    };
  }
  return {
    fill: "#1E2A5E",
    stroke: isDuplicate ? "#E21D2D" : "#7E91B8",
    text: "#FFFFFF",
  };
}

export function RecursionTreeStage({
  scenario,
  nVal,
  memoEnabled,
  orderVariant,
  steps,
  stepIdx,
  isPlaying,
  speedMs,
  onChangeN,
  onToggleMemo,
  onChangeOrderVariant,
  onStepChange,
  onTogglePlay,
  onReset,
  onJumpEnd,
  onSpeedChange,
}: RecursionTreeStageProps) {
  const safeIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const current = steps[safeIdx] ?? steps[0];
  if (!current) return null;

  const nodes = current.nodes;
  const nodeById = new Map<string, RecursionTreeNode>(
    nodes.map((nd) => [nd.id, nd])
  );
  const maxDepth = nodes.reduce((m, nd) => Math.max(m, nd.depth), 0);
  const svgWidth = 680;
  const rowGap = 58;
  const topPad = 32;
  const svgHeight = Math.max(190, topPad * 2 + maxDepth * rowGap + 24);

  const dense = nodes.length > 15;
  const pillW = dense ? 60 : 104;
  const pillH = dense ? 26 : 30;

  function coords(nd: RecursionTreeNode) {
    return {
      cx: Math.round(nd.x * svgWidth),
      cy: topPad + nd.depth * rowGap,
    };
  }

  return (
    <div className="rail-frame p-3.5 sm:p-5 space-y-4 min-w-0">
      {/* Parameter & Mode Toolbar */}
      <div className="space-y-2.5 border-b border-white/15 pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-code text-xs font-bold text-[#7E91B8] mr-1">
              輸入 n =
            </span>
            {scenario.nChoices.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => onChangeN(choice)}
                className={`px-2.5 py-1 font-code text-xs font-bold ui-transition ${
                  nVal === choice ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                {choice}
              </button>
            ))}
          </div>

          {scenario.id === "fib" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleMemo(false)}
                className={`px-2.5 py-1 text-xs font-bold ui-transition ${
                  !memoEnabled ? "rail-btn-primary" : "rail-btn"
                }`}
              >
                一般遞迴（重複算）
              </button>
              <button
                type="button"
                onClick={() => onToggleMemo(true)}
                className={`px-2.5 py-1 text-xs font-bold ui-transition ${
                  memoEnabled ? "rail-btn-green" : "rail-btn"
                }`}
              >
                記憶化 Memo（快取）
              </button>
            </div>
          )}

          {scenario.id === "order" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {ORDER_VARIANTS.map((ov) => (
                <button
                  key={ov.id}
                  type="button"
                  onClick={() => onChangeOrderVariant(ov.id)}
                  className={`px-2.5 py-1 text-xs font-bold ui-transition ${
                    orderVariant === ov.id ? "rail-btn-cobalt" : "rail-btn"
                  }`}
                >
                  {ov.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SVG Call Tree Viewport */}
      <div className="rail-well p-3 sm:p-4 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 font-code text-xs font-bold">
            <span
              className="rounded px-2 py-0.5"
              style={{
                backgroundColor: scenario.accentHex,
                color: scenario.badgeTextColor,
              }}
            >
              CALL TREE
            </span>
            <span className="text-[#FFD452] tabular-nums">
              累計呼叫：{current.callCount} 次
            </span>
            <span className="text-[#7AA4FF] tabular-nums">
              最大深度：{current.maxDepth}
            </span>
            {scenario.id === "fib" && memoEnabled && (
              <span className="text-[#4ADE80] tabular-nums">
                快取命中：{current.cacheHits} 次
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[#B8C5E0]">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1E5BFF]" />
              執行中
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1E2A5E] border border-white/40" />
              等待回傳
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#14B8C4]" />
              觸底 Base
            </span>
            {scenario.id === "fib" && memoEnabled && (
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#FFC20E]" />
                快取命中 HIT
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#168A3B]" />
              已完成
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto min-w-[300px]"
            role="img"
            aria-label={`${scenario.name}呼叫樹視覺化`}
          >
            {/* Edges */}
            {nodes.map((nd) => {
              if (!nd.parentId) return null;
              const parent = nodeById.get(nd.parentId);
              if (!parent) return null;
              const p = coords(parent);
              const c = coords(nd);
              return (
                <line
                  key={`edge-${nd.id}`}
                  x1={p.cx}
                  y1={p.cy + pillH / 2}
                  x2={c.cx}
                  y2={c.cy - pillH / 2}
                  stroke="#7E91B8"
                  strokeOpacity={0.55}
                  strokeWidth={1.6}
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((nd) => {
              const { cx, cy } = coords(nd);
              const palette = nodeColors(nd.status, nd.isDuplicate);
              const isAct = current.activeNodeId === nd.id;
              const hasRet = nd.returnVal !== undefined;
              const textLabel = hasRet
                ? `${nd.label}→${nd.returnVal}`
                : nd.label;
              const fontSize = dense ? 9.5 : 11;
              return (
                <g key={nd.id}>
                  <rect
                    x={cx - pillW / 2}
                    y={cy - pillH / 2}
                    width={pillW}
                    height={pillH}
                    rx={6}
                    fill={palette.fill}
                    stroke={isAct ? "#FFFFFF" : palette.stroke}
                    strokeWidth={isAct ? 2.4 : 1.4}
                  />
                  <text
                    x={cx}
                    y={cy + 4}
                    textAnchor="middle"
                    fill={palette.text}
                    fontSize={fontSize}
                    fontWeight="800"
                    className="font-code"
                  >
                    {textLabel}
                  </text>
                  {nd.status === "cache_hit" && (
                    <g>
                      <rect
                        x={cx + pillW / 2 - 22}
                        y={cy - pillH / 2 - 9}
                        width={24}
                        height={13}
                        rx={3}
                        fill="#E21D2D"
                      />
                      <text
                        x={cx + pillW / 2 - 10}
                        y={cy - pillH / 2 + 1}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={8.5}
                        fontWeight="900"
                        className="font-code"
                      >
                        HIT
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Live Call Stack (LIFO) + Output & Memo Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rail-well p-3 space-y-2 min-w-0">
          <div className="flex items-center justify-between font-code text-xs font-bold">
            <span className="text-[#FFD452]">CALL STACK（後進先出 LIFO）</span>
            <span className="text-[#7E91B8]">共 {current.stack.length} 層</span>
          </div>

          {current.stack.length === 0 ? (
            <div className="rounded border border-white/10 bg-[#0B1230]/75 px-3 py-2 font-code text-xs text-[#7E91B8]">
              [ 堆疊已清空 ]
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-1.5">
              {current.stack.map((frame, i) => {
                const isTop = i === current.stack.length - 1;
                return (
                  <div
                    key={frame.nodeId}
                    className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 font-code text-xs ${
                      isTop
                        ? "border-[#1E5BFF] bg-[#1E5BFF]/20 text-white"
                        : "border-white/15 bg-[#0B1230] text-[#B8C5E0]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isTop && (
                        <span
                          data-on-accent="true"
                          className="rounded bg-[#1E5BFF] px-1.5 py-0.5 text-[10px] font-black text-white shrink-0"
                        >
                          TOP
                        </span>
                      )}
                      <span className="font-bold truncate">{frame.label}</span>
                    </div>
                    <span className="text-[11px] text-[#FFD452] shrink-0">
                      {frame.localInfo}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rail-well p-3 space-y-2.5 min-w-0">
          <div className="space-y-1.5">
            <div className="font-code text-xs font-bold text-[#4ADE80]">
              螢幕輸出 STDOUT
            </div>
            <div className="rounded border border-white/15 bg-[#0B1230] px-3 py-2 font-code text-xs sm:text-sm font-black text-white min-h-[38px] break-words">
              {current.output.length > 0
                ? scenario.id === "binary"
                  ? current.output.join("")
                  : current.output.join(" ")
                : "（尚未印出內容）"}
            </div>
          </div>

          {current.memo && (
            <div className="space-y-1.5">
              <div className="font-code text-xs font-bold text-[#FFD452]">
                記憶化快取表 memo{"{}"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(current.memo).length === 0 ? (
                  <span className="font-code text-xs text-[#7E91B8]">{"{ 空 }"}</span>
                ) : (
                  Object.entries(current.memo).map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded border border-[#FFC20E]/45 bg-[#FFC20E]/15 px-2 py-0.5 font-code text-xs font-bold text-[#FFD452]"
                    >
                      [{k}]→{v}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Narration */}
      <div className="rail-plate p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 font-code text-xs font-bold">
          <span className="rounded bg-white px-2 py-0.5 text-[#0B1230] tabular-nums">
            步驟 {safeIdx + 1} / {steps.length}
          </span>
          <span className="text-[#7E91B8]">
            鍵盤 ← / → 單步，空白鍵播放/暫停
          </span>
        </div>
        <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
          {current.note}
        </p>
      </div>

      {/* Playback Controls & Scrubber */}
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
              disabled={safeIdx >= steps.length - 1}
              onClick={onJumpEnd}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35"
            >
              <FastForward className="h-3.5 w-3.5 text-[#14B8C4]" strokeWidth={2.2} />
              <span>一鍵跑完</span>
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
          aria-label="遞迴步驟進度滑桿"
          onChange={(e) => onStepChange(Number(e.target.value))}
          className="w-full accent-[#1E5BFF] cursor-pointer"
        />
      </div>
    </div>
  );
}
