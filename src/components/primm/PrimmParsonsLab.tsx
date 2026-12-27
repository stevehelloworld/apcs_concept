"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Play,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import type {
  PrimmLang,
  PrimmParsonsCaseResult,
  PrimmParsonsSpec,
} from "./primm-types";

interface PrimmParsonsLabProps {
  spec: PrimmParsonsSpec;
  lang: PrimmLang;
  onPass?: () => void;
}

export function PrimmParsonsLab({ spec, lang, onPass }: PrimmParsonsLabProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [results, setResults] = useState<PrimmParsonsCaseResult[] | null>(null);
  const [allPassed, setAllPassed] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const blockMap = new Map(spec.blocks.map((b) => [b.id, b]));
  const availableBlocks = spec.blocks.filter((b) => !selectedIds.includes(b.id));

  function addBlock(id: string) {
    setSelectedIds((prev) => [...prev, id]);
    setResults(null);
    setHint(null);
  }

  function removeBlock(id: string) {
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    setResults(null);
    setHint(null);
  }

  function moveBlock(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= selectedIds.length) return;
    setSelectedIds((prev) => {
      const copy = [...prev];
      const tmp = copy[idx];
      copy[idx] = copy[nextIdx];
      copy[nextIdx] = tmp;
      return copy;
    });
    setResults(null);
    setHint(null);
  }

  function handleReset() {
    setSelectedIds([]);
    setResults(null);
    setAllPassed(false);
    setHint(null);
  }

  function handleVerify() {
    const outcome = spec.evaluate(selectedIds);
    setResults(outcome.results);
    setAllPassed(outcome.allPassed);
    setHint(outcome.hint);
    if (outcome.allPassed && onPass) onPass();
  }

  return (
    <div className="space-y-4 min-w-0">
      <div className="space-y-1">
        <h3 className="text-base font-black text-white">{spec.title}</h3>
        <p className="text-xs sm:text-sm text-[#B8C5E0]">{spec.prompt}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 min-w-0">
        {/* Left: Block pool */}
        <div className="rail-well p-3 space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-code text-xs font-bold text-[#7E91B8]">
              積木池（點一下加到右邊 · 內含 1 個陷阱行）
            </span>
            <span className="font-code text-[11px] text-[#7E91B8] tabular-nums">
              剩餘 {availableBlocks.length}
            </span>
          </div>

          {availableBlocks.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7E91B8]">
              積木已全部放到右邊作答區。
            </p>
          ) : (
            <div className="space-y-1.5">
              {availableBlocks.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => addBlock(b.id)}
                  className="w-full text-left rounded border border-white/20 bg-white/[0.04] px-3 py-2 font-code text-xs text-white hover:border-[#14B8C4] hover:bg-[#14B8C4]/10 ui-transition overflow-x-auto whitespace-pre"
                >
                  {lang === "python" ? b.python : b.cpp}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Ordered solution */}
        <div className="rail-well p-3 space-y-2.5 min-w-0 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="font-code text-xs font-bold text-[#7AA4FF]">
              組裝順序（已放 {selectedIds.length} 塊）
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="rail-btn inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold"
            >
              <RotateCcw className="h-3 w-3" />
              <span>重排</span>
            </button>
          </div>

          {selectedIds.length === 0 ? (
            <div className="flex-1 flex items-center justify-center rounded border border-dashed border-white/20 py-8 px-4 text-center text-xs text-[#7E91B8]">
              先點左邊的程式碼積木，依正確執行順序排好。
            </div>
          ) : (
            <div className="space-y-1.5 flex-1">
              {selectedIds.map((id, idx) => {
                const block = blockMap.get(id);
                if (!block) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center gap-1.5 rounded border border-white/25 bg-white/[0.06] px-2.5 py-1.5 min-w-0"
                  >
                    <span className="font-code text-[11px] text-[#7E91B8] w-4 shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div
                      className="flex-1 overflow-x-auto font-code text-xs text-white whitespace-pre min-w-0"
                      style={{ paddingLeft: `${block.indent * 14}px` }}
                    >
                      {lang === "python" ? block.python : block.cpp}
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveBlock(idx, -1)}
                        aria-label="上移積木"
                        className="rounded p-1 text-[#B8C5E0] hover:bg-white/10 hover:text-white disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedIds.length - 1}
                        onClick={() => moveBlock(idx, 1)}
                        aria-label="下移積木"
                        className="rounded p-1 text-[#B8C5E0] hover:bg-white/10 hover:text-white disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(id)}
                        aria-label="移除積木"
                        className="rounded p-1 text-[#FF7A85] hover:bg-[#E21D2D]/20"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleVerify}
            className="rail-btn-primary mt-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold disabled:opacity-45"
          >
            <Play className="h-3.5 w-3.5" />
            <span>執行驗證（4 組測資）</span>
          </button>
        </div>
      </div>

      {/* Verification output */}
      {results && (
        <div
          className={`rail-well p-3.5 space-y-2.5 ${
            allPassed ? "border-[#22B14C]/55 bg-[#22B14C]/10" : "border-[#E21D2D]/50 bg-[#E21D2D]/10"
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
            {allPassed ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0" />
                <span className="text-[#4ADE80]">4 組測資全部通過！</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-[#FF7A85] shrink-0" />
                <span className="text-[#FF7A85]">還沒過關，先看哪一組炸掉了</span>
              </>
            )}
          </div>
          {hint && <p className="text-xs text-white leading-relaxed">{hint}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {results.map((r) => (
              <div
                key={r.label}
                className={`rounded border px-3 py-2 font-code text-[11px] space-y-0.5 ${
                  r.passed
                    ? "border-[#22B14C]/40 bg-white/[0.03]"
                    : "border-[#E21D2D]/45 bg-[#E21D2D]/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{r.label}</span>
                  <span className={r.passed ? "text-[#4ADE80] font-bold" : "text-[#FF7A85] font-bold"}>
                    {r.passed ? "PASS" : "FAIL"}
                  </span>
                </div>
                <div className="text-[#B8C5E0]">輸入：{r.input}</div>
                <div className="text-[#B8C5E0]">
                  預期 <span className="text-[#4ADE80]">{r.expected}</span> · 你的輸出{" "}
                  <span className={r.passed ? "text-[#4ADE80]" : "text-[#FF7A85]"}>
                    {r.actual}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
