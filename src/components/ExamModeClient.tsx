"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Flag,
  Play,
  RotateCcw,
  ShieldCheck,
  Strikethrough,
  XCircle,
} from "lucide-react";
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  type ExamModeId,
  type ExamPaperPayload,
  type ExamReportPayload,
} from "@/lib/types";
import { CodeTraceStepper } from "./CodeTraceStepper";
import { PythonCodeView } from "./PythonCodeView";
import { TraceScratchpad } from "./TraceScratchpad";

const EXAM_AUTOSAVE_KEY = "apcs_active_exam_v1";

interface SavedExamDraft {
  paper: ExamPaperPayload;
  activeIdx: number;
  answers: Record<number, "A" | "B" | "C" | "D">;
  flaggedIds: Record<number, boolean>;
  strikes: Record<number, Record<string, boolean>>;
  secondsLeft: number;
  totalBudgetSec: number;
  savedAt: number;
}

interface ExamModeClientProps {
  isLoggedIn: boolean;
  userName: string | null;
}

const EXAM_MODES: Array<{
  id: ExamModeId;
  badge: string;
  accentHex: string;
  title: string;
  durationMin: number;
  questionCountLabel: string;
  desc: string;
}> = [
  {
    id: "full25",
    badge: "FULL 25",
    accentHex: "#E21D2D",
    title: "APCS 全真 25 題模考",
    durationMin: 50,
    questionCountLabel: "25 題・50 分鐘",
    desc: "五大主題各抽 5 題，完整模擬正式 APCS 程式識讀配題與配速壓力。",
  },
  {
    id: "sprint20",
    badge: "SPRINT 20",
    accentHex: "#1E5BFF",
    title: "檢定班 20 題衝刺卷",
    durationMin: 40,
    questionCountLabel: "20 題・40 分鐘",
    desc: "五大主題各抽 4 題，適合課堂 40 分鐘小考與考前黃金手感訓練。",
  },
  {
    id: "mock20",
    badge: "SIM 20",
    accentHex: "#22B14C",
    title: "原創模擬 20 題專卷",
    durationMin: 40,
    questionCountLabel: "20 題・40 分鐘",
    desc: "全部從原創情境題庫（SIM-01..26）抽題，專門檢驗真實推導實力。",
  },
  {
    id: "sorting10",
    badge: "SORT 10",
    accentHex: "#14B8C4",
    title: "排序與演算法 10 題小考",
    durationMin: 20,
    questionCountLabel: "10 題・20 分鐘",
    desc: "優先收錄插入、氣泡、選擇、合併、快速排序題（含 SIM-21..26）即時驗收。",
  },
];

function formatCountdown(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(safe / 60)).padStart(2, "0");
  const ss = String(safe % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function ExamModeClient({ isLoggedIn, userName }: ExamModeClientProps) {
  const [phase, setPhase] = useState<"lobby" | "taking" | "report">("lobby");
  const [loadingMode, setLoadingMode] = useState<ExamModeId | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [paper, setPaper] = useState<ExamPaperPayload | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, "A" | "B" | "C" | "D">>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<number, boolean>>({});
  const [strikes, setStrikes] = useState<Record<number, Record<string, boolean>>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalBudgetSec, setTotalBudgetSec] = useState(0);
  const [resumeDraft, setResumeDraft] = useState<SavedExamDraft | null>(null);
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [report, setReport] = useState<ExamReportPayload | null>(null);
  const [reportFilter, setReportFilter] = useState<"all" | "wrong">("all");
  const [openTraceIds, setOpenTraceIds] = useState<Record<number, boolean>>({});

  const submittedOnceRef = useRef(false);
  const answersRef = useRef(answers);
  const secondsLeftRef = useRef(secondsLeft);
  const paperRef = useRef(paper);
  const totalBudgetRef = useRef(totalBudgetSec);

  answersRef.current = answers;
  secondsLeftRef.current = secondsLeft;
  paperRef.current = paper;
  totalBudgetRef.current = totalBudgetSec;

  // Load saved in-progress exam draft from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(EXAM_AUTOSAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedExamDraft;
      const ageMs = Date.now() - Number(parsed.savedAt || 0);
      if (
        parsed?.paper?.questions?.length > 0 &&
        Number(parsed.secondsLeft) > 0 &&
        ageMs < 24 * 60 * 60 * 1000
      ) {
        setResumeDraft(parsed);
      } else {
        localStorage.removeItem(EXAM_AUTOSAVE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  // Auto-save active exam draft to localStorage
  useEffect(() => {
    if (phase !== "taking" || !paper || secondsLeft <= 0) return;
    try {
      const draft: SavedExamDraft = {
        paper,
        activeIdx,
        answers,
        flaggedIds,
        strikes,
        secondsLeft,
        totalBudgetSec,
        savedAt: Date.now(),
      };
      localStorage.setItem(EXAM_AUTOSAVE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage error
    }
  }, [phase, paper, activeIdx, answers, flaggedIds, strikes, secondsLeft, totalBudgetSec]);

  const submitExam = useCallback(async () => {
    const currentPaper = paperRef.current;
    if (!currentPaper || submittedOnceRef.current) return;
    submittedOnceRef.current = true;
    setSubmitting(true);
    setConfirmUnanswered(false);

    try {
      const elapsed = Math.max(
        1,
        totalBudgetRef.current - secondsLeftRef.current
      );
      const payload = {
        examMode: currentPaper.mode,
        examTitle: currentPaper.title,
        totalDurationSec: elapsed,
        answers: currentPaper.questions.map((q) => ({
          questionId: q.id,
          selectedOption: answersRef.current[q.id] ?? null,
        })),
      };

      const res = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error ?? "交卷批改失敗，請重試。");
        submittedOnceRef.current = false;
        return;
      }

      try {
        localStorage.removeItem(EXAM_AUTOSAVE_KEY);
      } catch {
        // Ignore storage error
      }
      setResumeDraft(null);
      setReport(data as ExamReportPayload);
      setReportFilter("all");
      setOpenTraceIds({});
      setPhase("report");
    } catch {
      setLoadError("網路連線異常，交卷失敗。");
      submittedOnceRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  // Countdown tick during "taking"
  useEffect(() => {
    if (phase !== "taking") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, submitExam]);

  // ArrowLeft / ArrowRight navigation while taking exam
  useEffect(() => {
    if (phase !== "taking" || !paper) return;
    const total = paper.questions.length;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIdx((i) => Math.min(total - 1, i + 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, paper]);

  async function startExam(mode: ExamModeId) {
    setLoadError(null);
    setLoadingMode(mode);
    try {
      const res = await fetch(`/api/exam/paper?mode=${mode}`);
      const data = (await res.json()) as ExamPaperPayload & { error?: string };
      if (!res.ok || !data.questions || data.questions.length === 0) {
        setLoadError(data.error ?? "無法抽取題目，請稍後再試。");
        return;
      }
      const budget = data.durationMinutes * 60;
      submittedOnceRef.current = false;
      setPaper(data);
      setActiveIdx(0);
      setAnswers({});
      setFlaggedIds({});
      setStrikes({});
      setResumeDraft(null);
      setConfirmUnanswered(false);
      setTotalBudgetSec(budget);
      setSecondsLeft(budget);
      setReport(null);
      setPhase("taking");
    } catch {
      setLoadError("載入模擬考卷失敗。");
    } finally {
      setLoadingMode(null);
    }
  }

  function handleResumeDraft() {
    if (!resumeDraft) return;
    submittedOnceRef.current = false;
    setPaper(resumeDraft.paper);
    setActiveIdx(
      Math.max(0, Math.min(resumeDraft.activeIdx, resumeDraft.paper.questions.length - 1))
    );
    setAnswers(resumeDraft.answers ?? {});
    setFlaggedIds(resumeDraft.flaggedIds ?? {});
    setStrikes(resumeDraft.strikes ?? {});
    setConfirmUnanswered(false);
    setTotalBudgetSec(resumeDraft.totalBudgetSec);
    setSecondsLeft(resumeDraft.secondsLeft);
    setReport(null);
    setPhase("taking");
  }

  function handleDiscardDraft() {
    try {
      localStorage.removeItem(EXAM_AUTOSAVE_KEY);
    } catch {
      // Ignore storage error
    }
    setResumeDraft(null);
  }

  // PHASE 1: LOBBY
  if (phase === "lobby") {
    return (
      <div className="space-y-5">
        {resumeDraft && (
          <div className="rail-frame border-[#FFC20E]/60 bg-[#FFC20E]/12 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="font-code text-xs font-black text-[#FFD452]">
                偵測到未完成的模擬考
              </div>
              <div className="text-sm font-bold text-white">
                {resumeDraft.paper.title} ・ 剩餘時間{" "}
                <span className="font-code text-[#FFD452]">
                  {formatCountdown(resumeDraft.secondsLeft)}
                </span>{" "}
                ・ 已作答{" "}
                <span className="font-code text-[#4ADE80]">
                  {Object.keys(resumeDraft.answers || {}).length} /{" "}
                  {resumeDraft.paper.questions.length}
                </span>{" "}
                題
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="rail-btn px-3 py-1.5 text-xs font-bold"
              >
                放棄重選
              </button>
              <button
                type="button"
                onClick={handleResumeDraft}
                className="rail-btn-cobalt inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold"
              >
                <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>繼續作答 →</span>
              </button>
            </div>
          </div>
        )}
        <header className="rail-frame overflow-hidden">
          <div className="h-1 w-full bg-[#E21D2D]" />
          <div className="p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-[#E21D2D] px-2 py-0.5 font-code text-xs font-bold text-white">
                  <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
                  TIMED EXAM
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  APCS 程式識讀限時模擬考
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-[#B8C5E0]">
                作答過程隱藏正解與詳解並倒數計時；交卷後立刻批改、換算 APCS 級分並產出五大主題弱點診斷。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/exam-sim"
                className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <span>模擬考場系統 →</span>
              </Link>
              {isLoggedIn ? (
                <span className="inline-flex items-center gap-1.5 rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-3 py-1.5 text-xs font-bold text-[#4ADE80]">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>{userName}・成績將自動寫入進度與錯題本</span>
                </span>
              ) : (
                <Link
                  href="/login"
                  className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <span>未登入僅供體驗（登入可留存錯題本）</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              )}
            </div>
          </div>
        </header>

        {loadError && (
          <div className="rail-frame border-[#E21D2D]/60 bg-[#E21D2D]/15 p-3.5 text-xs sm:text-sm font-bold text-[#FF7A85]">
            {loadError}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXAM_MODES.map((m) => (
            <div
              key={m.id}
              className="rail-frame overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  className="h-1 w-full"
                  style={{ backgroundColor: m.accentHex }}
                />
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="rounded px-2 py-0.5 font-code text-xs font-black"
                      style={{
                        backgroundColor: m.accentHex,
                        color: m.id === "sorting10" ? "#0B1230" : "#FFFFFF",
                      }}
                    >
                      {m.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-white/20 bg-[#070C22] px-2.5 py-0.5 font-code text-xs font-bold text-[#FFD452]">
                      <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>{m.questionCountLabel}</span>
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-black text-white">
                    {m.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#B8C5E0] leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/15 bg-[#070C22]/70 px-4 py-3 sm:px-5 flex items-center justify-between gap-2">
                <span className="font-code text-xs text-[#7E91B8]">
                  計時 {m.durationMin} 分鐘・隨機抽題
                </span>
                <button
                  type="button"
                  disabled={loadingMode !== null}
                  onClick={() => startExam(m.id)}
                  className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>
                    {loadingMode === m.id ? "組卷中..." : "開始計時作答 →"}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    );
  }

  // PHASE 2: TAKING EXAM
  if (phase === "taking" && paper) {
    const questions = paper.questions;
    const activeQ = questions[activeIdx] ?? questions[0];
    const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
    const unansweredCount = questions.length - answeredCount;
    const isUrgent = secondsLeft < 60;
    const isWarning = secondsLeft < 300;
    const isFlagged = activeQ ? Boolean(flaggedIds[activeQ.id]) : false;

    return (
      <div className="space-y-4">
        {/* Sticky Telemetry Bar */}
        <header className="rail-frame p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h1 className="text-base sm:text-lg font-black text-white truncate">
              {paper.title}
            </h1>
            <span className="rounded border border-white/20 bg-[#070C22] px-2.5 py-0.5 font-code text-xs font-bold text-[#B8C5E0] tabular-nums">
              已答 {answeredCount} / {questions.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 font-code text-sm font-black tabular-nums ${
                isUrgent
                  ? "border-[#E21D2D] bg-[#E21D2D]/20 text-[#FF7A85]"
                  : isWarning
                  ? "border-[#FFC20E] bg-[#FFC20E]/15 text-[#FFD452]"
                  : "border-white/25 bg-[#070C22] text-white"
              }`}
            >
              <Clock className="h-4 w-4" strokeWidth={2.2} />
              <span>{formatCountdown(secondsLeft)}</span>
            </div>

            {activeQ && (
              <button
                type="button"
                onClick={() =>
                  setFlaggedIds((prev) => ({
                    ...prev,
                    [activeQ.id]: !prev[activeQ.id],
                  }))
                }
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold ui-transition ${
                  isFlagged
                    ? "rounded border border-[#FFC20E] bg-[#FFC20E] text-[#0B1230]"
                    : "rail-btn"
                }`}
              >
                <Flag className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>{isFlagged ? "已標記" : "標記待檢查"}</span>
              </button>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                if (unansweredCount > 0 && !confirmUnanswered) {
                  setConfirmUnanswered(true);
                  return;
                }
                void submitExam();
              }}
              className="rail-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold disabled:opacity-50"
            >
              <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>{submitting ? "批改中..." : "交卷批改"}</span>
            </button>
          </div>
        </header>

        {/* Inline Unanswered Confirmation (no window.confirm) */}
        {confirmUnanswered && (
          <div className="rail-frame border-[#FFC20E]/60 bg-[#FFC20E]/15 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
              <AlertTriangle className="h-4 w-4 text-[#FFD452] shrink-0" strokeWidth={2.2} />
              <span>
                尚有 <span className="font-code text-[#FFD452]">{unansweredCount}</span> 題未作答，確定要直接交卷嗎？
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmUnanswered(false)}
                className="rail-btn px-3 py-1.5 text-xs font-bold"
              >
                繼續作答
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void submitExam()}
                className="rail-btn-primary px-3.5 py-1.5 text-xs font-bold"
              >
                確定直接交卷
              </button>
            </div>
          </div>
        )}

        {/* Answer Sheet Strip */}
        <div className="rail-frame p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-code text-[#7E91B8]">
            <span>答題卡 NAVIGATOR（點擊題號快速跳題）</span>
            <span>藍色=已答・黃色=標記待檢查・白框=目前題目</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, idx) => {
              const isCurrent = idx === activeIdx;
              const isDone = Boolean(answers[q.id]);
              const isMark = Boolean(flaggedIds[q.id]);
              let cls =
                "border border-white/20 bg-[#070C22] text-[#B8C5E0] hover:border-white/50";
              let onAccent = false;
              if (isMark) {
                cls = "border border-[#FFC20E] bg-[#FFC20E] text-[#0B1230]";
              } else if (isDone) {
                cls = "border border-[#1E5BFF] bg-[#1E5BFF] text-white";
                onAccent = true;
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  {...(onAccent ? { "data-on-accent": "true" } : {})}
                  className={`h-8 min-w-[34px] rounded px-2 font-code text-xs font-black tabular-nums ui-transition ${cls} ${
                    isCurrent ? "ring-2 ring-white ring-offset-2 ring-offset-[#0B1230]" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Card: Left Prompt/Options, Right Code */}
        {activeQ && (
          <div className="rail-frame p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-white px-2 py-0.5 font-code text-xs font-black text-[#0B1230]">
                  第 {activeIdx + 1} 題
                </span>
                {activeQ.official_ref && (
                  <span className="rounded border border-white/25 bg-[#070C22] px-2 py-0.5 font-code text-xs font-bold text-[#FFD452]">
                    {activeQ.official_ref}
                  </span>
                )}
                <span className="font-code text-xs text-[#7E91B8]">
                  {activeQ.topic_title} ・ {QUESTION_TYPE_LABELS[activeQ.question_type]} ・{" "}
                  {DIFFICULTY_LABELS[activeQ.difficulty]}
                </span>
              </div>
            </div>

            <div className="cockpit-2col-question">
              {/* LEFT: Prompt + Options */}
              <div className="space-y-4 min-w-0">
                <div className="rail-well p-4 space-y-1.5">
                  <div className="font-code text-xs font-bold text-[#7E91B8]">
                    題目（{activeQ.title}）
                  </div>
                  <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                    {activeQ.prompt}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {activeQ.options.map((opt) => {
                    const selected = answers[activeQ.id] === opt.key;
                    const isStruck = Boolean(strikes[activeQ.id]?.[opt.key]);
                    return (
                      <div key={opt.key} className="flex items-stretch gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [activeQ.id]: opt.key }))
                          }
                          className={`flex-1 min-w-0 rounded-md border p-3.5 text-left flex items-start gap-3 ui-transition ${
                            selected
                              ? "border-[#1E5BFF] bg-[#1E5BFF]/20 text-white"
                              : "border-white/20 bg-[#070C22]/75 text-[#B8C5E0] hover:border-white/50 hover:text-white"
                          } ${isStruck ? "opacity-50 line-through" : ""}`}
                        >
                          <span
                            {...(selected ? { "data-on-accent": "true" } : {})}
                            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded font-code text-xs font-black ${
                              selected
                                ? "bg-[#1E5BFF] text-white"
                                : "border border-white/30 text-[#B8C5E0]"
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span className="font-code text-xs sm:text-sm font-bold leading-relaxed break-words">
                            {opt.text}
                          </span>
                        </button>

                        <button
                          type="button"
                          aria-label={isStruck ? `恢復選項 ${opt.key}` : `刪去選項 ${opt.key}`}
                          aria-pressed={isStruck}
                          title={isStruck ? "取消刪去" : "刪去法劃掉此選項"}
                          onClick={() =>
                            setStrikes((prev) => ({
                              ...prev,
                              [activeQ.id]: {
                                ...(prev[activeQ.id] ?? {}),
                                [opt.key]: !prev[activeQ.id]?.[opt.key],
                              },
                            }))
                          }
                          className={`rail-btn shrink-0 px-2 flex items-center justify-center text-xs font-bold ${
                            isStruck ? "text-[#FF7A85]" : "text-[#7E91B8]"
                          }`}
                        >
                          <Strikethrough className="h-3.5 w-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: Python Code + Scratchpad */}
              <div className="min-w-0 space-y-3">
                <PythonCodeView
                  code={activeQ.code}
                  caption={`${activeQ.official_ref ?? `Q${activeIdx + 1}`} — PYTHON 3`}
                />
                <TraceScratchpad key={activeQ.id} />
              </div>
            </div>

            {/* Bottom Prev / Flag / Next */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3.5">
              <button
                type="button"
                disabled={activeIdx <= 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                <span>上一題</span>
              </button>

              <span className="font-code text-xs text-[#7E91B8]">
                可用鍵盤 ← / → 切換題目
              </span>

              <button
                type="button"
                disabled={activeIdx >= questions.length - 1}
                onClick={() =>
                  setActiveIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className="rail-btn-cobalt inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold disabled:opacity-35"
              >
                <span>下一題</span>
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PHASE 3: REPORT CARD
  if (phase === "report" && report) {
    const wrongItems = report.items.filter((it) => !it.isCorrect);
    const visibleItems = reportFilter === "wrong" ? wrongItems : report.items;

    return (
      <div className="space-y-5">
        {/* Score & APCS Level Banner */}
        <section className="rail-frame overflow-hidden">
          <div className="h-1 w-full bg-[#22B14C]" />
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="font-code text-xs font-bold text-[#7E91B8]">
                  EXAM REPORT ・ {report.examTitle}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  模擬考成績診斷報告
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {report.savedToHistory && (
                  <span className="rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-3 py-1.5 font-code text-xs font-bold text-[#4ADE80]">
                    已自動同步至個人進度與錯題本
                  </span>
                )}
                <Link
                  href="/mistakes"
                  className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
                >
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>前往個人錯題本 →</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setPhase("lobby");
                    setReport(null);
                  }}
                  className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>再考一回</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rail-well p-4 space-y-1">
                <div className="font-code text-xs font-bold text-[#7E91B8]">
                  百分制成績
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFD452] tabular-nums">
                  {report.score100} <span className="text-base text-[#B8C5E0]">/ 100</span>
                </div>
              </div>

              <div className="rail-well p-4 space-y-1">
                <div className="font-code text-xs font-bold text-[#7E91B8]">
                  預估 APCS 級分
                </div>
                <div className="inline-flex items-center gap-1.5 font-display text-xl sm:text-2xl font-extrabold text-[#4ADE80]">
                  <Award className="h-5 w-5 shrink-0" strokeWidth={2.2} />
                  <span>{report.apcsLevelLabel}</span>
                </div>
              </div>

              <div className="rail-well p-4 space-y-1">
                <div className="font-code text-xs font-bold text-[#7E91B8]">
                  答對 / 作答題數
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {report.correctCount} / {report.totalCount}
                  <span className="ml-1.5 font-code text-xs text-[#B8C5E0]">
                    （已答 {report.answeredCount}）
                  </span>
                </div>
              </div>

              <div className="rail-well p-4 space-y-1">
                <div className="font-code text-xs font-bold text-[#7E91B8]">
                  總耗時 / 均題速度
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#7AA4FF] tabular-nums">
                  {formatCountdown(report.totalDurationSec)}
                  <span className="ml-1.5 font-code text-xs text-[#B8C5E0]">
                    ({report.avgDurationSec}s/題)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Topic & Question-Type Diagnostic Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rail-frame p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-black text-white border-b border-white/15 pb-2">
              五大主題表現診斷
            </h2>
            <div className="space-y-3">
              {report.byTopic.map((t) => (
                <div key={t.topicSlug} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-white">{t.topicTitle}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-code text-[#B8C5E0] tabular-nums">
                        {t.correct}/{t.total} ({t.accuracy}%)
                      </span>
                      {t.accuracy < 70 && t.topicSlug && (
                        <Link
                          href={`/topics/${t.topicSlug}`}
                          className="rounded border border-[#E21D2D]/50 bg-[#E21D2D]/15 px-1.5 py-0.5 font-code text-[11px] font-bold text-[#FF7A85] hover:text-white"
                        >
                          回單元補強 →
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#070C22]">
                    <div
                      className={`h-full ${
                        t.accuracy >= 70 ? "bg-[#22B14C]" : "bg-[#E21D2D]"
                      }`}
                      style={{ width: `${t.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rail-frame p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-black text-white border-b border-white/15 pb-2">
              APCS 題型精熟分布
            </h2>
            <div className="divide-y divide-white/10">
              {report.byType.map((qt) => (
                <div
                  key={qt.type}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="font-bold text-white">{qt.label}</span>
                  <div className="flex items-center gap-3 font-code tabular-nums">
                    <span className="text-[#B8C5E0]">
                      {qt.correct}/{qt.total}
                    </span>
                    <span
                      className={`font-black ${
                        qt.accuracy >= 70 ? "text-[#4ADE80]" : "text-[#FF7A85]"
                      }`}
                    >
                      {qt.accuracy}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Review Filter + Question-by-Question Review */}
        <section className="space-y-3">
          <div className="rail-frame p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setReportFilter("all")}
                className={`px-3 py-1.5 text-xs font-bold ${
                  reportFilter === "all" ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                全部題目 ({report.items.length})
              </button>
              <button
                type="button"
                onClick={() => setReportFilter("wrong")}
                className={`px-3 py-1.5 text-xs font-bold ${
                  reportFilter === "wrong" ? "rail-btn-primary" : "rail-btn"
                }`}
              >
                只看錯題與未答 ({wrongItems.length})
              </button>
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="rail-frame p-6 text-center text-sm font-bold text-[#4ADE80]">
              全對零失誤！太強了！
            </div>
          ) : (
            visibleItems.map((item, idx) => {
              const traceOpen = Boolean(openTraceIds[item.questionId]);
              return (
                <article
                  key={item.questionId}
                  className="rail-frame p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        data-on-accent="true"
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-code text-xs font-bold ${
                          item.isCorrect
                            ? "bg-[#168A3B] text-white"
                            : "bg-[#E21D2D] text-white"
                        }`}
                      >
                        {item.isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
                        )}
                        <span>{item.isCorrect ? "答對" : "錯誤"}</span>
                      </span>
                      {item.officialRef && (
                        <span className="rounded bg-white px-1.5 py-0.5 font-code text-xs font-bold text-[#0B1230]">
                          {item.officialRef}
                        </span>
                      )}
                      <h3 className="text-sm sm:text-base font-black text-white">
                        {idx + 1}. {item.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 font-code text-xs font-bold">
                      <span className="text-[#B8C5E0]">
                        你的作答：{item.selectedOption ?? "未答"}
                      </span>
                      <span className="text-[#4ADE80]">
                        正解：{item.correctOption}
                      </span>
                    </div>
                  </div>

                  <div className="cockpit-2col-question">
                    <div className="space-y-3 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                        {item.prompt}
                      </p>

                      {!item.isCorrect && item.selectedMisconception && (
                        <div className="rounded border border-[#E21D2D]/45 bg-[#E21D2D]/12 p-3 text-xs text-[#FF7A85] leading-relaxed">
                          <span className="font-black mr-1">選項迷思診斷：</span>
                          {item.selectedMisconception}
                        </div>
                      )}

                      <div className="rail-well p-3 text-xs text-[#B8C5E0] whitespace-pre-line leading-relaxed">
                        <div className="font-code font-bold text-[#FFD452] mb-1">
                          正解解析：
                        </div>
                        {item.explanation}
                      </div>

                      {item.traceSteps.length > 0 && (
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenTraceIds((prev) => ({
                                ...prev,
                                [item.questionId]: !prev[item.questionId],
                              }))
                            }
                            className="rail-btn px-3 py-1.5 text-xs font-bold"
                          >
                            {traceOpen ? "收合單步追蹤" : "展開單步追蹤示範"}
                          </button>
                          {traceOpen && (
                            <div className="mt-2.5">
                              <CodeTraceStepper
                                code={item.code}
                                steps={item.traceSteps}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <PythonCodeView code={item.code} compact />
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Bottom CTA */}
        <footer className="rail-frame p-4 flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/dashboard"
            className="rail-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            <span>回學習進度面板</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setPhase("lobby");
              setReport(null);
            }}
            className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            <span>再考一次模擬考</span>
          </button>
        </footer>
      </div>
    );
  }

  return null;
}
