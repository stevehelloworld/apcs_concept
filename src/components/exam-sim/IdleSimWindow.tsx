"use client";

import { useState } from "react";
import { FileCode2, Loader2, Play, Save, X } from "lucide-react";
import type { VirtualFile } from "./sim-types";

interface IdleSimWindowProps {
  files: VirtualFile[];
  onSaveFile: (file: VirtualFile) => void;
  onRanCode?: () => void;
  onClose?: () => void;
}

const DEFAULT_PY_STARTER = `n = int(input())
scores = list(map(int, input().split()))
scores.sort()
print(*scores)
`;

export function IdleSimWindow({
  files,
  onSaveFile,
  onRanCode,
  onClose,
}: IdleSimWindowProps) {
  const [fileName, setFileName] = useState("p1.py");
  const [code, setCode] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [isSavedOnce, setIsSavedOnce] = useState(false);
  const [stdinText, setStdinText] = useState("5\n80 40 70 60 90\n");
  const [shellLog, setShellLog] = useState<Array<{ kind: "banner" | "out" | "err" | "sys"; text: string }>>([
    {
      kind: "banner",
      text: "Python 3.12.3 on linux (模擬 APCS 考場 IDLE Shell)\n>>> # 寫完程式按 F5 或 Run Module，若尚未存檔會跳出存檔提示",
    },
  ]);
  const [running, setRunning] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [pendingRunAfterSave, setPendingRunAfterSave] = useState(false);
  const [saveNameDraft, setSaveNameDraft] = useState("p1.py");
  const [unsavedPromptOpen, setUnsavedPromptOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const isDirty = !isSavedOnce || code !== savedSnapshot;
  const pyFiles = files.filter((f) => f.folder === "backup" && f.name.endsWith(".py"));

  function commitSave(targetName: string, runAfter: boolean) {
    const clean = targetName.trim();
    if (!clean) return;
    const normalized = clean.endsWith(".py") ? clean : `${clean}.py`;
    setFileName(normalized);
    setSavedSnapshot(code);
    setIsSavedOnce(true);
    setSaveDialogOpen(false);
    setUnsavedPromptOpen(false);
    onSaveFile({
      name: normalized,
      folder: "backup",
      content: code,
      language: "python",
      updatedAt: new Date().toLocaleTimeString("zh-TW", { hour12: false }),
    });
    setStatusMsg(`已存檔至 Desktop/backup/${normalized}`);
    window.setTimeout(() => setStatusMsg(null), 2600);
    if (runAfter) {
      void executePython(normalized, code);
    }
  }

  async function executePython(activeName: string, activeCode: string) {
    if (!activeCode.trim()) {
      setShellLog((prev) => [
        ...prev,
        { kind: "err", text: "程式內容是空的，請先輸入 Python 程式碼。" },
      ]);
      return;
    }
    setRunning(true);
    setShellLog((prev) => [
      ...prev,
      { kind: "sys", text: `=== RESTART: /home/user/Desktop/backup/${activeName} ===` },
    ]);
    try {
      const res = await fetch("/api/oj/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "python",
          code: activeCode,
          mode: "custom",
          customInput: stdinText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setShellLog((prev) => [...prev, { kind: "err", text: data.error || "執行失敗" }]);
        return;
      }
      if (data.compileError) {
        setShellLog((prev) => [...prev, { kind: "err", text: data.compileError }]);
        return;
      }
      const r = data.results?.[0];
      if (!r) return;
      if (r.stdout) {
        setShellLog((prev) => [...prev, { kind: "out", text: r.stdout }]);
      }
      if (r.stderr) {
        setShellLog((prev) => [...prev, { kind: "err", text: r.stderr }]);
      }
      if (!r.stdout && !r.stderr) {
        setShellLog((prev) => [
          ...prev,
          { kind: "sys", text: `（執行結束，無輸出 · ${r.runtimeMs} ms）` },
        ]);
      } else {
        setShellLog((prev) => [
          ...prev,
          { kind: "sys", text: `>>>  (${r.verdict} · ${r.runtimeMs} ms)` },
        ]);
      }
      onRanCode?.();
    } catch {
      setShellLog((prev) => [...prev, { kind: "err", text: "連線異常，請稍後再試。" }]);
    } finally {
      setRunning(false);
    }
  }

  function handleRunModule() {
    if (isDirty) {
      setUnsavedPromptOpen(true);
      return;
    }
    void executePython(fileName, code);
  }

  function handleSaveMenu() {
    if (!isSavedOnce) {
      setSaveNameDraft(fileName);
      setPendingRunAfterSave(false);
      setSaveDialogOpen(true);
    } else {
      commitSave(fileName, false);
    }
  }

  return (
    <div className="apcs-sim-surface rounded-md border border-[#8e96a3] overflow-hidden shadow-xl flex flex-col min-h-[500px] relative">
      {/* Window Title Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#2d333b] px-3 py-1.5 text-xs text-white">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="h-3.5 w-3.5 text-[#ffd43b] shrink-0" />
          <span className="truncate font-medium">
            {isDirty ? `*${fileName}*` : fileName} — IDLE (Python 3.12)
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉 IDLE"
            className="rounded p-0.5 hover:bg-white/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Classic IDLE Menu Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d1d5db] bg-[#eceef1] px-2.5 py-1 text-[11px] text-[#111827]">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setCode("");
              setIsSavedOnce(false);
              setFileName("untitled.py");
            }}
            className="rounded px-2 py-0.5 hover:bg-[#d5dbe3]"
          >
            New File
          </button>
          <button
            type="button"
            onClick={handleSaveMenu}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 hover:bg-[#d5dbe3] font-medium"
          >
            <Save className="h-3 w-3" />
            Save (Ctrl+S)
          </button>
          <button
            type="button"
            onClick={() => {
              setSaveNameDraft(fileName);
              setPendingRunAfterSave(false);
              setSaveDialogOpen(true);
            }}
            className="rounded px-2 py-0.5 hover:bg-[#d5dbe3]"
          >
            Save As…
          </button>
          <button
            type="button"
            onClick={handleRunModule}
            disabled={running}
            className="inline-flex items-center gap-1 rounded bg-[#1d4ed8] px-2.5 py-0.5 font-bold text-white hover:bg-[#1e40af] disabled:opacity-50"
          >
            {running ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            Run Module (F5)
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(DEFAULT_PY_STARTER);
              setStatusMsg("已填入排序練習範例，按 F5 試跑並存檔至 backup！");
              window.setTimeout(() => setStatusMsg(null), 3000);
            }}
            className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5 hover:bg-[#f3f4f6]"
          >
            填入範例
          </button>
        </div>

        <div className="flex items-center gap-2">
          {pyFiles.length > 0 && (
            <select
              aria-label="開啟 backup 中的 py 檔"
              value=""
              onChange={(e) => {
                const picked = pyFiles.find((f) => f.name === e.target.value);
                if (picked) {
                  setFileName(picked.name);
                  setCode(picked.content);
                  setSavedSnapshot(picked.content);
                  setIsSavedOnce(true);
                }
              }}
              className="apcs-win-input px-1.5 py-0.5 text-[11px]"
            >
              <option value="">開啟 backup…</option>
              {pyFiles.map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
          )}
          {statusMsg && (
            <span className="font-bold text-[#15803d]">{statusMsg}</span>
          )}
        </div>
      </div>

      {/* Split Editor + Shell */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-[430px] divide-y lg:divide-y-0 lg:divide-x divide-[#cbd5e1]">
        {/* Left: Python Script Editor */}
        <div className="flex flex-col bg-white min-w-0">
          <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#f8fafc] px-3 py-1 text-[11px] text-[#475569]">
            <span>Editor：{fileName}</span>
            <span>{isDirty ? "未存檔" : `已存於 Desktop/backup/${fileName}`}</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "F5") {
                e.preventDefault();
                handleRunModule();
              } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                handleSaveMenu();
              } else if (e.key === "Tab") {
                e.preventDefault();
                const el = e.currentTarget;
                const s = el.selectionStart;
                const end = el.selectionEnd;
                const next = code.slice(0, s) + "    " + code.slice(end);
                setCode(next);
                window.setTimeout(() => {
                  el.selectionStart = el.selectionEnd = s + 4;
                }, 0);
              }
            }}
            spellCheck={false}
            placeholder="# 在這裡輸入 Python 3 程式碼（支援 Tab 縮排、Ctrl+S 存檔、F5 執行）"
            className="flex-1 min-h-[240px] w-full resize-none bg-white p-3 font-code text-xs sm:text-[13px] leading-relaxed text-[#111827] focus:outline-none"
          />
        </div>

        {/* Right: IDLE Shell + stdin */}
        <div className="flex flex-col bg-white min-w-0">
          <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#f8fafc] px-3 py-1 text-[11px] text-[#475569]">
            <span>IDLE Shell 3.12.3</span>
            <button
              type="button"
              onClick={() =>
                setShellLog([
                  { kind: "banner", text: "Python 3.12.3 Shell 已清除" },
                ])
              }
              className="hover:underline"
            >
              Clear Shell
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 font-code text-xs leading-relaxed space-y-1.5 max-h-[280px] lg:max-h-[310px]">
            {shellLog.map((entry, idx) => (
              <pre
                key={idx}
                className={`whitespace-pre-wrap break-words ${
                  entry.kind === "out"
                    ? "text-[#1d4ed8]"
                    : entry.kind === "err"
                      ? "text-[#dc2626]"
                      : entry.kind === "sys"
                        ? "text-[#1d4ed8] font-bold"
                        : "text-[#475569]"
                }`}
              >
                {entry.text}
              </pre>
            ))}
          </div>
          <div className="border-t border-[#cbd5e1] bg-[#f8fafc] p-2.5 space-y-1">
            <div className="text-[11px] font-bold text-[#334155]">
              模擬鍵盤輸入 (stdin，供 input() 讀取)：
            </div>
            <textarea
              rows={3}
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              spellCheck={false}
              className="apcs-win-input w-full resize-none p-2 font-code text-xs"
              placeholder="在此貼上範例輸入測資…"
            />
          </div>
        </div>
      </div>

      {/* Authentic IDLE "Source Must Be Saved" Dialog */}
      {unsavedPromptOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xs rounded border border-[#9aa1ab] bg-[#f3f4f6] shadow-2xl overflow-hidden">
            <div className="bg-[#d1d5db] px-3 py-1.5 text-xs font-bold text-[#111827]">
              Save Before Run or Check
            </div>
            <div className="p-4 space-y-4 text-xs text-[#111827]">
              <p className="font-bold">Source Must Be Saved</p>
              <p>OK to Save?（考場 IDLE 按 F5 執行前一定要先存檔至 Desktop/backup）</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUnsavedPromptOpen(false)}
                  className="apcs-win-btn px-3 py-1"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUnsavedPromptOpen(false);
                    setSaveNameDraft(fileName === "untitled.py" ? "p1.py" : fileName);
                    setPendingRunAfterSave(true);
                    setSaveDialogOpen(true);
                  }}
                  className="apcs-win-btn px-4 py-1 font-bold"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save As Dialog -> Desktop/backup */}
      {saveDialogOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded border border-[#9aa1ab] bg-[#f3f4f6] shadow-2xl overflow-hidden">
            <div className="bg-[#d1d5db] px-3 py-1.5 text-xs font-bold text-[#111827]">
              儲存檔案 — /home/user/Desktop/backup
            </div>
            <div className="p-4 space-y-3 text-xs text-[#111827]">
              <p className="text-[#475569]">
                依 APCS 考場規定，請使用純英文檔名（如 <code>p1.py</code>）存入 backup 資料夾。
              </p>
              <label className="block space-y-1">
                <span className="font-bold">檔案名稱：</span>
                <input
                  type="text"
                  value={saveNameDraft}
                  onChange={(e) => setSaveNameDraft(e.target.value)}
                  className="apcs-win-input w-full px-2.5 py-1.5 font-code text-xs"
                />
              </label>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSaveDialogOpen(false);
                    setPendingRunAfterSave(false);
                  }}
                  className="apcs-win-btn px-3 py-1"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => commitSave(saveNameDraft, pendingRunAfterSave)}
                  className="apcs-win-btn px-4 py-1 font-bold"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
