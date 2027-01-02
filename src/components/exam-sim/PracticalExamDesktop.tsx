"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Folder,
  Home,
  Image as ImageIcon,
  Loader2,
  Minus,
  Music,
  Plus,
  Power,
  Square,
  Video,
  X,
  Clock,
  HardDrive,
} from "lucide-react";
import { CodeBlocksSimWindow } from "./CodeBlocksSimWindow";
import { IdleSimWindow } from "./IdleSimWindow";
import {
  APCS_LANG_OPTIONS,
  ApcsBrandMark,
  BackupFolderSvg,
  CodeBlocksIconSvg,
  formatApcsClock,
  formatApcsTimeLeft,
  IdleIconSvg,
  PdfFileIconSvg,
  TrashIconSvg,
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

const GTK_PLACES = [
  { key: "recent", label: "Recent", icon: Clock },
  { key: "home", label: "Home", icon: Home },
  { key: "desktop", label: "Desktop", icon: HardDrive },
  { key: "apcs", label: "APCS ⏏", icon: Folder },
  { key: "documents", label: "Documents", icon: FileText },
  { key: "music", label: "Music", icon: Music },
  { key: "pictures", label: "Pictures", icon: ImageIcon },
  { key: "videos", label: "Videos", icon: Video },
  { key: "downloads", label: "Downloads", icon: Download },
] as const;

interface PracticalExamDesktopProps {
  userName: string | null;
  problems: PracticalProblemSim[];
  sampleTrigger?: number;
  onMilestone?: (key: SimMilestoneKey) => void;
}

export function PracticalExamDesktop({
  userName,
  problems,
  sampleTrigger = 0,
  onMilestone,
}: PracticalExamDesktopProps) {
  const [stage, setStage] = useState<PracticalStage>("login");
  const [idInput, setIdInput] = useState("A123456789");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(120 * 60);
  const [clockText, setClockText] = useState("");

  // Virtual Desktop & Window manager (null = pure black Linux desktop with icons)
  const [activeApp, setActiveApp] = useState<DesktopAppId | null>("apcs");
  const [downloadedIdxs, setDownloadedIdxs] = useState<number[]>([]);
  const [activePdfIdx, setActivePdfIdx] = useState<number>(0);
  const [downloadDialogIdx, setDownloadDialogIdx] = useState<number | null>(null);
  const [copiedSample, setCopiedSample] = useState<string | null>(null);
  const [powerToast, setPowerToast] = useState(false);

  // Route outer sample button to the currently open IDE (default IDLE if on desktop)
  const [idleSampleTrig, setIdleSampleTrig] = useState(0);
  const [cbSampleTrig, setCbSampleTrig] = useState(0);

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
  const [focusedProbIdx, setFocusedProbIdx] = useState<number>(0);
  const [execTabIdx, setExecTabIdx] = useState<number>(0);
  const [execRows, setExecRows] = useState<PreExecRow[]>([]);
  const [seqCounter, setSeqCounter] = useState(1);
  const [uploadingBusy, setUploadingBusy] = useState(false);

  // GTK File Chooser modal state (PDF p.7)
  const [chooserProbIdx, setChooserProbIdx] = useState<number | null>(null);
  const [chooserFolder, setChooserFolder] = useState<"Desktop" | "backup">("backup");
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

  useEffect(() => {
    if (sampleTrigger === 0) return;
    if (activeApp === "codeblocks") {
      setCbSampleTrig((c) => c + 1);
    } else if (activeApp === "idle") {
      setIdleSampleTrig((c) => c + 1);
    } else {
      // Open IDLE and fill sample if user clicked while on APCS or desktop
      setActiveApp("idle");
      setIdleSampleTrig((c) => c + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleTrigger]);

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
    setFocusedProbIdx(idx);
    setDownloadedIdxs((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    setDownloadDialogIdx(idx);
    onMilestone?.("p_download");
  }

  function openChooser(probIdx: number) {
    setFocusedProbIdx(probIdx);
    setChooserProbIdx(probIdx);
    setChooserFolder("backup");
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
      setChooserWarn(
        "這不是原始碼！你選到編譯後的執行檔了，請上傳 .cpp / .py / .c / .java 檔案。"
      );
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
    <div className="apcs-sim-banner flex flex-wrap items-center justify-between gap-2 border-t border-[#8eb7cf] px-2.5 py-[3px] text-[10px] sm:text-[11px] font-medium leading-tight">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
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
      <div className="apcs-sim-surface rounded-[2px] border border-[#8e959e] overflow-hidden shadow-xl min-h-[680px] flex flex-col justify-between">
        <div className="apcs-sim-banner flex items-center justify-between gap-3 px-4 py-2 border-b border-[#8eb7cf]">
          <ApcsBrandMark size="sm" />
          <span className="text-sm sm:text-base font-bold text-[#111827]">
            大學程式設計先修檢測
          </span>
          <span className="w-[68px] hidden sm:inline-block" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (idInput.trim().length < 6) {
              setLoginError("請輸入至少 6 碼的練習用身分證號碼。");
              return;
            }
            setLoginError(null);
            onMilestone?.("p_login");
            setStage("notice");
          }}
          className="flex-1 bg-white flex flex-col items-center justify-center px-4 py-12"
        >
          <div className="w-full max-w-[270px] space-y-5 text-[14px] text-[#111827]">
            <div className="space-y-1 leading-relaxed">
              <div className="flex">
                <span className="w-[88px] shrink-0">檢測科目：</span>
                <span>程式實作</span>
              </div>
              <div className="flex">
                <span className="w-[88px] shrink-0">題　　本：</span>
                <span>初級</span>
              </div>
              <div className="flex">
                <span className="w-[88px] shrink-0">開始時間：</span>
                <span>15:20</span>
              </div>
              <div className="flex">
                <span className="w-[88px] shrink-0">檢測時長：</span>
                <span>120 分鐘</span>
              </div>
            </div>

            <div className="space-y-1.5 leading-relaxed">
              <div className="flex">
                <span className="w-[88px] shrink-0">應測者姓名：</span>
                <span>{userName || "王大明"}</span>
              </div>
              <div className="flex">
                <span className="w-[88px] shrink-0">應測編號：</span>
                <span>115100101</span>
              </div>
              <label className="flex items-center">
                <span className="w-[88px] shrink-0">身分證號碼：</span>
                <input
                  type="password"
                  value={idInput}
                  onChange={(e) => setIdInput(e.target.value)}
                  title="練習模式：免填真實身分證號碼，預設已填入範例 10 碼"
                  className="apcs-win-input px-1.5 py-[2px] text-[13px] flex-1 min-w-0"
                />
              </label>
              {loginError && (
                <p className="text-xs font-bold text-[#dc2626]">{loginError}</p>
              )}
            </div>

            <div className="text-center pt-1">
              <button type="submit" className="apcs-win-btn px-5 py-1 text-[13px] font-medium">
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
    <div className="apcs-linux-desktop rounded-[2px] border border-[#3a3a3a] overflow-hidden shadow-2xl flex flex-col min-h-[680px] relative">
      {/* Maximized 100%-width desktop stage — NO permanent left sidebar! */}
      <div className="flex-1 flex flex-col min-h-[650px] relative">
        {/* Pure Black Linux Desktop (revealed when APCS/IDE is minimized or Desktop taskbar button clicked) */}
        {activeApp === null && (
          <div className="flex-1 bg-[#000000] p-4 sm:p-5 flex flex-col items-start content-start gap-2 select-none">
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-x-5 gap-y-4">
              <button
                type="button"
                onClick={() => {}}
                className="flex flex-col items-center gap-1 w-[84px] p-1.5 rounded-[2px] text-[11px] text-[#f0f0f0] hover:bg-white/10"
              >
                <TrashIconSvg className="w-11 h-11" />
                <span>Trash</span>
              </button>

              {downloadedIdxs.map((idx) => (
                <button
                  key={`desk-pdf-${idx}`}
                  type="button"
                  onClick={() => {
                    setActivePdfIdx(idx);
                    setActiveApp("pdf");
                  }}
                  className="flex flex-col items-center gap-1 w-[84px] p-1.5 rounded-[2px] text-[11px] text-[#f0f0f0] hover:bg-white/15"
                >
                  <PdfFileIconSvg className="w-11 h-11" />
                  <span className="text-center leading-tight">
                    程式實作題{idx + 1}.pdf
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setActiveApp("backup")}
                className="flex flex-col items-center gap-1 w-[84px] p-1.5 rounded-[2px] text-[11px] text-[#f0f0f0] hover:bg-white/15"
              >
                <BackupFolderSvg className="w-11 h-11" />
                <span>backup</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveApp("apcs")}
                className="flex flex-col items-center gap-1 w-[84px] p-1.5 rounded-[2px] text-[11px] text-[#f0f0f0] hover:bg-white/15"
              >
                <span className="w-11 h-11 p-1 flex items-center justify-center rounded-[3px] bg-white shadow">
                  <ApcsBrandMark size="fit" />
                </span>
                <span>APCS</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveApp("idle")}
                className="flex flex-col items-center gap-1 w-[84px] p-1.5 rounded-[2px] text-[11px] text-[#f0f0f0] hover:bg-white/15"
              >
                <IdleIconSvg className="w-11 h-11" />
                <span>IDLE</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveApp("codeblocks")}
                className="flex flex-col items-center gap-1 w-[84px] p-1.5 rounded-[2px] text-[11px] text-[#f0f0f0] hover:bg-white/15"
              >
                <CodeBlocksIconSvg className="w-11 h-11" />
                <span>CodeBlocks</span>
              </button>
            </div>
          </div>
        )}

        {/* Maximized APCS Window (PDF p.4, p.5, p.8, p.9, p.10) */}
        {activeApp === "apcs" && (
          <div className="apcs-sim-surface flex-1 flex flex-col justify-between relative min-h-[650px]">
            {/* XFCE Linux Titlebar */}
            <div className="apcs-xfce-titlebar flex items-center justify-between px-2 py-[3px] text-[11px] select-none">
              <div className="flex items-center gap-1.5">
                <span className="bg-white rounded-[1px] px-[2px] inline-flex items-center">
                  <ApcsBrandMark size="xs" />
                </span>
                <span className="font-medium">APCS</span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setActiveApp(null)}
                  title="縮小至工作列顯示桌面（PDF p.5–6）"
                  aria-label="最小化 APCS"
                  className="p-0.5 hover:bg-white/15 rounded-sm"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="p-0.5 opacity-70" aria-hidden="true">
                  <Square className="w-2.5 h-2.5" />
                </span>
                <button
                  type="button"
                  onClick={() => setActiveApp(null)}
                  title="回到桌面"
                  aria-label="回到桌面"
                  className="p-0.5 hover:bg-[#c9302c] rounded-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {stage === "notice" && (
              <div className="flex-1 bg-white flex flex-col items-center justify-between px-4 py-10">
                <div className="w-full max-w-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
                    <ApcsBrandMark size="md" />
                    <div className="leading-tight">
                      <div className="text-2xl sm:text-[28px] font-bold text-[#3f3f46]">
                        大學程式設計先修檢測
                      </div>
                      <div className="text-xs sm:text-[13px] text-[#52525b]">
                        Advanced Placement Computer Science
                      </div>
                    </div>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="text-xl font-black text-[#111827]">程式實作</div>
                    <div className="text-sm font-bold text-[#111827]">題數：3題</div>
                    <div className="text-xs font-bold text-[#dc2626] pt-1">
                      檢測注意事項
                    </div>
                  </div>
                  <ol className="mx-auto max-w-[560px] list-decimal list-inside space-y-1 text-[11px] leading-relaxed text-[#1f2937]">
                    {PRACTICAL_RULES.map((rule, i) => (
                      <li key={i}>{rule}</li>
                    ))}
                  </ol>
                </div>
                <button
                  type="button"
                  onClick={() => setStage("workspace")}
                  className="apcs-win-btn mt-6 px-10 py-1.5 text-sm font-medium"
                >
                  開始檢測並開始計時
                </button>
              </div>
            )}

            {stage === "workspace" && (
              <div className="flex-1 bg-[#f3f3f3] flex flex-col min-w-0 justify-between">
                <div>
                  {/* Centered countdown */}
                  <div className="text-center py-[3px] text-[11px] font-bold text-[#111827] tabular-nums">
                    距離檢測時間結束尚有{formatApcsTimeLeft(remainingSec)}
                  </div>

                  {/* Exact 5 official verbatim rules from PDF p.5 / p.8 */}
                  <div className="px-2.5 pb-1.5 text-[10px] leading-[1.35] text-[#222222]">
                    <div>說明：</div>
                    <div>
                      1.下載題目後，可點選本系統右上角&quot;-&quot;圖示縮小至工作列後，即可透過桌面上所提供的編輯工具作答。建議一次只使用一種工具作答，避免因系統資源有限，而造成不穩定現象。
                    </div>
                    <div>
                      2.檔案上傳的檔名須與題目要求完全符合，大小寫亦一致。副檔名須與所使用的程式語言各自為.c、.cpp、.java或.py。
                    </div>
                    <div>
                      3.欲將程式碼上傳前，請先選擇所使用的程式語言，再點擊上傳程式碼按鈕，選擇要上傳的作答程式碼檔案即可。若通過驗證，將無法顯示你剛剛的作答程式碼結果，請勿上傳執行檔。
                    </div>
                    <div>
                      4.使用JAVA語言作答，class 名稱須與題目要求完全符合(大小寫亦一致)，且請勿使用package。
                    </div>
                    <div>5.所上傳的程式碼及註解不允許含有中文或全形字元。</div>
                  </div>

                  {/* Borderless 3-column layout matching PDF p.5 & p.8 */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 px-2.5 py-1">
                    {[0, 1, 2].map((pIdx) => {
                      const prob = problems[pIdx];
                      const isFocused = focusedProbIdx === pIdx;
                      return (
                        <div
                          key={pIdx}
                          onClick={() => setFocusedProbIdx(pIdx)}
                          className="flex flex-col gap-1 min-w-0"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[14px] font-bold text-[#1d4ed8]">
                              第{pIdx + 1}題
                            </span>
                            {prob && (
                              <span className="text-[10px] text-[#6b7280] truncate">
                                {prob.code} · {prob.title}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownloadProblem(pIdx)}
                            className="apcs-win-btn w-fit px-3 py-[2px] text-[11px]"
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
                              className="apcs-win-btn flex-1 min-w-0 px-1.5 py-[2px] text-[11px] bg-white"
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
                              className="apcs-win-btn px-2.5 py-[2px] text-[11px] shrink-0"
                            >
                              {uploadingBusy ? "驗證中…" : "上傳程式碼"}
                            </button>
                          </div>

                          <div className="text-[10px] text-[#333333]">
                            程式碼預覽
                            {uploadedNames[pIdx] ? `（${uploadedNames[pIdx]}）` : ""}
                          </div>
                          <pre
                            className={`m-0 min-h-[168px] max-h-[210px] overflow-auto bg-white p-1.5 font-mono text-[11px] leading-[1.4] text-[#111111] whitespace-pre ${
                              isFocused
                                ? "border-2 border-[#38bdf8]"
                                : "border border-[#b0b0b0]"
                            }`}
                          >
                            {uploadedCode[pIdx] ?? ""}
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Pre-execution Results Table (PDF p.8) */}
                <div className="px-2.5 pt-2 pb-2 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#111827]">
                    <span>程式碼預執行結果</span>
                    {[0, 1, 2].map((idx) => (
                      <label
                        key={idx}
                        className="inline-flex items-center gap-1 cursor-pointer"
                      >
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

                  <div className="overflow-x-auto border border-[#b0b0b0] bg-white min-h-[120px] max-h-[155px]">
                    <table className="w-full text-left text-[11px] border-collapse">
                      <thead className="bg-[#eaeaea] border-b border-[#c8c8c8] text-[#222222]">
                        <tr>
                          <th className="px-2 py-[3px] border-r border-[#cccccc] font-normal text-center w-[52px]">
                            序號
                          </th>
                          <th className="px-2 py-[3px] border-r border-[#cccccc] font-normal text-center w-[52px]">
                            題號
                          </th>
                          <th className="px-2 py-[3px] border-r border-[#cccccc] font-normal w-[125px]">
                            語言
                          </th>
                          <th className="px-2 py-[3px] border-r border-[#cccccc] font-normal w-[140px]">
                            執行
                          </th>
                          <th className="px-2 py-[3px] border-r border-[#cccccc] font-normal">
                            執行結果
                          </th>
                          <th className="px-2 py-[3px] font-normal w-[145px]">
                            時間
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleExecRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="py-8 text-center text-[#777777]"
                            >
                              No content in table
                            </td>
                          </tr>
                        ) : (
                          visibleExecRows.map((row) => (
                            <tr
                              key={`${row.seq}-${row.action}`}
                              className="border-b border-[#eeeeee]"
                            >
                              <td className="px-2 py-[2px] text-center border-r border-[#eeeeee] tabular-nums">
                                {row.seq}
                              </td>
                              <td className="px-2 py-[2px] text-center border-r border-[#eeeeee] tabular-nums">
                                {row.qNum}
                              </td>
                              <td className="px-2 py-[2px] border-r border-[#eeeeee] whitespace-nowrap">
                                {row.langLabel}
                              </td>
                              <td className="px-2 py-[2px] border-r border-[#eeeeee] whitespace-nowrap">
                                {row.action}
                              </td>
                              <td
                                className={`px-2 py-[2px] border-r border-[#eeeeee] ${
                                  row.ok ? "text-[#111111]" : "text-[#cc0000] font-bold"
                                }`}
                              >
                                {row.result}
                              </td>
                              <td className="px-2 py-[2px] tabular-nums whitespace-nowrap">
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
                      className="apcs-win-btn px-6 py-1 text-[11px]"
                    >
                      結束作答，送出答案
                    </button>
                  </div>
                </div>
              </div>
            )}

            {stage === "confirm" && (
              <div className="flex-1 bg-[#f2f2f2] flex flex-col items-center justify-center px-6 py-12 space-y-6">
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
                    className="apcs-win-btn px-4 py-1 text-xs font-medium"
                  >
                    返回題目列表繼續作答
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMilestone?.("p_submit");
                      setStage("finished");
                    }}
                    className="apcs-win-btn px-4 py-1 text-xs font-medium"
                  >
                    確定結束作答
                  </button>
                </div>
              </div>
            )}

            {stage === "finished" && (
              <div className="flex-1 bg-[#f2f2f2] flex flex-col items-center justify-center px-4 py-16 gap-6">
                <div className="text-lg sm:text-xl font-medium text-[#111827] space-y-1">
                  <div>檢測結束。</div>
                  <div>請依監試人員指示離場。</div>
                </div>
                <button
                  type="button"
                  onClick={handleResetPractical}
                  className="apcs-win-btn px-4 py-1 text-xs font-medium"
                >
                  重新練習實作流程
                </button>
              </div>
            )}

            <StatusBar />

            {/* PDF Download Dialog (PDF p.5 bottom) */}
            {downloadDialogIdx !== null && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/30 p-4">
                <div className="w-full max-w-[280px] border border-[#707070] bg-[#f3f4f6] shadow-2xl overflow-hidden">
                  <div className="bg-[#e5e7eb] border-b border-[#d1d5db] px-2.5 py-1 text-[11px] font-medium text-[#111827] flex items-center justify-between">
                    <span>訊息</span>
                    <button
                      type="button"
                      onClick={() => setDownloadDialogIdx(null)}
                      aria-label="關閉"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="p-4 space-y-4 text-[11px] text-[#111827]">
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
                        className="apcs-win-btn px-3 py-1 font-medium"
                      >
                        開啟檔案，並關閉此視窗
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Authentic Ubuntu/GTK File Chooser Modal (PDF p.7) */}
            {chooserProbIdx !== null && (
              <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 p-3">
                <div className="w-full max-w-[680px] border border-[#444444] bg-[#f6f5f4] shadow-2xl overflow-hidden text-[#111827] flex flex-col">
                  {/* Dark GTK Titlebar */}
                  <div className="apcs-xfce-titlebar flex items-center justify-between px-2.5 py-1 text-[11px] select-none">
                    <span className="w-10" />
                    <span className="font-medium">
                      選取第{chooserProbIdx + 1}題程式檔案
                    </span>
                    <div className="flex items-center gap-1">
                      <Minus className="w-3 h-3 opacity-70" />
                      <Square className="w-2.5 h-2.5 opacity-70" />
                      <button
                        type="button"
                        onClick={() => setChooserProbIdx(null)}
                        aria-label="關閉檔案選取視窗"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Two-column GTK body */}
                  <div className="flex min-h-[300px]">
                    {/* Left Places Sidebar (PDF p.7) */}
                    <aside className="hidden sm:flex flex-col w-[138px] shrink-0 bg-white border-r border-[#d0d0d0] py-1 text-[11px] text-[#222222] select-none">
                      {GTK_PLACES.map(({ key, label, icon: Icon }) => {
                        const isDesk = key === "desktop" && chooserFolder === "Desktop";
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              if (key === "desktop") setChooserFolder("Desktop");
                              else setChooserFolder("backup");
                            }}
                            className={`flex items-center gap-2 px-2.5 py-[4px] text-left ${
                              isDesk
                                ? "bg-[#e8e8e8] font-medium"
                                : "hover:bg-[#f0f0f0]"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0 text-[#555555]" />
                            <span className="truncate">{label}</span>
                          </button>
                        );
                      })}
                      <div className="mt-auto border-t border-[#e0e0e0] px-2.5 py-1.5 flex items-center gap-1.5 text-[#555555]">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Other Locations</span>
                      </div>
                    </aside>

                    {/* Right file browser */}
                    <div className="flex-1 flex flex-col bg-white min-w-0">
                      {/* Breadcrumb bar */}
                      <div className="flex items-center gap-1 bg-[#f0f0f0] border-b border-[#d0d0d0] px-2 py-1 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setChooserFolder("Desktop")}
                          className="p-0.5 rounded hover:bg-[#dedede]"
                          aria-label="上一層"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <div className="flex items-center gap-1 rounded-[2px] border border-[#c8c8c8] bg-white px-2 py-[2px] flex-1 min-w-0">
                          <Home className="w-3 h-3 text-[#555555] shrink-0" />
                          <span className="text-[#444444]">user</span>
                          <span className="text-[#999999]">/</span>
                          <button
                            type="button"
                            onClick={() => setChooserFolder("Desktop")}
                            className={`hover:underline ${
                              chooserFolder === "Desktop" ? "font-bold text-[#111111]" : ""
                            }`}
                          >
                            Desktop
                          </button>
                          {chooserFolder === "backup" && (
                            <>
                              <span className="text-[#999999]">/</span>
                              <span className="font-bold text-[#111111]">backup</span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setChooserFolder("backup")}
                          className="p-0.5 rounded hover:bg-[#dedede]"
                          aria-label="進入 backup"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* 4-column GTK File Table */}
                      <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-[#f5f5f5] border-b border-[#d8d8d8] text-[#333333]">
                            <tr>
                              <th className="px-2.5 py-1 font-normal">Name</th>
                              <th className="px-2 py-1 font-normal text-right w-[76px]">
                                Size
                              </th>
                              <th className="px-2 py-1 font-normal w-[60px]">Type</th>
                              <th className="px-2 py-1 font-normal w-[68px]">
                                Modified
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {chooserFolder === "Desktop" ? (
                              <>
                                <tr
                                  onClick={() => setChooserFolder("backup")}
                                  className="cursor-pointer hover:bg-[#eef4fb]"
                                >
                                  <td className="px-2.5 py-1 flex items-center gap-1.5">
                                    <BackupFolderSvg className="w-4 h-4 shrink-0" />
                                    <span>backup</span>
                                  </td>
                                  <td className="px-2 py-1 text-right text-[#666666]">
                                    —
                                  </td>
                                  <td className="px-2 py-1 text-[#666666]">Folder</td>
                                  <td className="px-2 py-1 text-[#666666]">—</td>
                                </tr>
                                {downloadedIdxs.map((idx) => (
                                  <tr key={idx} className="text-[#666666]">
                                    <td className="px-2.5 py-1 flex items-center gap-1.5">
                                      <PdfFileIconSvg className="w-4 h-4 shrink-0" />
                                      <span>程式實作題{idx + 1}.pdf</span>
                                    </td>
                                    <td className="px-2 py-1 text-right">PDF</td>
                                    <td className="px-2 py-1">PDF</td>
                                    <td className="px-2 py-1">{shortClock}</td>
                                  </tr>
                                ))}
                              </>
                            ) : filteredBackupFiles.length === 0 ? (
                              <tr>
                                <td colSpan={4} className="p-4">
                                  <div className="rounded border border-[#f59e0b]/50 bg-[#fffbeb] p-3 text-[11px] text-[#92400e] space-y-1">
                                    <div className="font-bold">
                                      backup 資料夾內沒有符合「{chooserLangMeta.label}」的檔案
                                    </div>
                                    {backupFiles.length > 0 ? (
                                      <p>
                                        偵測到：{backupFiles.map((f) => f.name).join("、")}
                                        。若你存的是 .py 或 .cpp，請先關掉並切換語言下拉選單！
                                      </p>
                                    ) : (
                                      <p>
                                        請先按工作列的「IDLE」或「Code::Blocks」，將程式存檔進 backup 資料夾。
                                      </p>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              filteredBackupFiles.map((f) => {
                                const selected = chooserPickedName === f.name;
                                return (
                                  <tr
                                    key={f.name}
                                    onClick={() => {
                                      setChooserPickedName(f.name);
                                      setChooserWarn(null);
                                    }}
                                    onDoubleClick={() => {
                                      setChooserPickedName(f.name);
                                      void confirmUploadFromChooser();
                                    }}
                                    className={`cursor-pointer ${
                                      selected ? "apcs-gtk-sel" : "hover:bg-[#eef4fb]"
                                    }`}
                                  >
                                    <td className="px-2.5 py-1 flex items-center gap-1.5 font-mono">
                                      <span
                                        className={`inline-block w-3 h-3.5 rounded-[1px] shrink-0 ${
                                          selected ? "bg-white/95" : "bg-[#3b82f6]"
                                        }`}
                                      />
                                      <span>{f.name}</span>
                                    </td>
                                    <td className="px-2 py-1 text-right tabular-nums">
                                      {f.content.length} bytes
                                    </td>
                                    <td className="px-2 py-1">Text</td>
                                    <td className="px-2 py-1 tabular-nums">
                                      {f.updatedAt.slice(0, 5)}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>

                        {chooserWarn && (
                          <div className="m-2 rounded border border-[#dc2626]/50 bg-[#fef2f2] px-3 py-2 text-[11px] font-bold text-[#b91c1c]">
                            {chooserWarn}
                          </div>
                        )}
                      </div>

                      {/* Bottom filter dropdown matching PDF p.7 */}
                      <div className="flex justify-end px-2 py-1.5 border-t border-[#e0e0e0] bg-[#fafafa]">
                        <select
                          aria-label="檔案類型篩選"
                          value={selectedLangs[chooserProbIdx]}
                          onChange={(e) => {
                            const val = e.target.value as ApcsUploadLang;
                            setSelectedLangs((prev) => {
                              const next = [...prev];
                              next[chooserProbIdx] = val;
                              return next;
                            });
                            setChooserPickedName(null);
                          }}
                          className="apcs-win-btn bg-white px-2 py-[2px] text-[11px]"
                        >
                          {APCS_LANG_OPTIONS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* GTK Footer Buttons (⊗ Cancel / Open) */}
                  <div className="flex items-center justify-end gap-2 border-t border-[#cccccc] bg-[#ededed] px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setChooserProbIdx(null)}
                      className="apcs-win-btn inline-flex items-center gap-1 px-3 py-[3px] text-[11px]"
                    >
                      <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#dc2626] text-white text-[9px] font-bold">
                        ×
                      </span>
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      disabled={!chooserPickedName}
                      onClick={() => void confirmUploadFromChooser()}
                      className="apcs-win-btn px-4 py-[3px] text-[11px] font-medium"
                    >
                      Open
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Authentic Python IDLE (dual Tkinter windows) */}
        {activeApp === "idle" && (
          <IdleSimWindow
            files={files}
            sampleTrigger={idleSampleTrig}
            onSaveFile={handleSaveFile}
            onRanCode={() => onMilestone?.("p_ide_run")}
            onMinimize={() => setActiveApp(null)}
            onClose={() => setActiveApp("apcs")}
          />
        )}

        {/* Authentic Code::Blocks 20.03 */}
        {activeApp === "codeblocks" && (
          <CodeBlocksSimWindow
            files={files}
            sampleTrigger={cbSampleTrig}
            onSaveFile={handleSaveFile}
            onRanCode={() => onMilestone?.("p_ide_run")}
            onMinimize={() => setActiveApp(null)}
            onClose={() => setActiveApp("apcs")}
          />
        )}

        {/* Built-in PDF Viewer Window */}
        {activeApp === "pdf" && (
          <div className="apcs-sim-surface flex-1 flex flex-col max-h-[650px]">
            <div className="apcs-xfce-titlebar flex items-center justify-between px-2 py-[3px] text-[11px] select-none">
              <div className="flex items-center gap-1.5">
                <PdfFileIconSvg className="w-3.5 h-3.5" />
                <span>程式實作題{activePdfIdx + 1}.pdf</span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setActiveApp(null)}
                  aria-label="最小化 PDF"
                  className="p-0.5 hover:bg-white/15 rounded-sm"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveApp("apcs")}
                  aria-label="關閉 PDF"
                  className="p-0.5 hover:bg-[#c9302c] rounded-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-[#525659] p-4 sm:p-6">
              <div className="mx-auto max-w-3xl bg-white shadow-2xl p-6 sm:p-8 space-y-4 text-xs sm:text-sm text-[#111827]">
                {problems[activePdfIdx] ? (
                  <>
                    <div className="border-b border-[#cbd5e1] pb-2 flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-black">
                        第 {activePdfIdx + 1} 題：{problems[activePdfIdx].title}
                      </h3>
                      <span className="font-mono text-xs text-[#64748b]">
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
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
          </div>
        )}

        {/* backup Folder Window */}
        {activeApp === "backup" && (
          <div className="apcs-sim-surface flex-1 flex flex-col">
            <div className="apcs-xfce-titlebar flex items-center justify-between px-2 py-[3px] text-[11px] select-none">
              <div className="flex items-center gap-1.5">
                <BackupFolderSvg className="w-3.5 h-3.5" />
                <span>backup - /home/user/Desktop/backup</span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setActiveApp(null)}
                  aria-label="最小化 backup"
                  className="p-0.5 hover:bg-white/15 rounded-sm"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveApp("apcs")}
                  aria-label="關閉 backup"
                  className="p-0.5 hover:bg-[#c9302c] rounded-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-white p-4 space-y-3 text-xs text-[#111827]">
              <p className="text-[#475569]">
                考場規定將作答程式存入桌面 <strong>backup</strong> 資料夾，系統會自動備份。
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
                      <div className="flex items-center gap-2 font-mono">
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

        {/* Power warning toast */}
        {powerToast && (
          <div className="absolute bottom-2 right-2 z-50 rounded border border-red-400/50 bg-[#1a1a1a] px-3 py-1.5 text-[11px] text-white shadow-xl">
            考場規定：離場請勿關機或關閉檢測系統。
          </div>
        )}
      </div>

      {/* Authentic Black XFCE/LXDE Bottom Taskbar (PDF p.4, p.5, p.8) */}
      <div className="apcs-xfce-taskbar flex items-center justify-between gap-2 px-1.5 h-[30px] text-[11px] select-none overflow-x-auto">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveApp(activeApp === null ? "apcs" : null)}
            title="顯示桌面 / 還原視窗"
            className={`inline-flex items-center gap-1 px-2 h-[22px] rounded-[2px] border text-[11px] ${
              activeApp === null
                ? "bg-[#363636] border-[#555555] font-bold"
                : "bg-[#1d1d1d] border-[#2e2e2e] hover:bg-[#2c2c2c]"
            }`}
          >
            <span className="grid grid-cols-2 gap-[1px] w-2.5 h-2.5" aria-hidden="true">
              <span className="bg-[#d1d5db]" />
              <span className="bg-[#d1d5db]" />
              <span className="bg-[#d1d5db]" />
              <span className="bg-[#d1d5db]" />
            </span>
            <span>桌面</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("apcs")}
            className={`inline-flex items-center gap-1.5 px-2.5 h-[22px] rounded-[2px] border ${
              activeApp === "apcs"
                ? "bg-[#363636] border-[#555555] font-bold"
                : "bg-[#1d1d1d] border-[#2e2e2e] hover:bg-[#2c2c2c]"
            }`}
          >
            <span className="bg-white rounded-[1px] px-[2px] inline-flex items-center">
              <ApcsBrandMark size="xs" />
            </span>
            <span>APCS</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("idle")}
            className={`inline-flex items-center gap-1.5 px-2.5 h-[22px] rounded-[2px] border ${
              activeApp === "idle"
                ? "bg-[#363636] border-[#555555] font-bold"
                : "bg-[#1d1d1d] border-[#2e2e2e] hover:bg-[#2c2c2c]"
            }`}
          >
            <IdleIconSvg className="w-3.5 h-3.5" />
            <span>IDLE</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("codeblocks")}
            className={`inline-flex items-center gap-1.5 px-2.5 h-[22px] rounded-[2px] border ${
              activeApp === "codeblocks"
                ? "bg-[#363636] border-[#555555] font-bold"
                : "bg-[#1d1d1d] border-[#2e2e2e] hover:bg-[#2c2c2c]"
            }`}
          >
            <CodeBlocksIconSvg className="w-3.5 h-3.5" />
            <span>Code::Blocks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp("backup")}
            className={`inline-flex items-center gap-1.5 px-2 h-[22px] rounded-[2px] border ${
              activeApp === "backup"
                ? "bg-[#363636] border-[#555555] font-bold"
                : "bg-[#1d1d1d] border-[#2e2e2e] hover:bg-[#2c2c2c]"
            }`}
          >
            <BackupFolderSvg className="w-3.5 h-3.5" />
            <span>backup{backupFiles.length > 0 ? ` (${backupFiles.length})` : ""}</span>
          </button>

          {downloadedIdxs.map((idx) => (
            <button
              key={`tb-pdf-${idx}`}
              type="button"
              onClick={() => {
                setActivePdfIdx(idx);
                setActiveApp("pdf");
              }}
              className={`inline-flex items-center gap-1 px-2 h-[22px] rounded-[2px] border ${
                activeApp === "pdf" && activePdfIdx === idx
                  ? "bg-[#363636] border-[#555555] font-bold"
                  : "bg-[#1d1d1d] border-[#2e2e2e] hover:bg-[#2c2c2c]"
              }`}
            >
              <PdfFileIconSvg className="w-3.5 h-3.5" />
              <span>題目{idx + 1}.pdf</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0 pr-0.5">
          <span className="font-mono text-[11px] tabular-nums">{shortClock}</span>
          <button
            type="button"
            data-power-btn="true"
            aria-label="關機"
            onClick={() => {
              setPowerToast(true);
              window.setTimeout(() => setPowerToast(false), 2800);
            }}
            className="hover:opacity-80"
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
