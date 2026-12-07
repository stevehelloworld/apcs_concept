"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  PencilLine,
  Plus,
  Trash2,
} from "lucide-react";

const DEFAULT_COLS = ["步驟", "i", "j", "結果"];
const EXTRA_VAR_NAMES = ["k", "ans", "m", "n"];

function createEmptyGrid(rows: number, cols: number): string[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => "")
  );
}

export function TraceScratchpad({
  defaultOpen = false,
}: {
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [cols, setCols] = useState<string[]>(DEFAULT_COLS);
  const [rows, setRows] = useState<string[][]>(() =>
    createEmptyGrid(3, DEFAULT_COLS.length)
  );
  const [notes, setNotes] = useState("");

  function handleAddCol() {
    if (cols.length >= 6) return;
    const nextName =
      EXTRA_VAR_NAMES.find((n) => !cols.includes(n)) ?? `v${cols.length + 1}`;
    setCols((prev) => [...prev, nextName]);
    setRows((prev) => prev.map((r) => [...r, ""]));
  }

  function handleAddRow() {
    if (rows.length >= 10) return;
    setRows((prev) => [...prev, Array.from({ length: cols.length }, () => "")]);
  }

  function handleClear() {
    setCols(DEFAULT_COLS);
    setRows(createEmptyGrid(3, DEFAULT_COLS.length));
    setNotes("");
  }

  return (
    <div className="rail-well overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/[0.04] ui-transition"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFD452]">
          <PencilLine className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>變數追蹤草稿紙（手算記錄表）</span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-[#B8C5E0]" strokeWidth={2} />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#B8C5E0]" strokeWidth={2} />
        )}
      </button>

      {open && (
        <div className="border-t border-white/15 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={rows.length >= 10}
                onClick={handleAddRow}
                className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold disabled:opacity-40"
              >
                <Plus className="h-3 w-3" strokeWidth={2.2} />
                <span>加一列</span>
              </button>
              <button
                type="button"
                disabled={cols.length >= 6}
                onClick={handleAddCol}
                className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold disabled:opacity-40"
              >
                <Plus className="h-3 w-3" strokeWidth={2.2} />
                <span>加變數欄</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleClear}
              className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-[#FF7A85]"
            >
              <Trash2 className="h-3 w-3" strokeWidth={2} />
              <span>清空草稿</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-code text-xs">
              <thead>
                <tr>
                  {cols.map((col, ci) => (
                    <th key={ci} className="p-0.5 text-left min-w-[54px]">
                      <input
                        type="text"
                        aria-label={`變數欄名稱 ${ci + 1}`}
                        value={col}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCols((prev) =>
                            prev.map((c, idx) => (idx === ci ? val : c))
                          );
                        }}
                        className="rail-input w-full px-2 py-1 font-code text-[11px] font-bold text-[#7AA4FF]"
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="p-0.5">
                        <input
                          type="text"
                          aria-label={`第 ${ri + 1} 列第 ${ci + 1} 欄`}
                          value={cell}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRows((prev) =>
                              prev.map((r, rIdx) =>
                                rIdx === ri
                                  ? r.map((v, cIdx) => (cIdx === ci ? val : v))
                                  : r
                              )
                            );
                          }}
                          className="rail-input w-full px-2 py-1 font-code text-xs"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            aria-label="心算與追蹤備註"
            placeholder="備註 / 心算草稿（例：i=1 -> key=10 -> arr=[10, 29, 14]）..."
            className="rail-input w-full px-2.5 py-1.5 font-code text-xs"
          />
        </div>
      )}
    </div>
  );
}
