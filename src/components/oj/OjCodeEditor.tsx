"use client";

import { useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { OjLanguage } from "@/lib/types";

interface OjCodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  language: OjLanguage;
  onRunShortcut?: () => void;
  disabled?: boolean;
  minHeightClass?: string;
}

export function OjCodeEditor({
  value,
  onChange,
  language,
  onRunShortcut,
  disabled = false,
  minHeightClass = "min-h-[340px]",
}: OjCodeEditorProps) {
  const [fontSize, setFontSize] = useState(14);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const lineCount = Math.max(1, value.split("\n").length);

  function syncScroll() {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onRunShortcut?.();
      return;
    }

    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const segment = value.slice(lineStart, end);
        const lines = segment.split("\n");
        let removedTotal = 0;
        let removedFirst = 0;
        const updated = lines
          .map((line, idx) => {
            const match = line.match(/^ {1,4}/);
            if (!match) return line;
            const len = match[0].length;
            if (idx === 0) removedFirst = len;
            removedTotal += len;
            return line.slice(len);
          })
          .join("\n");
        const nextVal = value.slice(0, lineStart) + updated + value.slice(end);
        onChange(nextVal);
        requestAnimationFrame(() => {
          el.selectionStart = Math.max(lineStart, start - removedFirst);
          el.selectionEnd = Math.max(lineStart, end - removedTotal);
        });
      } else {
        const nextVal = value.slice(0, start) + "    " + value.slice(end);
        onChange(nextVal);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 4;
        });
      }
      return;
    }

    if (e.key === "Enter" && start === end) {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const curLine = value.slice(lineStart, start);
      const indentMatch = curLine.match(/^[ \t]*/);
      let indent = indentMatch ? indentMatch[0] : "";
      const trimmed = curLine.trimEnd();
      if (
        (language === "python" && trimmed.endsWith(":")) ||
        (language === "cpp" && trimmed.endsWith("{"))
      ) {
        indent += "    ";
      }
      e.preventDefault();
      const insert = `\n${indent}`;
      const nextVal = value.slice(0, start) + insert + value.slice(end);
      onChange(nextVal);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + insert.length;
      });
    }
  }

  const lineHeightPx = Math.round(fontSize * 1.55);

  return (
    <div className="rail-well overflow-hidden flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-[#0B1230]/90 px-3 py-1.5 text-[11px]">
        <span className="font-code font-bold text-[#B8C5E0]">
          {language === "python" ? "main.py · Python 3" : "main.cpp · C++ 17"}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline text-[#7E91B8]">
            Tab 縮排 · Ctrl/⌘+Enter 執行
          </span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(12, s - 1))}
            aria-label="縮小程式碼字體"
            className="rail-btn p-1"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="font-code text-[#B8C5E0] w-7 text-center tabular-nums">
            {fontSize}
          </span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(20, s + 1))}
            aria-label="放大程式碼字體"
            className="rail-btn p-1"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className={`relative flex ${minHeightClass} max-h-[560px] w-full overflow-hidden`}>
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none overflow-hidden border-r border-white/10 bg-[#070C22]/95 px-2.5 py-3 text-right font-code text-[#7E91B8] shrink-0"
          style={{ fontSize: `${fontSize}px`, lineHeight: `${lineHeightPx}px` }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1} className="tabular-nums">
              {i + 1}
            </div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label="程式碼編輯區"
          placeholder={
            language === "python"
              ? "在此從零撰寫 Python 3 程式碼..."
              : "在此從零撰寫 C++ 17 程式碼..."
          }
          className="flex-1 w-full min-w-0 resize-none overflow-auto bg-[#070C22]/75 px-3 py-3 font-code text-white placeholder-[#7E91B8]/60 outline-none whitespace-pre"
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: `${lineHeightPx}px`,
            tabSize: 4,
          }}
        />
      </div>
    </div>
  );
}
