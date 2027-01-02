"use client";

import { useState } from "react";
import {
  Cog,
  FileCode,
  FolderOpen,
  Loader2,
  Play,
  Save,
  Terminal,
  X,
} from "lucide-react";
import type { VirtualFile } from "./sim-types";

interface CodeBlocksSimWindowProps {
  files: VirtualFile[];
  onSaveFile: (file: VirtualFile) => void;
  onRanCode?: () => void;
  onClose?: () => void;
}

const CPP_STARTER = `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    sort(a.begin(), a.end());
    for (int i = 0; i < n; i++) {
        if (i) cout << " ";
        cout << a[i];
    }
    cout << "\\n";
    return 0;
}
`;

export function CodeBlocksSimWindow({
  files,
  onSaveFile,
  onRanCode,
  onClose,
}: CodeBlocksSimWindowProps) {
  const [fileName, setFileName] = useState("p1.cpp");
  const [code, setCode] = useState("");
  const [stdinText, setStdinText] = useState("5\n80 40 70 60 90\n");
  const [activeLogTab, setActiveLogTab] = useState<"build" | "console">("build");
  const [buildMsgs, setBuildMsgs] = useState<string[]>([
    "=== Code::Blocks 20.03 (GCC C++17) 模擬環境就緒 ===",
    "按 F9 或點擊「Build & Run」會先編譯並自動存檔至 Desktop/backup。",
  ]);
  const [consoleOut, setConsoleOut] = useState<string>("");
  const [consoleErr, setConsoleErr] = useState<string>("");
  const [buildFailed, setBuildFailed] = useState(false);
  const [running, setRunning] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveNameDraft, setSaveNameDraft] = useState("p1.cpp");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const cppFiles = files.filter(
    (f) => f.folder === "backup" && (f.name.endsWith(".cpp") || f.name.endsWith(".c"))
  );

  function saveCurrent(targetName: string, alsoBinary = false): string {
    const clean = targetName.trim() || "p1.cpp";
    const normalized =
      clean.endsWith(".cpp") || clean.endsWith(".c") ? clean : `${clean}.cpp`;
    const now = new Date().toLocaleTimeString("zh-TW", { hour12: false });
    setFileName(normalized);
    onSaveFile({
      name: normalized,
      folder: "backup",
      content: code,
      language: normalized.endsWith(".c") ? "c" : "cpp",
      updatedAt: now,
    });
    if (alsoBinary) {
      const binName = normalized.replace(/\.(cpp|c)$/i, "");
      onSaveFile({
        name: binName,
        folder: "backup",
        content: "(編譯後的執行檔 — 請勿上傳此檔案，應上傳 .cpp 原始碼)",
        language: "binary",
        updatedAt: now,
      });
    }
    setStatusMsg(`已儲存至 Desktop/backup/${normalized}`);
    window.setTimeout(() => setStatusMsg(null), 2600);
    return normalized;
  }

  async function runBuildAndRun() {
    if (!code.trim()) {
      setActiveLogTab("build");
      setBuildFailed(true);
      setBuildMsgs(["error: 檔案是空的，請先輸入 C++ 程式碼。"]);
      return;
    }
    const savedName = saveCurrent(fileName, true);
    setRunning(true);
    setBuildFailed(false);
    setConsoleOut("");
    setConsoleErr("");
    setActiveLogTab("build");
    setBuildMsgs([`g++ -std=c++17 -O2 -Wall Desktop/backup/${savedName} -o ${savedName.replace(/\.(cpp|c)$/i, "")} …`]);

    try {
      const res = await fetch("/api/oj/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "cpp",
          code,
          mode: "custom",
          customInput: stdinText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBuildFailed(true);
        setBuildMsgs([`系統訊息：${data.error || "編譯執行失敗"}`]);
        return;
      }
      if (data.compileError) {
        setBuildFailed(true);
        setBuildMsgs([
          "=== Build failed ===",
          ...String(data.compileError).split("\n"),
        ]);
        return;
      }
      const r = data.results?.[0];
      setBuildMsgs([
        "=== Build finished: 0 error(s), 0 warning(s) ===",
        `已同時產生執行檔 ${savedName.replace(/\.(cpp|c)$/i, "")}（記得上傳時要選 .cpp，不要選執行檔！）`,
      ]);
      if (r) {
        setConsoleOut(
          `${r.stdout || "(無輸出)"}\n\nProcess returned ${r.verdict === "AC" ? "0" : r.verdict}   execution time : ${(
            r.runtimeMs / 1000
          ).toFixed(3)} s`
        );
        setConsoleErr(r.stderr || "");
      }
      setActiveLogTab("console");
      onRanCode?.();
    } catch {
      setBuildFailed(true);
      setBuildMsgs(["error: 連線發生異常，請稍後再試。"]);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="apcs-sim-surface rounded-md border border-[#8e96a3] overflow-hidden shadow-xl flex flex-col min-h-[520px] relative">
      {/* Title Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#23272f] px-3 py-1.5 text-xs text-white">
        <div className="flex items-center gap-2 min-w-0">
          <span className="grid grid-cols-2 gap-[1px] w-3.5 h-3.5 shrink-0" aria-hidden="true">
            <span className="bg-[#e11d48]" />
            <span className="bg-[#22c55e]" />
            <span className="bg-[#eab308]" />
            <span className="bg-[#3b82f6]" />
          </span>
          <span className="truncate font-medium">
            {fileName} — Code::Blocks 20.03
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉 Code::Blocks"
            className="rounded p-0.5 hover:bg-white/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Menu + Compiler Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#cbd5e1] bg-[#e9ecef] px-2.5 py-1.5 text-[11px] text-[#111827]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSaveNameDraft(fileName);
              setSaveDialogOpen(true);
            }}
            className="apcs-win-btn inline-flex items-center gap-1 px-2 py-0.5 font-medium"
          >
            <Save className="h-3 w-3 text-[#2563eb]" />
            Save As…
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => void runBuildAndRun()}
            className="inline-flex items-center gap-1 rounded border border-[#15803d] bg-[#16a34a] px-2.5 py-0.5 font-bold text-white hover:bg-[#15803d] disabled:opacity-50"
          >
            {running ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                <Cog className="h-3 w-3" />
                <Play className="h-3 w-3" />
              </>
            )}
            Build &amp; Run (F9)
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(CPP_STARTER);
              setStatusMsg("已填入 C++17 排序範本，按 F9 編譯執行！");
              window.setTimeout(() => setStatusMsg(null), 2600);
            }}
            className="rounded border border-[#cbd5e1] bg-white px-2 py-0.5 hover:bg-[#f3f4f6]"
          >
            填入範本
          </button>
        </div>
        {statusMsg && <span className="font-bold text-[#15803d]">{statusMsg}</span>}
      </div>

      {/* Main Split: Management Sidebar + Editor */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[170px_1fr] min-h-[290px] bg-white">
        {/* Management Panel */}
        <aside className="border-b md:border-b-0 md:border-r border-[#cbd5e1] bg-[#f4f6f8] p-2 space-y-2 text-[11px]">
          <div className="flex items-center gap-1 font-bold text-[#334155]">
            <FolderOpen className="h-3.5 w-3.5 text-[#ca8a04]" />
            <span>backup 專案</span>
          </div>
          {cppFiles.length === 0 ? (
            <p className="text-[#64748b] leading-snug">
              尚無 .cpp 檔。存檔或按 F9 後會出現在此。
            </p>
          ) : (
            <div className="space-y-0.5">
              {cppFiles.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  onClick={() => {
                    setFileName(f.name);
                    setCode(f.content);
                  }}
                  className={`w-full flex items-center gap-1.5 rounded px-1.5 py-1 text-left font-code truncate ${
                    fileName === f.name
                      ? "bg-[#dbeafe] text-[#1e3a8a] font-bold"
                      : "hover:bg-[#e2e8f0] text-[#1f2937]"
                  }`}
                >
                  <FileCode className="h-3 w-3 shrink-0" />
                  <span className="truncate">{f.name}</span>
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* Code Editor */}
        <div className="flex flex-col min-w-0">
          <div className="border-b border-[#e5e7eb] bg-[#f8fafc] px-3 py-1 text-[11px] font-code text-[#475569]">
            /home/user/Desktop/backup/{fileName}
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "F9") {
                e.preventDefault();
                void runBuildAndRun();
              } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                saveCurrent(fileName, false);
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
            placeholder="// 在這裡輸入 C++ 程式碼（F9 編譯並執行，會自動存進 Desktop/backup）"
            className="flex-1 min-h-[240px] w-full resize-none bg-white p-3 font-code text-xs sm:text-[13px] leading-relaxed text-[#111827] focus:outline-none"
          />
        </div>
      </div>

      {/* Bottom Build Messages / Console + stdin */}
      <div className="border-t border-[#9aa1ab] bg-[#f1f5f9] grid grid-cols-1 lg:grid-cols-[1fr_240px]">
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1 border-b border-[#cbd5e1] bg-[#e2e8f0] px-2 py-1 text-[11px]">
            <button
              type="button"
              onClick={() => setActiveLogTab("build")}
              className={`rounded px-2 py-0.5 font-bold ${
                activeLogTab === "build"
                  ? "bg-white text-[#111827] shadow-sm"
                  : "text-[#475569]"
              }`}
            >
              Build messages
            </button>
            <button
              type="button"
              onClick={() => setActiveLogTab("console")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-bold ${
                activeLogTab === "console"
                  ? "bg-[#111318] text-white"
                  : "text-[#475569]"
              }`}
            >
              <Terminal className="h-3 w-3" />
              Console 輸出
            </button>
          </div>
          {activeLogTab === "build" ? (
            <div className="overflow-y-auto bg-white p-2.5 font-code text-[11px] leading-relaxed h-[120px]">
              {buildMsgs.map((line, i) => (
                <div
                  key={i}
                  className={
                    buildFailed || /error:/i.test(line)
                      ? "text-[#dc2626] whitespace-pre-wrap"
                      : "text-[#334155] whitespace-pre-wrap"
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          ) : (
            <div className="apcs-cb-dark overflow-y-auto p-2.5 font-code text-[11px] leading-relaxed h-[120px]">
              {consoleOut ? (
                <pre className="whitespace-pre-wrap text-[#f3f4f6]">{consoleOut}</pre>
              ) : (
                <span className="text-[#9ca3af]">尚未執行程式。按 F9 即可看到黑底執行視窗輸出。</span>
              )}
              {consoleErr && (
                <pre className="mt-1 whitespace-pre-wrap text-[#fca5a5]">{consoleErr}</pre>
              )}
            </div>
          )}
        </div>

        <div className="border-t lg:border-t-0 lg:border-l border-[#cbd5e1] p-2 space-y-1">
          <div className="text-[11px] font-bold text-[#334155]">測試輸入 (stdin)：</div>
          <textarea
            rows={4}
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
            spellCheck={false}
            className="apcs-win-input w-full resize-none p-1.5 font-code text-[11px]"
          />
        </div>
      </div>

      {/* Save As Dialog */}
      {saveDialogOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded border border-[#9aa1ab] bg-[#f3f4f6] shadow-2xl overflow-hidden">
            <div className="bg-[#d1d5db] px-3 py-1.5 text-xs font-bold text-[#111827]">
              儲存檔案 — /home/user/Desktop/backup
            </div>
            <div className="p-4 space-y-3 text-xs text-[#111827]">
              <p className="text-[#475569]">
                檔名請用純英文（例如 <code>p1.cpp</code>），不可包含中文或全形字元。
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
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSaveDialogOpen(false)}
                  className="apcs-win-btn px-3 py-1"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveCurrent(saveNameDraft, false);
                    setSaveDialogOpen(false);
                  }}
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
