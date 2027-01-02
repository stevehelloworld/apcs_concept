"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  FileCode2,
  FileText,
  Folder,
  Loader2,
  Minus,
  Trash2,
  X,
} from "lucide-react";
import { CodeBlocksSimWindow } from "./CodeBlocksSimWindow";
import { IdleSimWindow } from "./IdleSimWindow";
import {
  APCS_LANG_OPTIONS,
  ApcsBrandMark,
  formatApcsClock,
  formatApcsTimeLeft,
  type ApcsUploadLang,
  type DesktopAppId,
  type PracticalProblemSim,
  type PreExecRow,
  type SimMilestoneKey,
  type VirtualFile,
} from "./sim-types";

type PracticalStage = "login" | "notice" | "workspace" | "confirm" | "finished";

const PRACTICAL_RULES = [
  "按下本頁下方「開始檢測並開始計時」按鍵後，系統即開始計時。",
  "檢測期間，如因病、因故（如廁等）需暫時離場時，須經監試人員同意，並在監試人員陪同始准離場。離場應測者經治療或處理後，如檢測尚未結束，仍可入場，但不得請求延長時間或補考。",
  "每人每節次提供一張計算紙，檢測結束後不可攜出，計算紙上請填寫應測編號。",
  "欲提前交卷者，請按下「結束作答，送出答案」按鍵，並舉手通知監試人員，待監試人員回收計算紙後方可離場。",
  "檢測結束請留在座位上，等監試人員清點完計算紙；由監試人員宣布離場才可離開。",
  "請勿觸碰隨身碟，離場不要關機或關閉檢測系統。",
  "題目下載後將自動儲存於桌面。",
  "每題均需自行上傳程式碼，程式碼可重複上傳，評分以最後上傳版本為主。",
  "作答檔案的檔名須依題目要求正確命名，檔案上傳前，請隨時將檔案存於電腦桌面的backup資料夾以作備份。",
];

interface PracticalExamDesktopProps {
  userName: string | null;
  problems: PracticalProblemSim[];
  onMilestone?: (key: SimMilestoneKey) => void;
}

export function PracticalExamDesktop({
  userName,
  problems,
  onMilestone,
}: PracticalExamDesktopProps) {
  const [stage, setStage] = useState<PracticalStage>("login");
  const [idInput, setIdInput] = useState("A123456789");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(120 * 60);
  const [clockText, setClockText] = useState("");

  // Virtual Desktop & Window manager
  const [activeApp, setActiveApp] = useState<DesktopAppId>("apcs");
  const [downloadedIdxs, setDownloadedIdxs] = useState<number[]>([]);
  const [activePdfIdx, setActivePdfIdx] = useState<number>(0);
  const [downloadDialogIdx, setDownloadDialogIdx] = useState<number | null>(null);
  const [copiedSample, setCopiedSample] = useState<string | null>(null);

  // Virtual files in /home/user/Desktop/backup
  const [files, setFiles] = useState<VirtualFile[]>([]);

  // Per-problem APCS upload state (3 columns)
  const [selectedLangs, setSelectedLangs] = useState<ApcsUploadLang[]>([
    "c",
    "c",
    "c",
  ]);
  const [uploadedCode, setUploadedCode] = useState<Array<string | null>>([
    null,
    null,
    null,
  ]);
  const [uploadedNames, setUploadedNames] = useState<Array<string | null>>([
    null,
    null,
    null,
  ]);
  const [execTabIdx, setExecTabIdx] = useState<number>(0);
  const [execRows, setExecRows] = useState<PreExecRow[]>([]);
  const [seqCounter, setSeqCounter] = useState(1);
  const [uploadingBusy, setUploadingBusy] = useState(false);

  // GTK File Chooser modal state
  const [chooserProbIdx, setChooserProbIdx] = useState<number | null>(null);
  const [chooserPickedName, setChooserPickedName] = useState<string | null>(null);
  const [chooserWarn, setChooserWarn] = useState<string | null>(null);

  useEffect(() => {
    setClockText(formatApcsClock(new Date()));
    const t = window.setInterval(() => setClockText(formatApcsClock(new Date())), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (stage !== "workspace" && stage !== "confirm") return;
    const t = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setStage("finished");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [stage]);

  function handleSaveFile(file: VirtualFile) {
    setFiles((prev) => {
      const idx = prev.findIndex(
        (f) => f.folder === file.folder && f.name === file.name
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = file;
        return copy;
      }
      return [...prev, file];
    });
    if (file.language === "python" || file.language === "cpp" || file.language === "c") {
      onMilestone?.("p_ide_save");
    }
  }

  function handleDeleteFile(name: string) {
    setFiles((prev) => prev.filter((f) => !(f.folder === "backup" && f.name === name)));
  }

  function handleDownloadProblem(idx: number) {
    setDownloadedIdxs((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    setDownloadDialogIdx(idx);
    onMilestone?.("p_download");
  }

  function openChooser(probIdx: number) {
    setChooserProbIdx(probIdx);
    setChooserPickedName(null);
    setChooserWarn(null);
  }

  async function confirmUploadFromChooser() {
    if (chooserProbIdx === null || !chooserPickedName) return;
    const picked = files.find(
      (f) => f.folder === "backup" && f.name === chooserPickedName
    );
    if (!picked) return;

    if (picked.language === "binary") {
      setChooserWarn("這不是原始碼！你選到編譯後的執行檔了，請上傳 .cpp / .py / .c / .java 檔案。");
      return;
    }
    if (/[^\x00-\x7F]/.test(picked.name)) {
      setChooserWarn("檔名不可含有中文或全形字元（APCS 規定須為純英文檔名）。");
      return;
    }

    const pIdx = chooserProbIdx;
    const langKey = selectedLangs[pIdx];
    const langMeta =
      APCS_LANG_OPTIONS.find((o) => o.key === langKey) ?? APCS_LANG_OPTIONS[0];
    const problem = problems[pIdx];

    setChooserProbIdx(null);
    setUploadedCode((prev) => {
      const next = [...prev];
      next[pIdx] = picked.content;
      return next;
    });
    setUploadedNames((prev) => {
      const next = [...prev];
      next[pIdx] = picked.name;
      return next;
    });
    setExecTabIdx(pIdx);
    onMilestone?.("p_upload");

    // Pre-execution sample verification (real /api/oj/run for python & cpp!)
    const timeStr = formatApcsClock(new Date());
    if (!langMeta.runnable || !problem) {
      setExecRows((prev) => [
        {
          seq: seqCounter,
          qNum: pIdx + 1,
          langLabel: langMeta.label,
          action: "接收檔案",
          result: "練習環境目前僅實跑 Python/C++；檔案已預覽成功",
          ok: true,
          time: timeStr,
        },
        ...prev,
      ]);
      setSeqCounter((c) => c + 1);
      return;
    }

    setUploadingBusy(true);
    try {
      const res = await fetch("/api/oj/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language: langMeta.runnable,
          code: picked.content,
          mode: "sample",
        }),
      });
      const data = await res.json();
      const newRows: PreExecRow[] = [];
      let nextSeq = seqCounter;

      if (!res.ok) {
        newRows.push({
          seq: nextSeq++,
          qNum: pIdx + 1,
          langLabel: langMeta.label,
          action: "編譯程式",
          result: data.error || "執行失敗",
          ok: false,
          time: timeStr,
        });
      } else if (data.compileError) {
        newRows.push({
          seq: nextSeq++,
          qNum: pIdx + 1,
          langLabel: langMeta.label,
          action: "編譯程式",
          result: `編譯錯誤：${String(data.compileError).slice(0, 140)}`,
          ok: false,
          time: timeStr,
        });
      } else {
        newRows.push({
          seq: nextSeq++,
          qNum: pIdx + 1,
          langLabel: langMeta.label,
          action: langMeta.runnable === "cpp" ? "編譯程式" : "語法檢查",
          result: langMeta.runnable === "cpp" ? "編譯完成" : "檢查完成",
          ok: true,
          time: timeStr,
        });
        for (const r of data.results ?? []) {
          newRows.push({
            seq: nextSeq++,
            qNum: pIdx + 1,
            langLabel: langMeta.label,
            action: `驗證第${r.index}筆範例測資`,
            result:
              r.verdict === "AC"
                ? "執行結果正確"
                : r.verdict === "WA"
                  ? "執行結果不符"
                  : r.verdict === "TLE"
                    ? "執行逾時 (TLE)"
                    : `執行錯誤 (${r.verdict})`,
            ok: r.verdict === "AC",
            time: timeStr,
          });
        }
      }
      setSeqCounter(nextSeq);
      setExecRows((prev) => [
        ...prev.filter((row) => row.qNum !== pIdx + 1),
        ...newRows,
      ]);
    } catch {
      setExecRows((prev) => [
        {
          seq: seqCounter,
          qNum: pIdx + 1,
          langLabel: langMeta.label,
          action: "驗證範例",
          result: "連線異常，請重試上傳",
          ok: false,
          time: timeStr,
        },
        ...prev,
      ]);
      setSeqCounter((c) => c + 1);
    } finally {
      setUploadingBusy(false);
    }
  }

  function handleResetPractical() {
    setStage("login");
    setRemainingSec(120 * 60);
    setActiveApp("apcs");
    setDownloadedIdxs([]);
    setSelectedLangs(["c", "c", "c"]);
    setUploadedCode([null, null, null]);
    setUploadedNames([null, null, null]);
    setExecRows([]);
    setSeqCounter(1);
  }

  const unansweredCount = [0, 1, 2].filter((i) => !uploadedCode[i]).length;
  const visibleExecRows = execRows.filter((r) => r.qNum === execTabIdx + 1);

  const chooserLangMeta =
    chooserProbIdx !== null
      ? APCS_LANG_OPTIONS.find((o) => o.key === selectedLangs[chooserProbIdx]) ??
        APCS_LANG_OPTIONS[0]
      : APCS_LANG_OPTIONS[0];
  const backupFiles = files.filter((f) => f.folder === "backup");
  const filteredBackupFiles = backupFiles.filter((f) =>
    f.name.toLowerCase().endsWith(chooserLangMeta.ext)
  );

  const StatusBar = () => (
    <div className="apcs-sim-banner flex flex-wrap items-center justify-between gap-2 border-t border-[#8eb7cf] px-3 py-1 text-[11px] font-medium">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A] inline-block" />
          隨身碟號碼:6eda0
        </span>
        <span>本機IP:10.1.1.130</span>
        <span>版本:d8225</span>
        <span>應測編號:115100101</span>
      </div>
      <div className="flex items-center gap-2 tabular-nums">
        <span>題本：初級</span>
        <span>現在時間:{clockText || "—"}</span>
      </div>
    </div>
  );

  const shortClock = clockText.split(" ")[1]?.slice(0, 5) ?? "15:20";

  // Pre-desktop Login screen (PDF p.4 top)
  if (stage === "login") {
    return (
      <div className="apcs-sim-surface rounded-md border border-[#9aa1ab] overflow-hidden shadow-lg min-h-[600px] flex flex-col justify-between">
        <div className="apcs-sim-banner flex items-center justify-between gap-3 px-4 py-2 border-b border-[#8eb7cf]">
          <ApcsBrandMark size="sm" />
          <span className="text-sm sm:text-base font-bold">大學程式設計先修檢測</span>
          <span className="w-12 hidden sm:inline-block" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (idInput.trim().length < 6) {
              setLoginError("請輸入至少 6 碼的練習用身分證號碼（如 A123456789）。");
              return;
            }
            setLoginError(null);
            onMilestone?.("p_login");
            setStage("notice");
          }}
          className="flex-1 bg-white flex flex-col items-center justify-center px-4 py-12"
        >
          <div className="w-full max-w-xs space-y-5 text-sm">
            <div className="space-y-1">
              <div>檢測科目：　程式實作</div>
              <div>題　　本：　初級</div>
              <div>開始時間：　15:20</div>
              <div>檢測時長：　120 分鐘</div>
            </div>
            <div className="space-y-1.5">
              <div>應測者姓名：{userName || "王大明"}</div>
              <div>應測編號：　115100101</div>
              <label className="flex items-center gap-1.5">
                <span className="shrink-0">身分證號碼：</span>
                <input
                  type="password"
                  value={idInput}
                  onChange={(e) => setIdInput(e.target.value)}
                  className="apcs-win-input px-2 py-0.5 text-sm flex-1 min-w-0"
                />
              </label>
              <p className="text-[11px] text-[#64748b]">
                進入後會模擬真實 Linux 桌面、題目 PDF、backup 資料夾、IDLE 與 Code::Blocks。
              </p>
              {loginError && (
                <p className="text-xs font-bold text-[#dc2626]">{loginError}</p>
              )}
            </div>
            <div className="text-center">
              <button type="submit" className="apcs-win-btn px-5 py-1.5 text-sm font-medium">
                資料確認無誤
              </button>
            </div>
          </div>
        </form>

        <StatusBar />
      </div>
    );
  }

  return (
    <div className="apcs-linux-desktop rounded-md border border-white/25 overflow-hidden shadow-2xl flex flex-col min-h-[640px]">
      {/* Desktop Area: Left Icon Rail + Active Window */}
      <div className="flex-1 flex flex-col md:flex-row gap-3 p-2.5 sm:p-3.5 relative min-h-[590px]">
        {/* Authentic Linux Desktop Icons (PDF p.6) */}
        <div className="flex md:flex-col flex-wrap gap-2 md:w-[92px] shrink-0">
          <div className="hidden md:flex flex-col items-center gap-1 p-1.5 rounded text-[11px] text-[#cbd5e1] opacity-70 select-none">
            <Trash2 className="h-7 w-7 text-[#94a3b8]" />
            <span>Trash</span>
          </div>

          <button
            type="button"
            onClick={() => setActiveApp("backup")}
            className={`flex flex-col items-center gap-1 p-1.5 rounded text-[11px] transition-colors ${
              activeApp === "backup" ? "bg-white/15 text-white" : "text-[#e2e8f0] hover:bg-white/10"
            }`}
          >
            <Folder className="h-7 w-7 text-[#eab308] fill-[#eab308]/30" />
            <span>backup ({backupFiles.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("apcs")}
            className={`flex flex-col items-center gap-1 p-1.5 rounded text-[11px] transition-colors ${
              activeApp === "apcs" ? "bg-white/15 text-white" : "text-[#e2e8f0] hover:bg-white/10"
            }`}
          >
            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-black text-[#1e6f50]">
              APCS
            </span>
            <span>APCS</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("idle")}
            className={`flex flex-col items-center gap-1 p-1.5 rounded text-[11px] transition-colors ${
              activeApp === "idle" ? "bg-white/15 text-white" : "text-[#e2e8f0] hover:bg-white/10"
            }`}
          >
            <FileCode2 className="h-7 w-7 text-[#ffd43b]" />
            <span>IDLE</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("codeblocks")}
            className={`flex flex-col items-center gap-1 p-1.5 rounded text-[11px] transition-colors ${
              activeApp === "codeblocks"
                ? "bg-white/15 text-white"
                : "text-[#e2e8f0] hover:bg-white/10"
            }`}
          >
            <span className="grid grid-cols-2 gap-[2px] w-6 h-6" aria-hidden="true">
              <span className="bg-[#e11d48] rounded-[1px]" />
              <span className="bg-[#22c55e] rounded-[1px]" />
              <span className="bg-[#eab308] rounded-[1px]" />
              <span className="bg-[#3b82f6] rounded-[1px]" />
            </span>
            <span>CodeBlocks</span>
          </button>

          {downloadedIdxs.map((idx) => (
            <button
              key={`pdf-${idx}`}
              type="button"
              onClick={() => {
                setActivePdfIdx(idx);
                setActiveApp("pdf");
              }}
              className={`flex flex-col items-center gap-1 p-1.5 rounded text-[11px] transition-colors ${
                activeApp === "pdf" && activePdfIdx === idx
                  ? "bg-white/15 text-white"
                  : "text-[#e2e8f0] hover:bg-white/10"
              }`}
            >
              <FileText className="h-7 w-7 text-[#f87171]" />
              <span className="text-center leading-tight">程式實作題{idx + 1}.pdf</span>
            </button>
          ))}
        </div>

        {/* Active Window Canvas */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* APCS Window */}
          {activeApp === "apcs" && (
            <div className="apcs-sim-surface rounded border border-[#64748b] overflow-hidden shadow-2xl flex-1 flex flex-col justify-between relative">
              {/* Linux window chrome */}
              <div className="flex items-center justify-between bg-[#1e242c] px-3 py-1 text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white px-1 text-[9px] font-black text-[#1e6f50]">
                    APCS
                  </span>
                  <span className="font-medium">APCS</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveApp("idle")}
                  title="縮至工作列並開啟 IDLE"
                  className="rounded p-0.5 hover:bg-white/15"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
              </div>

              {stage === "notice" && (
                <div className="flex-1 bg-white flex flex-col items-center justify-between px-4 py-8">
                  <div className="w-full max-w-2xl space-y-4">
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
                      <ApcsBrandMark />
                      <div>
                        <div className="text-xl sm:text-2xl font-bold text-[#334155]">
                          大學程式設計先修檢測
                        </div>
                        <div className="text-xs text-[#475569]">
                          Advanced Placement Computer Science
                        </div>
                      </div>
                    </div>
                    <div className="text-center space-y-1">
                      <div className="text-xl font-black text-[#111827]">程式實作</div>
                      <div className="text-sm font-bold text-[#111827]">題數：3題</div>
                      <div className="text-xs font-bold text-[#dc2626]">檢測注意事項</div>
                    </div>
                    <ol className="mx-auto max-w-xl list-decimal list-inside space-y-1 text-[11px] leading-relaxed text-[#1f2937]">
                      {PRACTICAL_RULES.map((rule, i) => (
                        <li key={i}>{rule}</li>
                      ))}
                    </ol>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage("workspace")}
                    className="apcs-win-btn mt-5 px-8 py-2 text-sm font-medium"
                  >
                    開始檢測並開始計時
                  </button>
                </div>
              )}

              {stage === "workspace" && (
                <div className="flex-1 bg-[#f5f6f8] flex flex-col min-w-0">
                  <div className="text-center py-1 text-xs font-bold text-[#111827] border-b border-[#cbd5e1] bg-white tabular-nums">
                    距離檢測時間結束尚有{formatApcsTimeLeft(remainingSec)}
                  </div>
                  <div className="border-b border-[#cbd5e1] bg-white px-3 py-1.5 text-[10px] leading-snug text-[#374151]">
                    <div className="font-bold">說明：</div>
                    <div>1. 下載題目後，可點選左上角桌面工具列或圖示開啟 IDLE / CodeBlocks 寫程式，寫完記得存進桌面 <strong>backup</strong> 資料夾。</div>
                    <div>2. <strong>上傳前請先切換語言下拉選單</strong>（預設是 C Files (*.c)，直接上傳會看不到 .py / .cpp）。檔名不可含中文。</div>
                  </div>

                  {/* 3 Problem Columns (PDF p.5 & p.8) */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 p-2.5 flex-1">
                    {[0, 1, 2].map((pIdx) => {
                      const prob = problems[pIdx];
                      return (
                        <div
                          key={pIdx}
                          className="flex flex-col gap-1.5 rounded border border-[#cbd5e1] bg-white p-2 min-w-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-[#1d4ed8]">
                              第{pIdx + 1}題
                            </span>
                            {prob && (
                              <span className="text-[10px] text-[#64748b] truncate">
                                {prob.code} · {prob.title}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownloadProblem(pIdx)}
                            className="apcs-win-btn w-fit px-3 py-0.5 text-[11px] font-medium"
                          >
                            題目下載
                          </button>

                          <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`第${pIdx + 1}題語言`}
                              value={selectedLangs[pIdx]}
                              onChange={(e) => {
                                const val = e.target.value as ApcsUploadLang;
                                setSelectedLangs((prev) => {
                                  const next = [...prev];
                                  next[pIdx] = val;
                                  return next;
                                });
                              }}
                              className="apcs-win-input flex-1 min-w-0 px-1.5 py-0.5 text-[11px]"
                            >
                              {APCS_LANG_OPTIONS.map((opt) => (
                                <option key={opt.key} value={opt.key}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={uploadingBusy}
                              onClick={() => openChooser(pIdx)}
                              className="apcs-win-btn px-2.5 py-0.5 text-[11px] font-medium shrink-0"
                            >
                              {uploadingBusy ? "驗證中…" : "上傳程式碼"}
                            </button>
                          </div>

                          <div className="text-[10px] text-[#4b5563]">
                            程式碼預覽{uploadedNames[pIdx] ? `（${uploadedNames[pIdx]}）` : ""}
                          </div>
                          <pre className="flex-1 min-h-[120px] max-h-[160px] overflow-auto rounded border border-[#cbd5e1] bg-[#fafafa] p-2 font-code text-[11px] leading-snug text-[#111827] whitespace-pre">
                            {uploadedCode[pIdx] ?? ""}
                          </pre>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pre-execution Results Table (PDF p.8) */}
                  <div className="border-t border-[#cbd5e1] bg-white px-2.5 py-2 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#111827]">
                      <span className="font-bold">程式碼預執行結果：</span>
                      {[0, 1, 2].map((idx) => (
                        <label key={idx} className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="exec-filter"
                            checked={execTabIdx === idx}
                            onChange={() => setExecTabIdx(idx)}
                            className="accent-[#1d4ed8]"
                          />
                          <span>第{idx + 1}題</span>
                        </label>
                      ))}
                      {uploadingBusy && (
                        <span className="inline-flex items-center gap-1 text-[#1d4ed8] font-bold">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          正在編譯並驗證範例測資…
                        </span>
                      )}
                    </div>

                    <div className="overflow-x-auto rounded border border-[#cbd5e1] max-h-[120px]">
                      <table className="w-full text-left text-[11px] border-collapse">
                        <thead className="bg-[#f1f5f9] border-b border-[#cbd5e1] text-[#334155]">
                          <tr>
                            <th className="px-2 py-1">序號</th>
                            <th className="px-2 py-1">題號</th>
                            <th className="px-2 py-1">語言</th>
                            <th className="px-2 py-1">執行</th>
                            <th className="px-2 py-1">執行結果</th>
                            <th className="px-2 py-1">時間</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleExecRows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-4 text-center text-[#9ca3af]"
                              >
                                No content in table
                              </td>
                            </tr>
                          ) : (
                            visibleExecRows.map((row) => (
                              <tr
                                key={`${row.seq}-${row.action}`}
                                className="border-b border-[#e5e7eb]"
                              >
                                <td className="px-2 py-1 tabular-nums">{row.seq}</td>
                                <td className="px-2 py-1 tabular-nums">{row.qNum}</td>
                                <td className="px-2 py-1 whitespace-nowrap">{row.langLabel}</td>
                                <td className="px-2 py-1 whitespace-nowrap">{row.action}</td>
                                <td
                                  className={`px-2 py-1 font-bold ${
                                    row.ok ? "text-[#15803d]" : "text-[#dc2626]"
                                  }`}
                                >
                                  {row.result}
                                </td>
                                <td className="px-2 py-1 tabular-nums whitespace-nowrap">
                                  {row.time}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setStage("confirm")}
                        className="apcs-win-btn px-5 py-1 text-xs font-medium"
                      >
                        結束作答，送出答案
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {stage === "confirm" && (
                <div className="flex-1 bg-[#f0f0f0] flex flex-col items-center justify-center px-6 py-12 space-y-6">
                  <div className="w-full max-w-2xl grid grid-cols-3 gap-4 text-sm">
                    {[0, 1, 2].map((idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="font-bold text-[#111827]">Q{idx + 1}:</span>
                        <span className="text-[#1d4ed8] font-bold">
                          {uploadedCode[idx] ? "已作答" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="w-full max-w-2xl space-y-1 text-xs sm:text-sm text-[#111827]">
                    <div>尚有{unansweredCount}題未作答</div>
                    <div>距離結束時間尚有{formatApcsTimeLeft(remainingSec)}</div>
                    <div>繳交送出後將不得再作答，請確認是否結束作答。</div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setStage("workspace")}
                      className="apcs-win-btn px-4 py-1.5 text-xs font-medium"
                    >
                      返回題目列表繼續作答
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onMilestone?.("p_submit");
                        setStage("finished");
                      }}
                      className="apcs-win-btn px-4 py-1.5 text-xs font-medium"
                    >
                      確定結束作答
                    </button>
                  </div>
                </div>
              )}

              {stage === "finished" && (
                <div className="flex-1 bg-[#f0f0f0] flex flex-col items-center justify-center px-4 py-16 gap-6">
                  <div className="text-lg sm:text-xl font-medium text-[#111827] space-y-1">
                    <div>檢測結束。</div>
                    <div>請依監試人員指示離場。</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetPractical}
                    className="apcs-win-btn px-4 py-1.5 text-xs font-medium"
                  >
                    重新練習實作流程
                  </button>
                </div>
              )}

              <StatusBar />

              {/* PDF Download Dialog (PDF p.5 bottom) */}
              {downloadDialogIdx !== null && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4">
                  <div className="w-full max-w-xs rounded border border-[#9aa1ab] bg-[#f3f4f6] shadow-2xl overflow-hidden">
                    <div className="bg-[#d1d5db] px-3 py-1 text-xs font-bold text-[#111827]">
                      訊息
                    </div>
                    <div className="p-4 space-y-4 text-xs text-[#111827]">
                      <p>題目已儲存於桌面。（程式實作題{downloadDialogIdx + 1}.pdf）</p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDownloadDialogIdx(null)}
                          className="apcs-win-btn px-3 py-1"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActivePdfIdx(downloadDialogIdx);
                            setDownloadDialogIdx(null);
                            setActiveApp("pdf");
                          }}
                          className="apcs-win-btn px-3 py-1 font-bold"
                        >
                          開啟檔案，並關閉此視窗
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* GTK File Chooser Modal (PDF p.7) */}
              {chooserProbIdx !== null && (
                <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 p-3">
                  <div className="w-full max-w-xl rounded border border-[#64748b] bg-[#f6f5f4] shadow-2xl overflow-hidden text-[#111827]">
                    <div className="flex items-center justify-between bg-[#2d333b] px-3 py-1.5 text-xs text-white">
                      <span>選取第{chooserProbIdx + 1}題程式檔案</span>
                      <button
                        type="button"
                        onClick={() => setChooserProbIdx(null)}
                        aria-label="關閉檔案選取視窗"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 border-b border-[#d1d5db] bg-[#ededed] px-3 py-1.5 text-[11px]">
                      <span className="rounded bg-white border border-[#cbd5e1] px-2 py-0.5">
                        user ▶ Desktop ▶ backup
                      </span>
                      <span className="ml-auto rounded border border-[#94a3b8] bg-white px-2 py-0.5 font-code text-[10px]">
                        篩選：{chooserLangMeta.label}
                      </span>
                    </div>

                    <div className="p-3 space-y-2.5 min-h-[190px] bg-white">
                      {filteredBackupFiles.length === 0 ? (
                        <div className="rounded border border-[#f59e0b]/50 bg-[#fffbeb] p-3 text-xs text-[#92400e] space-y-1">
                          <div className="font-bold">
                            backup 資料夾裡目前沒有符合「{chooserLangMeta.label}」的檔案！
                          </div>
                          {backupFiles.length > 0 ? (
                            <p>
                              偵測到其他檔案：{backupFiles.map((f) => f.name).join("、")}。
                              如果你存的是 .py 或 .cpp，請先關掉視窗把語言下拉選單切到對應語言！
                            </p>
                          ) : (
                            <p>
                              請先點左側桌面的「IDLE」或「CodeBlocks」，把程式存檔進 backup 資料夾再回來上傳。
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {filteredBackupFiles.map((f) => {
                            const selected = chooserPickedName === f.name;
                            return (
                              <button
                                key={f.name}
                                type="button"
                                onClick={() => {
                                  setChooserPickedName(f.name);
                                  setChooserWarn(null);
                                }}
                                className={`w-full flex items-center justify-between gap-3 rounded px-3 py-1.5 text-xs ${
                                  selected
                                    ? "bg-[#2563eb] text-white font-bold"
                                    : "hover:bg-[#f1f5f9] text-[#111827]"
                                }`}
                              >
                                <span className="font-code">{f.name}</span>
                                <span className="text-[10px] opacity-80">
                                  {f.content.length} bytes · {f.updatedAt}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {chooserWarn && (
                        <div className="rounded border border-[#dc2626]/50 bg-[#fef2f2] px-3 py-2 text-xs font-bold text-[#b91c1c]">
                          {chooserWarn}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-[#d1d5db] bg-[#ededed] px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setChooserProbIdx(null)}
                        className="apcs-win-btn px-3 py-1 text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={!chooserPickedName}
                        onClick={() => void confirmUploadFromChooser()}
                        className="apcs-win-btn px-4 py-1 text-xs font-bold"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Python IDLE Window */}
          {activeApp === "idle" && (
            <IdleSimWindow
              files={files}
              onSaveFile={handleSaveFile}
              onRanCode={() => onMilestone?.("p_ide_run")}
              onClose={() => setActiveApp("apcs")}
            />
          )}

          {/* Code::Blocks Window */}
          {activeApp === "codeblocks" && (
            <CodeBlocksSimWindow
              files={files}
              onSaveFile={handleSaveFile}
              onRanCode={() => onMilestone?.("p_ide_run")}
              onClose={() => setActiveApp("apcs")}
            />
          )}

          {/* Built-in PDF Viewer Window */}
          {activeApp === "pdf" && (
            <div className="apcs-sim-surface rounded border border-[#64748b] overflow-hidden shadow-2xl flex-1 flex flex-col max-h-[600px]">
              <div className="flex items-center justify-between bg-[#2d333b] px-3 py-1.5 text-xs text-white">
                <div className="flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-[#f87171]" />
                  <span>程式實作題{activePdfIdx + 1}.pdf</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveApp("apcs")}
                  aria-label="關閉 PDF"
                  className="rounded p-0.5 hover:bg-white/15"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto bg-white p-5 space-y-4 text-xs sm:text-sm text-[#111827]">
                {problems[activePdfIdx] ? (
                  <>
                    <div className="border-b border-[#cbd5e1] pb-2 flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-black">
                        第 {activePdfIdx + 1} 題：{problems[activePdfIdx].title}
                      </h3>
                      <span className="font-code text-xs text-[#64748b]">
                        {problems[activePdfIdx].code} · {problems[activePdfIdx].exam_ym}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {problems[activePdfIdx].statement_md}
                    </p>
                    {problems[activePdfIdx].input_format && (
                      <div className="space-y-1">
                        <div className="font-bold text-[#1e40af]">輸入格式</div>
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {problems[activePdfIdx].input_format}
                        </p>
                      </div>
                    )}
                    {problems[activePdfIdx].output_format && (
                      <div className="space-y-1">
                        <div className="font-bold text-[#1e40af]">輸出格式</div>
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {problems[activePdfIdx].output_format}
                        </p>
                      </div>
                    )}
                    {problems[activePdfIdx].samples.slice(0, 2).map((s, si) => (
                      <div
                        key={si}
                        className="rounded border border-[#cbd5e1] bg-[#f8fafc] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">範例 {si + 1}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(s.input);
                                setCopiedSample(`${activePdfIdx}-${si}`);
                                window.setTimeout(() => setCopiedSample(null), 1500);
                              } catch {
                                // ignore clipboard failure
                              }
                            }}
                            className="apcs-win-btn inline-flex items-center gap-1 px-2 py-0.5 text-[11px]"
                          >
                            {copiedSample === `${activePdfIdx}-${si}` ? (
                              <Check className="h-3 w-3 text-[#15803d]" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            複製範例輸入
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-code text-xs">
                          <pre className="rounded border border-[#e2e8f0] bg-white p-2 overflow-x-auto">
                            {s.input}
                          </pre>
                          <pre className="rounded border border-[#e2e8f0] bg-white p-2 overflow-x-auto">
                            {s.output}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <p>找不到題目內容。</p>
                )}
              </div>
            </div>
          )}

          {/* backup Folder Window */}
          {activeApp === "backup" && (
            <div className="apcs-sim-surface rounded border border-[#64748b] overflow-hidden shadow-2xl flex-1 flex flex-col">
              <div className="flex items-center justify-between bg-[#2d333b] px-3 py-1.5 text-xs text-white">
                <div className="flex items-center gap-2">
                  <Folder className="h-3.5 w-3.5 text-[#eab308]" />
                  <span>/home/user/Desktop/backup</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveApp("apcs")}
                  aria-label="關閉 backup"
                  className="rounded p-0.5 hover:bg-white/15"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex-1 bg-white p-4 space-y-3 text-xs text-[#111827]">
                <p className="text-[#475569]">
                  考場電腦規定將作答程式存入桌面 <strong>backup</strong> 資料夾，系統會自動備份。
                </p>
                {backupFiles.length === 0 ? (
                  <div className="rounded border border-dashed border-[#cbd5e1] py-10 text-center text-[#64748b]">
                    資料夾目前是空的，請先到 IDLE 或 CodeBlocks 存檔。
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {backupFiles.map((f) => (
                      <div
                        key={f.name}
                        className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#cbd5e1] px-3 py-2"
                      >
                        <div className="flex items-center gap-2 font-code">
                          <span className="font-bold">{f.name}</span>
                          <span className="text-[10px] text-[#64748b]">
                            {f.language === "binary" ? "編譯執行檔" : f.language} · {f.updatedAt}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {f.name.endsWith(".py") && (
                            <button
                              type="button"
                              onClick={() => setActiveApp("idle")}
                              className="apcs-win-btn px-2 py-0.5 text-[11px]"
                            >
                              用 IDLE 開啟
                            </button>
                          )}
                          {(f.name.endsWith(".cpp") || f.name.endsWith(".c")) && (
                            <button
                              type="button"
                              onClick={() => setActiveApp("codeblocks")}
                              className="apcs-win-btn px-2 py-0.5 text-[11px]"
                            >
                              用 CodeBlocks 開啟
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteFile(f.name)}
                            className="apcs-win-btn px-2 py-0.5 text-[11px] text-[#dc2626]"
                          >
                            刪除
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Linux Taskbar (PDF p.5 & p.8) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161b22] border-t border-white/15 px-2.5 py-1 text-[11px] text-[#e2e8f0]">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: "apcs" as const, label: "APCS" },
            { id: "idle" as const, label: "IDLE (Python 3)" },
            { id: "codeblocks" as const, label: "Code::Blocks" },
            { id: "backup" as const, label: `backup (${backupFiles.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveApp(item.id)}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                activeApp === item.id
                  ? "bg-white/20 text-white font-bold"
                  : "text-[#cbd5e1] hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
          {downloadedIdxs.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveApp("pdf")}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                activeApp === "pdf"
                  ? "bg-white/20 text-white font-bold"
                  : "text-[#cbd5e1] hover:bg-white/10"
              }`}
            >
              題目 PDF ({downloadedIdxs.length})
            </button>
          )}
        </div>
        <span className="font-code text-[11px] tabular-nums">{shortClock}</span>
      </div>
    </div>
  );
}
