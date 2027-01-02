"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Square, X } from "lucide-react";
import { highlightCppCodeBlocks } from "./syntax-highlight";
import {
  CodeBlocksIconSvg,
  getCaretLineCol,
  type VirtualFile,
} from "./sim-types";

interface CodeBlocksSimWindowProps {
  files: VirtualFile[];
  sampleTrigger?: number;
  onSaveFile: (file: VirtualFile) => void;
  onRanCode?: () => void;
  onMinimize?: () => void;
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

const CB_MENUS = [
  "File",
  "Edit",
  "View",
  "Search",
  "Project",
  "Build",
  "Debug",
  "Fortran",
  "wxSmith",
  "Tools",
  "Tools+",
  "Plugins",
  "DoxyBlocks",
  "Settings",
  "Help",
] as const;

const MGMT_TABS = ["Projects", "Symbols", "Files", "Resources"] as const;
const LOG_TABS = [
  "Code::Blocks",
  "Search results",
  "Cccc",
  "Build log",
  "Build messages",
  "CppCheck",
  "Debugger",
] as const;

/** Classic 16x16 wxWidgets toolbar SVGs */
function GearSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 3a7.4 7.4 0 0 0-1.7 1L6.5 6l-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1L11 21h4l.4-3a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6z"
        fill="#f0c419"
        stroke="#8f6c00"
        strokeWidth="1.2"
      />
      <circle cx="13" cy="12" r="3" fill="#efefef" stroke="#8f6c00" strokeWidth="1.2" />
    </svg>
  );
}

function PlayTriSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon
        points="6,4 20,12 6,20"
        fill="#39b54a"
        stroke="#1b6e28"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BuildAndRunSvg({ className = "w-5 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 24" className={className} aria-hidden="true">
      <path
        d="M16.4 13a6.5 6.5 0 0 0 0-2l1.6-1.3-1.6-2.8-2 .8a6 6 0 0 0-1.4-.8L12.7 4H9.3L9 6.9a6 6 0 0 0-1.4.8l-2-.8L4 9.7 5.6 11a6.5 6.5 0 0 0 0 2L4 14.3l1.6 2.8 2-.8a6 6 0 0 0 1.4.8L9.3 20h3.4l.3-2.9a6 6 0 0 0 1.4-.8l2 .8 1.6-2.8-1.6-1.3z"
        fill="#f0c419"
        stroke="#8f6c00"
        strokeWidth="1.1"
      />
      <circle cx="11" cy="12" r="2.4" fill="#efefef" stroke="#8f6c00" strokeWidth="1" />
      <polygon
        points="14,9 26,15 14,21"
        fill="#39b54a"
        stroke="#165a20"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RebuildSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M5 12a7 7 0 0 1 12-4.9L19 5v6h-6l2.4-2.4A5 5 0 1 0 17 12h2a7 7 0 1 1-14 0z"
        fill="#2979ff"
        stroke="#15479c"
        strokeWidth="0.6"
      />
    </svg>
  );
}

function AbortSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M6 6 L18 18 M18 6 L6 18"
        stroke="#d93025"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BuildMsgRow {
  file: string;
  line: string;
  message: string;
  isError?: boolean;
}

export function CodeBlocksSimWindow({
  files,
  sampleTrigger = 0,
  onSaveFile,
  onRanCode,
  onMinimize,
  onClose,
}: CodeBlocksSimWindowProps) {
  const [fileName, setFileName] = useState("p1.cpp");
  const [code, setCode] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [isSavedOnce, setIsSavedOnce] = useState(false);
  const [stdinText, setStdinText] = useState("5\n80 40 70 60 90\n");
  const [activeEditorTab, setActiveEditorTab] = useState<"start" | "file">("file");
  const [activeMgmtTab, setActiveMgmtTab] =
    useState<(typeof MGMT_TABS)[number]>("Projects");
  const [activeLogTab, setActiveLogTab] =
    useState<(typeof LOG_TABS)[number]>("Build log");
  const [showMgmt, setShowMgmt] = useState(true);
  const [showLogs, setShowLogs] = useState(true);
  const [buildTarget, setBuildTarget] = useState("Debug");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const [buildLogLines, setBuildLogLines] = useState<string[]>([
    "-------------- Build: Debug in backup (compiler: GNU GCC Compiler)---------------",
    "Ready. Press F9 (Build and run) to compile and execute.",
  ]);
  const [buildMsgRows, setBuildMsgRows] = useState<BuildMsgRow[]>([
    { file: "", line: "", message: "=== Build: Debug (0 error(s), 0 warning(s)) ===" },
  ]);
  const [running, setRunning] = useState(false);

  // Floating black xterm execution console popup
  const [xtermOpen, setXtermOpen] = useState(false);
  const [xtermStdout, setXtermStdout] = useState("");
  const [xtermStderr, setXtermStderr] = useState("");
  const [xtermFooter, setXtermFooter] = useState("");
  const [xtermBinPath, setXtermBinPath] = useState("/home/user/Desktop/backup/p1");

  // Save As dialog
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveNameDraft, setSaveNameDraft] = useState("p1.cpp");
  const [saveErr, setSaveErr] = useState<string | null>(null);

  // Line/col & scroll sync
  const [caret, setCaret] = useState({ line: 1, col: 1 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lastSampleRef = useRef(sampleTrigger);
  const menuRootRef = useRef<HTMLDivElement>(null);

  const isDirty = !isSavedOnce || code !== savedSnapshot;
  const cppFiles = files.filter(
    (f) => f.folder === "backup" && (f.name.endsWith(".cpp") || f.name.endsWith(".c"))
  );
  const lineCount = Math.max(1, code.split("\n").length);
  const highlightedNodes = useMemo(() => highlightCppCodeBlocks(code), [code]);

  useEffect(() => {
    if (sampleTrigger > lastSampleRef.current) {
      lastSampleRef.current = sampleTrigger;
      setCode(CPP_STARTER);
      setActiveEditorTab("file");
      setCaret({ line: 1, col: 1 });
    }
  }, [sampleTrigger]);

  useEffect(() => {
    if (!openMenu) return;
    function onDocDown(e: MouseEvent) {
      if (menuRootRef.current && !menuRootRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    window.addEventListener("mousedown", onDocDown);
    return () => window.removeEventListener("mousedown", onDocDown);
  }, [openMenu]);

  function syncScroll() {
    if (!textareaRef.current) return;
    const st = textareaRef.current.scrollTop;
    const sl = textareaRef.current.scrollLeft;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = st;
      highlightRef.current.scrollLeft = sl;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = st;
    }
  }

  function updateCaret(el: HTMLTextAreaElement) {
    const pos = getCaretLineCol(el.value, el.selectionStart);
    setCaret({ line: pos.line, col: pos.col + 1 });
  }

  function saveCurrent(targetName: string, alsoBinary = false): string | null {
    const clean = targetName.trim() || "p1.cpp";
    if (/[^\x00-\x7F]/.test(clean)) {
      setSaveErr("檔名請用純英文（例如 p1.cpp），不可含有中文或全形字元。");
      return null;
    }
    const normalized =
      clean.endsWith(".cpp") || clean.endsWith(".c") ? clean : `${clean}.cpp`;
    const now = new Date().toLocaleTimeString("zh-TW", { hour12: false });
    setSaveErr(null);
    setFileName(normalized);
    setSavedSnapshot(code);
    setIsSavedOnce(true);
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
    return normalized;
  }

  async function runBuild(executeAfter: boolean) {
    setOpenMenu(null);
    setShowLogs(true);
    if (!code.trim()) {
      setActiveLogTab("Build messages");
      setBuildLogLines(["error: source file is empty."]);
      setBuildMsgRows([
        { file: fileName, line: "1", message: "error: empty source file", isError: true },
      ]);
      return;
    }
    const savedName = saveCurrent(fileName, true);
    if (!savedName) return;
    const binName = savedName.replace(/\.(cpp|c)$/i, "");
    const binPath = `/home/user/Desktop/backup/${binName}`;

    setRunning(true);
    setActiveLogTab("Build log");
    setBuildLogLines([
      `-------------- Build: ${buildTarget} in backup (compiler: GNU GCC Compiler)---------------`,
      `g++ -Wall -fexceptions -std=c++17 ${buildTarget === "Release" ? "-O2" : "-g"} -c /home/user/Desktop/backup/${savedName} -o obj/${buildTarget}/${binName}.o`,
      `g++ -o ${binPath} obj/${buildTarget}/${binName}.o`,
    ]);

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
        setActiveLogTab("Build messages");
        setBuildLogLines((prev) => [...prev, `Process terminated with status 1`]);
        setBuildMsgRows([
          { file: savedName, line: "-", message: data.error || "Build failed", isError: true },
        ]);
        return;
      }
      if (data.compileError) {
        const lines = String(data.compileError).split("\n").filter(Boolean);
        setActiveLogTab("Build messages");
        setBuildLogLines((prev) => [
          ...prev,
          ...lines,
          "Process terminated with status 1 (0 minute(s), 0 second(s))",
        ]);
        setBuildMsgRows(
          lines.slice(0, 12).map((ln) => {
            const m = ln.match(/:(\d+):/);
            return {
              file: savedName,
              line: m ? m[1] : "",
              message: ln,
              isError: /error/i.test(ln),
            };
          })
        );
        return;
      }

      setBuildLogLines((prev) => [
        ...prev,
        `Output file is ${binPath}`,
        "Process terminated with status 0 (0 minute(s), 0 second(s))",
        "0 error(s), 0 warning(s)",
      ]);
      setBuildMsgRows([
        { file: "", line: "", message: "=== Build finished: 0 error(s), 0 warning(s) ===" },
      ]);

      const r = data.results?.[0];
      if (executeAfter && r) {
        setXtermBinPath(binPath);
        setXtermStdout(r.stdout ?? "");
        setXtermStderr(r.stderr ?? "");
        const retCode = r.verdict === "AC" ? "0 (0x0)" : r.verdict;
        setXtermFooter(
          `Process returned ${retCode}   execution time : ${(r.runtimeMs / 1000).toFixed(3)} s\nPress ENTER to continue.`
        );
        setXtermOpen(true);
      }
      onRanCode?.();
    } catch {
      setActiveLogTab("Build messages");
      setBuildMsgRows([
        { file: savedName, line: "-", message: "Connection error while compiling.", isError: true },
      ]);
    } finally {
      setRunning(false);
    }
  }

  function renderMenuItem(
    label: string,
    shortcut: string | null,
    onClick: () => void,
    disabled = false
  ) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="w-full flex items-center justify-between gap-6 px-3 py-1 text-left text-[11px] hover:bg-[#3584e4] hover:text-white disabled:text-[#888888]"
      >
        <span className="whitespace-nowrap">{label}</span>
        {shortcut && <span className="text-[10px] opacity-75 whitespace-nowrap">{shortcut}</span>}
      </button>
    );
  }

  return (
    <div
      ref={menuRootRef}
      className="apcs-sim-surface rounded-[2px] border border-[#555555] shadow-2xl overflow-hidden flex-1 flex flex-col min-h-[540px] relative"
    >
      {/* Linux XFCE Titlebar */}
      <div className="apcs-xfce-titlebar flex items-center justify-between gap-2 px-2 py-[3px] text-[11px] select-none">
        <div className="flex items-center gap-1.5 min-w-0">
          <CodeBlocksIconSvg className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate font-medium">
            {activeEditorTab === "start" ? "Start here" : `${isDirty ? "*" : ""}${fileName}`} - Code::Blocks 20.03
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              title="最小化到桌面"
              aria-label="最小化 Code::Blocks"
              className="p-0.5 hover:bg-white/15 rounded-sm"
            >
              <Minus className="w-3 h-3" />
            </button>
          )}
          <span className="p-0.5 opacity-70" aria-hidden="true">
            <Square className="w-2.5 h-2.5" />
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="關閉"
              aria-label="關閉 Code::Blocks"
              className="p-0.5 hover:bg-[#c9302c] rounded-sm"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Authentic 15-item Code::Blocks Menubar */}
      <div className="apcs-tk-menubar flex items-center flex-wrap px-1 py-[1px] text-[11px] relative select-none">
        {CB_MENUS.map((m) => (
          <div key={m} className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === m ? null : m)}
              className={`px-1.5 py-[2px] text-[11px] ${
                openMenu === m
                  ? "bg-[#3584e4] text-white"
                  : "hover:bg-[#d6d6d6] text-[#111111]"
              }`}
            >
              {m}
            </button>

            {openMenu === m && m === "File" && (
              <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[215px] py-1">
                {renderMenuItem("New → Empty file", "Ctrl+Shift+N", () => {
                  setOpenMenu(null);
                  setCode("");
                  setSavedSnapshot("");
                  setIsSavedOnce(false);
                  setFileName("untitled.cpp");
                  setActiveEditorTab("file");
                })}
                {cppFiles.length > 0 && (
                  <>
                    <div className="my-1 border-t border-[#d0d0d0]" />
                    {cppFiles.map((f) =>
                      renderMenuItem(`Open: ${f.name}`, null, () => {
                        setFileName(f.name);
                        setCode(f.content);
                        setSavedSnapshot(f.content);
                        setIsSavedOnce(true);
                        setActiveEditorTab("file");
                        setOpenMenu(null);
                      })
                    )}
                  </>
                )}
                <div className="my-1 border-t border-[#d0d0d0]" />
                {renderMenuItem("Save file", "Ctrl+S", () => {
                  setOpenMenu(null);
                  if (!isSavedOnce) {
                    setSaveNameDraft(fileName === "untitled.cpp" ? "p1.cpp" : fileName);
                    setSaveErr(null);
                    setSaveDialogOpen(true);
                  } else {
                    saveCurrent(fileName, false);
                  }
                })}
                {renderMenuItem("Save file as...", null, () => {
                  setOpenMenu(null);
                  setSaveNameDraft(fileName === "untitled.cpp" ? "p1.cpp" : fileName);
                  setSaveErr(null);
                  setSaveDialogOpen(true);
                })}
                <div className="my-1 border-t border-[#d0d0d0]" />
                {renderMenuItem("Close file", "Ctrl+W", () => {
                  setOpenMenu(null);
                  setActiveEditorTab("start");
                })}
              </div>
            )}

            {openMenu === m && m === "Build" && (
              <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[205px] py-1">
                {renderMenuItem("Build", "Ctrl+F9", () => void runBuild(false), running)}
                {renderMenuItem("Run", "Ctrl+F10", () => void runBuild(true), running)}
                {renderMenuItem("Build and run", "F9", () => void runBuild(true), running)}
                {renderMenuItem("Rebuild", "Ctrl+F11", () => void runBuild(false), running)}
              </div>
            )}

            {openMenu === m && m === "View" && (
              <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[180px] py-1">
                {renderMenuItem(
                  `${showMgmt ? "✓ " : ""}Manager`,
                  "Shift+F2",
                  () => {
                    setShowMgmt((v) => !v);
                    setOpenMenu(null);
                  }
                )}
                {renderMenuItem(
                  `${showLogs ? "✓ " : ""}Logs`,
                  "F2",
                  () => {
                    setShowLogs((v) => !v);
                    setOpenMenu(null);
                  }
                )}
              </div>
            )}

            {openMenu === m && m !== "File" && m !== "Build" && m !== "View" && (
              <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[180px] py-1">
                <div className="px-3 py-1 text-[11px] text-[#555555]">
                  Code::Blocks 20.03（{m}）
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 2 Authentic Compact Toolbars (Main + Compiler) */}
      <div className="apcs-cb-toolbar flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 py-[3px] text-[11px] select-none">
        {/* Main toolbar icons */}
        <div className="flex items-center gap-0.5 pr-2 border-r border-[#c0c0c0]">
          <button
            type="button"
            title="New empty file (Ctrl+Shift+N)"
            onClick={() => {
              setCode("");
              setIsSavedOnce(false);
              setFileName("untitled.cpp");
              setActiveEditorTab("file");
            }}
            className="h-6 w-6 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5]"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M3 1h7l3 3v11H3z" fill="#fff" stroke="#666" />
              <path d="M10 1v3h3" fill="#ddd" stroke="#666" />
            </svg>
          </button>
          <button
            type="button"
            title="Save file (Ctrl+S)"
            onClick={() => {
              if (!isSavedOnce) {
                setSaveNameDraft(fileName === "untitled.cpp" ? "p1.cpp" : fileName);
                setSaveErr(null);
                setSaveDialogOpen(true);
              } else {
                saveCurrent(fileName, false);
              }
            }}
            className="h-6 w-6 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5]"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true">
              <rect x="2" y="2" width="12" height="12" rx="1" fill="#4b79b8" stroke="#2c4e7e" />
              <rect x="4.5" y="2" width="7" height="5" fill="#e5e5e5" />
              <rect x="5" y="9.5" width="6" height="4.5" fill="#fff" />
            </svg>
          </button>
          <button
            type="button"
            title="Open backup folder file"
            onClick={() => setShowMgmt(true)}
            className="h-6 w-6 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5]"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M1 3h5l2 2h7v8H1z" fill="#f0c858" stroke="#997319" />
            </svg>
          </button>
          <span className="mx-1 h-4 w-[1px] bg-[#c8c8c8]" />
          <span className="h-6 w-5 flex items-center justify-center text-[#777777] text-[12px]" title="Undo">
            ↶
          </span>
          <span className="h-6 w-5 flex items-center justify-center text-[#777777] text-[12px]" title="Redo">
            ↷
          </span>
        </div>

        {/* Iconic Compiler Toolbar */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={running}
            title="Build (Ctrl+F9)"
            onClick={() => void runBuild(false)}
            className="h-6 w-7 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5] disabled:opacity-50"
          >
            <GearSvg />
          </button>
          <button
            type="button"
            disabled={running}
            title="Run (Ctrl+F10)"
            onClick={() => void runBuild(true)}
            className="h-6 w-7 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5] disabled:opacity-50"
          >
            <PlayTriSvg />
          </button>
          <button
            type="button"
            disabled={running}
            title="Build and run (F9)"
            aria-label="Build and run (F9)"
            onClick={() => void runBuild(true)}
            className="h-6 px-1 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5] disabled:opacity-50"
          >
            <BuildAndRunSvg />
          </button>
          <button
            type="button"
            disabled={running}
            title="Rebuild"
            onClick={() => void runBuild(false)}
            className="h-6 w-7 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5] disabled:opacity-50"
          >
            <RebuildSvg />
          </button>
          <button
            type="button"
            title="Abort"
            onClick={() => setXtermOpen(false)}
            className="h-6 w-6 flex items-center justify-center rounded-[2px] border border-transparent hover:border-[#9eb8d4] hover:bg-[#dce8f5]"
          >
            <AbortSvg />
          </button>

          <span className="ml-2 mr-1 text-[11px] text-[#333333] hidden sm:inline">
            Build target:
          </span>
          <select
            aria-label="Build target"
            value={buildTarget}
            onChange={(e) => setBuildTarget(e.target.value)}
            className="h-5 border border-[#b0b0b0] bg-white px-1.5 text-[11px] text-[#111111]"
          >
            <option value="Debug">Debug</option>
            <option value="Release">Release</option>
          </select>

          {running && (
            <span className="ml-2 text-[11px] font-bold text-[#0055aa]">
              Compiling...
            </span>
          )}
        </div>
      </div>

      {/* Main Workspace: Management sidebar + Editor pane */}
      <div className="flex-1 flex min-h-[270px] bg-[#efefef] min-w-0">
        {showMgmt && (
          <aside className="hidden md:flex flex-col w-[212px] shrink-0 bg-[#f2f2f2] border-r border-[#b5b5b5]">
            <div className="flex items-center justify-between bg-[#d9d9d9] border-b border-[#b5b5b5] px-2 py-[2px] text-[11px] font-medium text-[#222222]">
              <span>Management</span>
              <button
                type="button"
                onClick={() => setShowMgmt(false)}
                aria-label="隱藏 Management"
                className="hover:bg-[#c0c0c0] px-0.5 rounded-sm"
              >
                ×
              </button>
            </div>
            <div className="flex items-center bg-[#e5e5e5] border-b border-[#c0c0c0] text-[10px]">
              {MGMT_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveMgmtTab(tab)}
                  className={`px-1.5 py-[3px] border-r border-[#cccccc] ${
                    activeMgmtTab === tab
                      ? "bg-white text-[#111111] font-medium"
                      : "text-[#444444] hover:bg-[#dadada]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex-1 bg-white overflow-y-auto p-1.5 text-[11px] text-[#111111] font-sans">
              <div className="flex items-center gap-1 font-medium px-1 py-0.5">
                <span className="text-[9px]">▾</span>
                <span className="text-[#c8961e]">■</span>
                <span>Workspace</span>
              </div>
              <div className="pl-3 space-y-0.5">
                <div className="flex items-center gap-1 px-1 py-0.5 text-[#333333]">
                  <span className="text-[9px]">▾</span>
                  <span className="text-[#d4a020]">📁</span>
                  <span>backup</span>
                </div>
                <div className="pl-4 space-y-0.5">
                  {cppFiles.length === 0 ? (
                    <div className="px-1 py-0.5 text-[10px] text-[#777777]">
                      (no .cpp files yet)
                    </div>
                  ) : (
                    cppFiles.map((f) => (
                      <button
                        key={f.name}
                        type="button"
                        onClick={() => {
                          setFileName(f.name);
                          setCode(f.content);
                          setSavedSnapshot(f.content);
                          setIsSavedOnce(true);
                          setActiveEditorTab("file");
                        }}
                        className={`w-full flex items-center gap-1.5 px-1.5 py-[2px] text-left rounded-[1px] ${
                          fileName === f.name
                            ? "bg-[#3584e4] text-white"
                            : "hover:bg-[#e8eff7] text-[#111111]"
                        }`}
                      >
                        <span className="text-[9px] font-bold px-[2px] border border-current rounded-[1px]">
                          C
                        </span>
                        <span className="truncate">{f.name}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Center Editor Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Document Tab Bar */}
          <div className="apcs-cb-tabbar flex items-end px-1 pt-1 gap-0.5 text-[11px] select-none">
            <button
              type="button"
              onClick={() => setActiveEditorTab("start")}
              className={`px-2.5 py-[3px] border border-b-0 rounded-t-[2px] ${
                activeEditorTab === "start"
                  ? "bg-white border-[#a8a8a8] text-[#111111] font-medium -mb-[1px] pb-[4px]"
                  : "bg-[#d4d4d4] border-[#b5b5b5] text-[#444444] hover:bg-[#e2e2e2]"
              }`}
            >
              Start here
            </button>
            <button
              type="button"
              onClick={() => setActiveEditorTab("file")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-[3px] border border-b-0 rounded-t-[2px] ${
                activeEditorTab === "file"
                  ? "bg-white border-[#a8a8a8] text-[#111111] font-medium -mb-[1px] pb-[4px]"
                  : "bg-[#d4d4d4] border-[#b5b5b5] text-[#444444] hover:bg-[#e2e2e2]"
              }`}
            >
              <span>
                {isDirty ? "*" : ""}
                {fileName}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveEditorTab("start");
                }}
                className="text-[11px] leading-none text-[#666666] hover:text-[#111111]"
              >
                ×
              </span>
            </button>
          </div>

          {activeEditorTab === "start" ? (
            <div className="flex-1 bg-white p-8 flex flex-col items-center justify-center gap-5 text-[#111111]">
              <div className="flex items-center gap-3">
                <CodeBlocksIconSvg className="w-12 h-12" />
                <div>
                  <div className="text-2xl font-bold tracking-tight text-[#222222]">
                    Code::Blocks
                  </div>
                  <div className="text-xs text-[#666666]">
                    Release 20.03 rev 11983 (GCC C++17)
                  </div>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-[#1a4eb5]">
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setCode("");
                      setIsSavedOnce(false);
                      setFileName("untitled.cpp");
                      setActiveEditorTab("file");
                    }}
                    className="hover:underline"
                  >
                    Create a new empty file (Ctrl+Shift+N)
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveEditorTab("file")}
                    className="hover:underline"
                  >
                    Return to {fileName}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex overflow-hidden relative min-h-[250px]">
              {/* Line-number gutter */}
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="w-[42px] shrink-0 overflow-hidden bg-[#e8e8e8] border-r border-[#d0d0d0] text-right pr-2 pt-2 font-mono text-[13px] leading-[20px] text-[#666666] select-none tabular-nums"
              >
                {Array.from({ length: Math.max(lineCount, 20) }, (_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              {/* Fold margin */}
              <div className="w-[10px] shrink-0 bg-[#f5f5f5] border-r border-[#e2e2e2]" />
              {/* Overlay syntax-highlighted C++ editor */}
              <div className="relative flex-1 bg-white overflow-hidden">
                <pre
                  ref={highlightRef}
                  aria-hidden="true"
                  className="apcs-code-overlay-editor pointer-events-none absolute inset-0 m-0 overflow-hidden p-2"
                >
                  {highlightedNodes}
                  {"\n"}
                </pre>
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    updateCaret(e.currentTarget);
                  }}
                  onScroll={syncScroll}
                  onClick={(e) => updateCaret(e.currentTarget)}
                  onKeyUp={(e) => updateCaret(e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === "F9") {
                      e.preventDefault();
                      void runBuild(true);
                    } else if (e.key === "F10") {
                      e.preventDefault();
                      void runBuild(true);
                    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                      e.preventDefault();
                      if (!isSavedOnce) {
                        setSaveNameDraft(fileName === "untitled.cpp" ? "p1.cpp" : fileName);
                        setSaveErr(null);
                        setSaveDialogOpen(true);
                      } else {
                        saveCurrent(fileName, false);
                      }
                    } else if (e.key === "Tab") {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const s = el.selectionStart;
                      const end = el.selectionEnd;
                      const next = code.slice(0, s) + "    " + code.slice(end);
                      setCode(next);
                      window.setTimeout(() => {
                        el.selectionStart = el.selectionEnd = s + 4;
                        const p = getCaretLineCol(next, s + 4);
                        setCaret({ line: p.line, col: p.col + 1 });
                      }, 0);
                    }
                  }}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  aria-label="Code::Blocks C++ 編輯器"
                  className="apcs-code-overlay-editor apcs-code-overlay-textarea absolute inset-0 h-full w-full overflow-auto p-2"
                />
                {!code && (
                  <div className="pointer-events-none absolute left-2 top-2 text-[12px] font-mono text-[#a3a3a3]">
                    // 輸入 C++ 程式碼（按 F9 Build and run，會自動存進 backup）
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Logs & others pane */}
      {showLogs && (
        <div className="border-t border-[#a8a8a8] bg-[#efefef] flex flex-col">
          <div className="flex items-center justify-between bg-[#d9d9d9] border-b border-[#b5b5b5] px-2 py-[2px] text-[11px] text-[#222222]">
            <span className="font-medium">Logs &amp; others</span>
            <button
              type="button"
              onClick={() => setShowLogs(false)}
              aria-label="隱藏 Logs"
              className="hover:bg-[#c0c0c0] px-1 rounded-sm"
            >
              ×
            </button>
          </div>
          <div className="flex items-center overflow-x-auto bg-[#e5e5e5] border-b border-[#c0c0c0] text-[10px] select-none">
            {LOG_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveLogTab(tab)}
                className={`px-2 py-[3px] border-r border-[#cccccc] whitespace-nowrap ${
                  activeLogTab === tab
                    ? "bg-white text-[#111111] font-medium"
                    : "text-[#444444] hover:bg-[#dadada]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] bg-white">
            <div className="h-[96px] overflow-y-auto text-[11px] font-mono">
              {activeLogTab === "Build messages" ? (
                <table className="w-full text-left border-collapse text-[11px] font-sans">
                  <thead className="bg-[#f0f0f0] border-b border-[#cccccc] text-[#222222]">
                    <tr>
                      <th className="px-2 py-0.5 border-r border-[#d5d5d5] w-[100px]">File</th>
                      <th className="px-2 py-0.5 border-r border-[#d5d5d5] w-[52px]">Line</th>
                      <th className="px-2 py-0.5">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {buildMsgRows.map((row, idx) => (
                      <tr
                        key={idx}
                        className={`border-b border-[#eeeeee] ${
                          row.isError ? "text-[#cc0000]" : "text-[#222222]"
                        }`}
                      >
                        <td className="px-2 py-0.5 border-r border-[#f0f0f0]">{row.file}</td>
                        <td className="px-2 py-0.5 border-r border-[#f0f0f0] tabular-nums">{row.line}</td>
                        <td className="px-2 py-0.5 font-mono text-[10px]">{row.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-2 space-y-0.5 text-[11px] leading-snug text-[#222222]">
                  {buildLogLines.map((ln, idx) => (
                    <div
                      key={idx}
                      className={
                        /error/i.test(ln)
                          ? "text-[#cc0000] whitespace-pre-wrap"
                          : /0 error\(s\)|status 0/.test(ln)
                            ? "text-[#006600] whitespace-pre-wrap"
                            : "whitespace-pre-wrap"
                      }
                    >
                      {ln}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t lg:border-t-0 lg:border-l border-[#cccccc] bg-[#f6f6f6] p-1.5 flex flex-col gap-1">
              <div className="text-[10px] font-medium text-[#333333]">
                測試輸入 (stdin)：
              </div>
              <textarea
                rows={3}
                value={stdinText}
                onChange={(e) => setStdinText(e.target.value)}
                spellCheck={false}
                aria-label="C++ 測試輸入"
                className="flex-1 w-full resize-none border border-[#b5b5b5] bg-white p-1 font-mono text-[11px] text-[#111111] focus:outline-none focus:border-[#3584e4]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Code::Blocks Bottom Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#ececec] border-t border-[#c0c0c0] px-2 h-[22px] text-[10px] text-[#222222] select-none">
        <span className="truncate font-mono">
          /home/user/Desktop/backup/{fileName}
        </span>
        <div className="hidden sm:flex items-center gap-3 tabular-nums shrink-0">
          <span>C/C++</span>
          <span>UTF-8</span>
          <span>LF</span>
          <span>
            Line {caret.line}, Col {caret.col}
          </span>
          <span>Insert</span>
          <span>Read/Write</span>
          <span>default</span>
        </div>
      </div>

      {/* Floating authentic black xterm Console window on Build and run (F9) */}
      {xtermOpen && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/35 p-3"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") {
              setXtermOpen(false);
            }
          }}
        >
          <div className="w-full max-w-[600px] border border-[#555555] shadow-2xl overflow-hidden flex flex-col">
            <div className="apcs-xfce-titlebar flex items-center justify-between px-2.5 py-1 text-[11px]">
              <span className="truncate font-mono">{xtermBinPath}</span>
              <button
                type="button"
                onClick={() => setXtermOpen(false)}
                aria-label="關閉執行終端機"
                className="p-0.5 hover:bg-[#c9302c] rounded-sm"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="apcs-xterm min-h-[240px] max-h-[340px] overflow-y-auto p-3 font-mono text-[13px] leading-[19px]">
              <pre className="m-0 whitespace-pre-wrap">{xtermStdout || ""}</pre>
              {xtermStderr && (
                <pre className="m-0 mt-1 whitespace-pre-wrap text-[#ff8080]">
                  {xtermStderr}
                </pre>
              )}
              <pre className="m-0 mt-4 whitespace-pre-wrap text-[#e0e0e0]">
                {xtermFooter}
              </pre>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1c1c1c] border-t border-[#333333] px-2.5 py-1.5 text-[11px] text-[#e0e0e0]">
              <span className="text-[10px] text-[#aaaaaa]">
                修改右下角 stdin 後可按「重跑」測試另一組輸入
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runBuild(true)}
                  className="px-2.5 py-0.5 bg-[#333333] hover:bg-[#4a4a4a] border border-[#555555] text-white text-[11px]"
                >
                  以新輸入重跑 (F10)
                </button>
                <button
                  type="button"
                  onClick={() => setXtermOpen(false)}
                  className="px-2.5 py-0.5 bg-[#2a2a2a] hover:bg-[#444444] border border-[#555555] text-white text-[11px]"
                >
                  關閉
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save As Dialog */}
      {saveDialogOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm border border-[#707070] bg-[#f4f4f4] shadow-2xl overflow-hidden text-[#111111]">
            <div className="apcs-xfce-titlebar flex items-center justify-between px-2.5 py-1 text-[11px]">
              <span>Save file — /home/user/Desktop/backup</span>
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                aria-label="關閉存檔對話框"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="p-3.5 space-y-2.5 text-[12px]">
              <p className="text-[11px] text-[#444444]">
                檔名請使用純英文（例如 <code>p1.cpp</code>），不可包含中文或全形字元。
              </p>
              <label className="flex items-center gap-2">
                <span className="shrink-0 font-medium">Name:</span>
                <input
                  type="text"
                  value={saveNameDraft}
                  onChange={(e) => setSaveNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (saveCurrent(saveNameDraft, false)) {
                        setSaveDialogOpen(false);
                      }
                    }
                  }}
                  className="apcs-win-input flex-1 px-2 py-1 font-mono text-[12px]"
                />
              </label>
              {saveErr && (
                <div className="text-[11px] font-bold text-[#c9302c]">{saveErr}</div>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSaveDialogOpen(false)}
                  className="apcs-win-btn px-3 py-1 text-[12px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (saveCurrent(saveNameDraft, false)) {
                      setSaveDialogOpen(false);
                    }
                  }}
                  className="apcs-win-btn px-4 py-1 text-[12px] font-bold"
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
