"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Square, X } from "lucide-react";
import { highlightPythonIdle } from "./syntax-highlight";
import { getCaretLineCol, IdleIconSvg, type VirtualFile } from "./sim-types";

interface IdleSimWindowProps {
  files: VirtualFile[];
  sampleTrigger?: number;
  onSaveFile: (file: VirtualFile) => void;
  onRanCode?: () => void;
  onMinimize?: () => void;
  onClose?: () => void;
}

type IdleMenuKey =
  | "ed_file"
  | "ed_edit"
  | "ed_format"
  | "ed_run"
  | "ed_options"
  | "ed_window"
  | "ed_help"
  | "sh_file"
  | "sh_edit"
  | "sh_shell"
  | "sh_debug"
  | "sh_options"
  | "sh_window"
  | "sh_help"
  | null;

const DEFAULT_PY_STARTER = `n = int(input())
scores = list(map(int, input().split()))
scores.sort()
print(*scores)
`;

const INITIAL_SHELL_LOG: Array<{
  kind: "banner" | "prompt" | "out" | "err" | "sys";
  text: string;
}> = [
  {
    kind: "banner",
    text: "Python 3.10.12 (main, Nov 20 2023, 15:14:05) [GCC 11.4.0] on linux\nType \"help\", \"copyright\", \"credits\" or \"license()\" for more information.",
  },
  { kind: "prompt", text: ">>> " },
];

export function IdleSimWindow({
  files,
  sampleTrigger = 0,
  onSaveFile,
  onRanCode,
  onMinimize,
  onClose,
}: IdleSimWindowProps) {
  const [fileName, setFileName] = useState("p1.py");
  const [code, setCode] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [isSavedOnce, setIsSavedOnce] = useState(false);
  const [stdinText, setStdinText] = useState("5\n80 40 70 60 90\n");
  const [shellLog, setShellLog] = useState(INITIAL_SHELL_LOG);
  const [running, setRunning] = useState(false);

  // Authentic dual-window mobile toggle
  const [mobilePane, setMobilePane] = useState<"editor" | "shell">("editor");
  const [openMenu, setOpenMenu] = useState<IdleMenuKey>(null);

  // Dialogs
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [pendingRunAfterSave, setPendingRunAfterSave] = useState(false);
  const [saveNameDraft, setSaveNameDraft] = useState("p1.py");
  const [saveErr, setSaveErr] = useState<string | null>(null);
  const [unsavedPromptOpen, setUnsavedPromptOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Caret line/col & scroll sync
  const [edCaret, setEdCaret] = useState({ line: 1, col: 0 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const shellScrollRef = useRef<HTMLDivElement>(null);
  const lastSampleRef = useRef(sampleTrigger);
  const menuRootRef = useRef<HTMLDivElement>(null);

  const isDirty = !isSavedOnce || code !== savedSnapshot;
  const pyFiles = files.filter((f) => f.folder === "backup" && f.name.endsWith(".py"));
  const highlightedNodes = useMemo(() => highlightPythonIdle(code), [code]);

  useEffect(() => {
    if (sampleTrigger > lastSampleRef.current) {
      lastSampleRef.current = sampleTrigger;
      setCode(DEFAULT_PY_STARTER);
      setEdCaret({ line: 1, col: 0 });
      setMobilePane("editor");
      setStatusNotice("已載入排序練習範例（按 Run → Run Module 或 F5 執行）");
      window.setTimeout(() => setStatusNotice(null), 3000);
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

  useEffect(() => {
    if (shellScrollRef.current) {
      shellScrollRef.current.scrollTop = shellScrollRef.current.scrollHeight;
    }
  }, [shellLog]);

  function syncScroll() {
    if (!textareaRef.current || !highlightRef.current) return;
    highlightRef.current.scrollTop = textareaRef.current.scrollTop;
    highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
  }

  function updateCaretFromEl(el: HTMLTextAreaElement) {
    setEdCaret(getCaretLineCol(el.value, el.selectionStart));
  }

  function commitSave(targetName: string, runAfter: boolean) {
    const clean = targetName.trim();
    if (!clean) {
      setSaveErr("請輸入檔名。");
      return;
    }
    if (/[^\x00-\x7F]/.test(clean)) {
      setSaveErr("APCS 規定檔名不可含中文或全形字元，請改用英文（如 p1.py）。");
      return;
    }
    const normalized = clean.endsWith(".py") ? clean : `${clean}.py`;
    setSaveErr(null);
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
    setStatusNotice(`Saved: /home/user/Desktop/backup/${normalized}`);
    window.setTimeout(() => setStatusNotice(null), 2600);
    if (runAfter) {
      void executePython(normalized, code);
    }
  }

  async function executePython(activeName: string, activeCode: string) {
    setOpenMenu(null);
    setMobilePane("shell");
    if (!activeCode.trim()) {
      setShellLog((prev) => [
        ...prev,
        { kind: "err", text: "SyntaxError: source file is empty" },
        { kind: "prompt", text: ">>> " },
      ]);
      return;
    }
    setRunning(true);
    setShellLog((prev) => [
      ...prev,
      {
        kind: "sys",
        text: `=== RESTART: /home/user/Desktop/backup/${activeName} ===`,
      },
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
        setShellLog((prev) => [
          ...prev,
          { kind: "err", text: data.error || "Execution failed" },
          { kind: "prompt", text: ">>> " },
        ]);
        return;
      }
      if (data.compileError) {
        setShellLog((prev) => [
          ...prev,
          { kind: "err", text: String(data.compileError) },
          { kind: "prompt", text: ">>> " },
        ]);
        return;
      }
      const r = data.results?.[0];
      if (!r) return;
      const nextEntries: Array<{ kind: "out" | "err" | "prompt"; text: string }> = [];
      if (r.stdout) {
        nextEntries.push({ kind: "out", text: r.stdout.replace(/\n$/, "") });
      }
      if (r.stderr) {
        nextEntries.push({ kind: "err", text: r.stderr.replace(/\n$/, "") });
      }
      nextEntries.push({ kind: "prompt", text: ">>> " });
      setShellLog((prev) => [...prev, ...nextEntries]);
      onRanCode?.();
    } catch {
      setShellLog((prev) => [
        ...prev,
        { kind: "err", text: "Connection error while running Python." },
        { kind: "prompt", text: ">>> " },
      ]);
    } finally {
      setRunning(false);
    }
  }

  function handleRunModule() {
    setOpenMenu(null);
    if (isDirty) {
      setUnsavedPromptOpen(true);
      return;
    }
    void executePython(fileName, code);
  }

  function handleSaveMenu() {
    setOpenMenu(null);
    if (!isSavedOnce) {
      setSaveNameDraft(fileName === "untitled" ? "p1.py" : fileName);
      setSaveErr(null);
      setPendingRunAfterSave(false);
      setSaveDialogOpen(true);
    } else {
      commitSave(fileName, false);
    }
  }

  function handleNewFile() {
    setOpenMenu(null);
    setCode("");
    setSavedSnapshot("");
    setIsSavedOnce(false);
    setFileName("untitled");
    setEdCaret({ line: 1, col: 0 });
    setMobilePane("editor");
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  }

  function renderDropdownItem(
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
        className="w-full flex items-center justify-between gap-5 px-3 py-1 text-left text-[11px] hover:bg-[#3584e4] hover:text-white disabled:text-[#888888] disabled:hover:bg-transparent disabled:hover:text-[#888888]"
      >
        <span className="whitespace-nowrap">{label}</span>
        {shortcut && <span className="text-[10px] opacity-75 whitespace-nowrap">{shortcut}</span>}
      </button>
    );
  }

  const editorMenus: Array<{ id: Exclude<IdleMenuKey, null>; label: string }> = [
    { id: "ed_file", label: "File" },
    { id: "ed_edit", label: "Edit" },
    { id: "ed_format", label: "Format" },
    { id: "ed_run", label: "Run" },
    { id: "ed_options", label: "Options" },
    { id: "ed_window", label: "Window" },
    { id: "ed_help", label: "Help" },
  ];

  const shellMenus: Array<{ id: Exclude<IdleMenuKey, null>; label: string }> = [
    { id: "sh_file", label: "File" },
    { id: "sh_edit", label: "Edit" },
    { id: "sh_shell", label: "Shell" },
    { id: "sh_debug", label: "Debug" },
    { id: "sh_options", label: "Options" },
    { id: "sh_window", label: "Window" },
    { id: "sh_help", label: "Help" },
  ];

  const editorTitle = isSavedOnce
    ? `${isDirty ? `*${fileName}*` : fileName} - /home/user/Desktop/backup/${fileName} (3.10.12)`
    : `${code ? "*" : ""}${fileName} (3.10.12)`;

  return (
    <div
      ref={menuRootRef}
      className="apcs-linux-desktop flex-1 flex flex-col p-1.5 sm:p-2 gap-1.5 relative min-h-[620px]"
    >
      {/* Mobile / narrow viewport window switcher */}
      <div className="flex lg:hidden items-center gap-1 text-[11px]">
        <button
          type="button"
          onClick={() => setMobilePane("editor")}
          className={`px-2.5 py-1 rounded-sm ${
            mobilePane === "editor"
              ? "bg-[#363636] text-white font-bold"
              : "bg-[#1a1a1a] text-[#cccccc]"
          }`}
        >
          {fileName} (Editor)
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("shell")}
          className={`px-2.5 py-1 rounded-sm ${
            mobilePane === "shell"
              ? "bg-[#363636] text-white font-bold"
              : "bg-[#1a1a1a] text-[#cccccc]"
          }`}
        >
          IDLE Shell 3.10.12
        </button>
      </div>

      {/* Dual authentic Tkinter windows on black Linux desktop */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-2 min-h-[580px]">
        {/* Window A: IDLE Python Script Editor */}
        <section
          aria-label="IDLE Editor"
          className={`apcs-sim-surface rounded-[2px] border border-[#555555] shadow-2xl overflow-hidden flex-col min-w-0 ${
            mobilePane === "editor" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Linux XFCE Titlebar */}
          <div className="apcs-xfce-titlebar flex items-center justify-between gap-2 px-2 py-[3px] text-[11px] select-none">
            <div className="flex items-center gap-1.5 min-w-0">
              <IdleIconSvg className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate font-medium">{editorTitle}</span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              {onMinimize && (
                <button
                  type="button"
                  onClick={onMinimize}
                  title="最小化到桌面"
                  aria-label="最小化 IDLE"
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
                  aria-label="關閉 IDLE"
                  className="p-0.5 hover:bg-[#c9302c] rounded-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Authentic Tkinter Menubar */}
          <div className="apcs-tk-menubar flex items-center flex-wrap px-1 py-[1px] text-[11px] relative select-none">
            {editorMenus.map((m) => (
              <div key={m.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === m.id ? null : m.id)}
                  className={`px-2 py-[2px] text-[11px] ${
                    openMenu === m.id
                      ? "bg-[#3584e4] text-white"
                      : "hover:bg-[#d6d6d6] text-[#111111]"
                  }`}
                >
                  {m.label}
                </button>

                {openMenu === m.id && m.id === "ed_file" && (
                  <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[200px] py-1">
                    {renderDropdownItem("New File", "Ctrl+N", handleNewFile)}
                    <div className="my-1 border-t border-[#d0d0d0]" />
                    {pyFiles.length === 0 ? (
                      <div className="px-3 py-1 text-[10px] text-[#777777]">
                        backup 中尚無 .py 檔
                      </div>
                    ) : (
                      pyFiles.map((f) =>
                        renderDropdownItem(`Open: ${f.name}`, null, () => {
                          setFileName(f.name);
                          setCode(f.content);
                          setSavedSnapshot(f.content);
                          setIsSavedOnce(true);
                          setOpenMenu(null);
                        })
                      )
                    )}
                    <div className="my-1 border-t border-[#d0d0d0]" />
                    {renderDropdownItem("Save", "Ctrl+S", handleSaveMenu)}
                    {renderDropdownItem("Save As...", "Ctrl+Shift+S", () => {
                      setOpenMenu(null);
                      setSaveNameDraft(fileName === "untitled" ? "p1.py" : fileName);
                      setSaveErr(null);
                      setPendingRunAfterSave(false);
                      setSaveDialogOpen(true);
                    })}
                    <div className="my-1 border-t border-[#d0d0d0]" />
                    {renderDropdownItem("Close", "Ctrl+W", () => {
                      setOpenMenu(null);
                      onClose?.();
                    })}
                  </div>
                )}

                {openMenu === m.id && m.id === "ed_edit" && (
                  <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[170px] py-1">
                    {renderDropdownItem("Select All", "Ctrl+A", () => {
                      setOpenMenu(null);
                      textareaRef.current?.select();
                    })}
                    {renderDropdownItem("Clear Editor", null, () => {
                      setOpenMenu(null);
                      setCode("");
                      setEdCaret({ line: 1, col: 0 });
                    })}
                  </div>
                )}

                {openMenu === m.id && m.id === "ed_format" && (
                  <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[190px] py-1">
                    {renderDropdownItem("Indent Region", "Ctrl+]", () => {
                      setOpenMenu(null);
                      setCode((prev) =>
                        prev
                          .split("\n")
                          .map((l) => `    ${l}`)
                          .join("\n")
                      );
                    })}
                    {renderDropdownItem("Comment Out Region", "Alt+3", () => {
                      setOpenMenu(null);
                      setCode((prev) =>
                        prev
                          .split("\n")
                          .map((l) => (l ? `#${l}` : l))
                          .join("\n")
                      );
                    })}
                  </div>
                )}

                {openMenu === m.id && m.id === "ed_run" && (
                  <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[185px] py-1">
                    {renderDropdownItem("Run Module", "F5", handleRunModule, running)}
                    {renderDropdownItem("Check Module", "Alt+X", handleRunModule, running)}
                  </div>
                )}

                {openMenu === m.id &&
                  (m.id === "ed_options" || m.id === "ed_window" || m.id === "ed_help") && (
                    <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[200px] py-1">
                      <div className="px-3 py-1 text-[11px] text-[#444444]">
                        {m.id === "ed_options"
                          ? "IDLE Classic Theme · 4 spaces"
                          : m.id === "ed_window"
                            ? "IDLE Shell 3.10.12 (已開啟)"
                            : "Python 3.10.12 IDLE Simulator"}
                      </div>
                    </div>
                  )}
              </div>
            ))}
          </div>

          {/* White IDLE editor canvas with synchronized syntax highlighting overlay */}
          <div className="relative flex-1 bg-white min-h-[430px] overflow-hidden">
            <pre
              ref={highlightRef}
              aria-hidden="true"
              className="apcs-code-overlay-editor pointer-events-none absolute inset-0 m-0 overflow-hidden p-2.5"
            >
              {highlightedNodes}
              {"\n"}
            </pre>
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                updateCaretFromEl(e.currentTarget);
              }}
              onScroll={syncScroll}
              onClick={(e) => updateCaretFromEl(e.currentTarget)}
              onKeyUp={(e) => updateCaretFromEl(e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "F5") {
                  e.preventDefault();
                  handleRunModule();
                } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                  e.preventDefault();
                  handleSaveMenu();
                } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
                  e.preventDefault();
                  handleNewFile();
                } else if (e.key === "Tab") {
                  e.preventDefault();
                  const el = e.currentTarget;
                  const s = el.selectionStart;
                  const end = el.selectionEnd;
                  const next = code.slice(0, s) + "    " + code.slice(end);
                  setCode(next);
                  window.setTimeout(() => {
                    el.selectionStart = el.selectionEnd = s + 4;
                    setEdCaret(getCaretLineCol(next, s + 4));
                  }, 0);
                }
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-label="Python IDLE 程式碼編輯器"
              className="apcs-code-overlay-editor apcs-code-overlay-textarea absolute inset-0 h-full w-full overflow-auto p-2.5"
            />
            {!code && (
              <div className="pointer-events-none absolute left-2.5 top-2.5 text-[12px] font-code text-[#a3a3a3]">
                # 在此輸入 Python 程式碼（Run → Run Module 或按 F5 執行）
              </div>
            )}
          </div>

          {/* Tkinter Status Bar */}
          <div className="flex items-center justify-between gap-2 bg-[#ececec] border-t border-[#c0c0c0] px-2.5 h-[22px] text-[11px] text-[#222222] select-none">
            <span className="truncate text-[10px] text-[#444444]">
              {statusNotice || (isDirty ? "未存檔（按 Ctrl+S 存至 backup）" : "")}
            </span>
            <span className="tabular-nums shrink-0 font-mono text-[11px]">
              Ln: {edCaret.line}&nbsp;&nbsp;Col: {edCaret.col}
            </span>
          </div>
        </section>

        {/* Window B: IDLE Shell 3.10.12 */}
        <section
          aria-label="IDLE Shell"
          className={`apcs-sim-surface rounded-[2px] border border-[#555555] shadow-2xl overflow-hidden flex-col min-w-0 ${
            mobilePane === "shell" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Linux XFCE Titlebar */}
          <div className="apcs-xfce-titlebar flex items-center justify-between gap-2 px-2 py-[3px] text-[11px] select-none">
            <div className="flex items-center gap-1.5 min-w-0">
              <IdleIconSvg className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate font-medium">IDLE Shell 3.10.12</span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              {onMinimize && (
                <button
                  type="button"
                  onClick={onMinimize}
                  title="最小化到桌面"
                  aria-label="最小化 IDLE Shell"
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
                  aria-label="關閉 IDLE Shell"
                  className="p-0.5 hover:bg-[#c9302c] rounded-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Authentic IDLE Shell Menubar */}
          <div className="apcs-tk-menubar flex items-center flex-wrap px-1 py-[1px] text-[11px] relative select-none">
            {shellMenus.map((m) => (
              <div key={m.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === m.id ? null : m.id)}
                  className={`px-2 py-[2px] text-[11px] ${
                    openMenu === m.id
                      ? "bg-[#3584e4] text-white"
                      : "hover:bg-[#d6d6d6] text-[#111111]"
                  }`}
                >
                  {m.label}
                </button>

                {openMenu === m.id && m.id === "sh_file" && (
                  <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[180px] py-1">
                    {renderDropdownItem("New File", "Ctrl+N", handleNewFile)}
                    {pyFiles.length > 0 && (
                      <>
                        <div className="my-1 border-t border-[#d0d0d0]" />
                        {pyFiles.map((f) =>
                          renderDropdownItem(`Open: ${f.name}`, null, () => {
                            setFileName(f.name);
                            setCode(f.content);
                            setSavedSnapshot(f.content);
                            setIsSavedOnce(true);
                            setMobilePane("editor");
                            setOpenMenu(null);
                          })
                        )}
                      </>
                    )}
                  </div>
                )}

                {openMenu === m.id && m.id === "sh_shell" && (
                  <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[190px] py-1">
                    {renderDropdownItem("Restart Shell", "Ctrl+F6", () => {
                      setOpenMenu(null);
                      setShellLog([
                        ...INITIAL_SHELL_LOG.slice(0, 1),
                        { kind: "sys", text: "=== RESTART: Shell ===" },
                        { kind: "prompt", text: ">>> " },
                      ]);
                    })}
                    {renderDropdownItem("Clear Shell", null, () => {
                      setOpenMenu(null);
                      setShellLog([{ kind: "prompt", text: ">>> " }]);
                    })}
                  </div>
                )}

                {openMenu === m.id &&
                  (m.id === "sh_edit" ||
                    m.id === "sh_debug" ||
                    m.id === "sh_options" ||
                    m.id === "sh_window" ||
                    m.id === "sh_help") && (
                    <div className="apcs-tk-dropdown absolute left-0 top-full z-40 min-w-[190px] py-1">
                      <div className="px-3 py-1 text-[11px] text-[#444444]">
                        {m.id === "sh_help"
                          ? "IDLE Shell 3.10.12（支援真實 Python 執行）"
                          : "點選 Editor 的 Run → Run Module (F5)"}
                      </div>
                    </div>
                  )}
              </div>
            ))}
          </div>

          {/* Pure white Shell canvas with authentic IDLE prompt/output colors */}
          <div
            ref={shellScrollRef}
            className="flex-1 bg-white overflow-y-auto p-2.5 min-h-[340px] max-h-[450px] font-mono text-[13px] leading-[19px]"
          >
            {shellLog.map((entry, idx) => (
              <pre
                key={idx}
                className="m-0 whitespace-pre-wrap break-words font-mono"
                style={{
                  color:
                    entry.kind === "prompt"
                      ? "#770000"
                      : entry.kind === "out" || entry.kind === "sys"
                        ? "#0000FF"
                        : entry.kind === "err"
                          ? "#FF0000"
                          : "#000000",
                }}
              >
                {entry.text}
              </pre>
            ))}
            {running && (
              <div className="text-[12px] text-[#0000FF] font-mono">
                (執行中…)
              </div>
            )}
          </div>

          {/* Subtle stdin strip below Shell for testing input() */}
          <div className="border-t border-[#c8c8c8] bg-[#f5f5f5] px-2.5 py-1.5 space-y-1">
            <div className="flex items-center justify-between text-[10px] text-[#333333]">
              <span className="font-medium">
                模擬鍵盤輸入 (stdin，供 input() 讀取)
              </span>
              <span className="text-[#666666]">先在左側編輯器寫程式再按 F5</span>
            </div>
            <textarea
              rows={2}
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              spellCheck={false}
              aria-label="Python 測試輸入"
              className="w-full resize-none border border-[#b5b5b5] bg-white px-2 py-1 font-mono text-[12px] text-[#111111] focus:outline-none focus:border-[#3584e4]"
            />
          </div>

          {/* Tkinter Shell Status Bar */}
          <div className="flex items-center justify-end bg-[#ececec] border-t border-[#c0c0c0] px-2.5 h-[22px] text-[11px] font-mono text-[#222222] select-none tabular-nums">
            Ln: {Math.max(1, shellLog.length)}&nbsp;&nbsp;Col: 4
          </div>
        </section>
      </div>

      {/* Authentic IDLE "Source Must Be Saved" Dialog */}
      {unsavedPromptOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-[300px] border border-[#707070] bg-[#ececec] shadow-2xl overflow-hidden text-[#111111]">
            <div className="apcs-xfce-titlebar px-2.5 py-1 text-[11px] font-medium">
              Save Before Run or Check
            </div>
            <div className="p-4 space-y-3 text-[12px]">
              <div className="font-bold">Source Must Be Saved</div>
              <div>OK to Save?</div>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setUnsavedPromptOpen(false);
                    setSaveNameDraft(fileName === "untitled" ? "p1.py" : fileName);
                    setSaveErr(null);
                    setPendingRunAfterSave(true);
                    setSaveDialogOpen(true);
                  }}
                  className="apcs-win-btn px-5 py-1 text-[12px] font-medium"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => setUnsavedPromptOpen(false)}
                  className="apcs-win-btn px-4 py-1 text-[12px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save As Dialog -> /home/user/Desktop/backup */}
      {saveDialogOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm border border-[#707070] bg-[#f4f4f4] shadow-2xl overflow-hidden text-[#111111]">
            <div className="apcs-xfce-titlebar flex items-center justify-between px-2.5 py-1 text-[11px]">
              <span>Save As — /home/user/Desktop/backup</span>
              <button
                type="button"
                onClick={() => {
                  setSaveDialogOpen(false);
                  setPendingRunAfterSave(false);
                }}
                aria-label="關閉存檔視窗"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="p-3.5 space-y-2.5 text-[12px]">
              <div className="text-[11px] text-[#444444]">
                路徑：<code>/home/user/Desktop/backup/</code>（請使用純英文檔名）
              </div>
              <label className="flex items-center gap-2">
                <span className="shrink-0 font-medium">Name:</span>
                <input
                  type="text"
                  value={saveNameDraft}
                  onChange={(e) => setSaveNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      commitSave(saveNameDraft, pendingRunAfterSave);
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
                  onClick={() => {
                    setSaveDialogOpen(false);
                    setPendingRunAfterSave(false);
                  }}
                  className="apcs-win-btn px-3 py-1 text-[12px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => commitSave(saveNameDraft, pendingRunAfterSave)}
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
