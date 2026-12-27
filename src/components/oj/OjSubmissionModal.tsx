"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Cpu,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { OjAiFollowupRecord } from "@/lib/oj-ai";
import type { OjSubmissionDetail } from "@/lib/types";
import { OJ_LANGUAGE_LABELS } from "@/lib/types";
import { OjLoadingOverlay } from "./OjLoadingOverlay";
import { OjVerdictBadge } from "./OjVerdictBadge";

const QUICK_FOLLOWUP_PROMPTS = [
  "給一組能戳破這個 bug 的小測資",
  "怎麼用口語引導他自己發現？",
  "只給最小修改的完整程式碼",
  "這份寫法會 TLE 嗎？",
];

interface AiDiagnosisView {
  id: number;
  submission_id: number;
  provider: string;
  model: string;
  diagnosis_md: string;
  created_at: string;
}

function renderAiInline(line: string) {
  const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length >= 2) {
      return (
        <code
          key={i}
          className="rounded border border-white/15 bg-white/[0.06] px-1 py-0.5 font-code text-[0.9em] text-[#FFD452]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length >= 4) {
      return (
        <strong key={i} className="font-bold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function AiMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: Array<{ kind: "code"; lang: string; content: string } | { kind: "line"; line: string }> = [];
  let inCode = false;
  let codeLang = "";
  let codeBuf: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      if (!inCode) {
        inCode = true;
        codeLang = trimmed.slice(3).trim();
        codeBuf = [];
      } else {
        blocks.push({ kind: "code", lang: codeLang, content: codeBuf.join("\n") });
        inCode = false;
        codeLang = "";
        codeBuf = [];
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
    } else {
      blocks.push({ kind: "line", line });
    }
  }
  if (inCode && codeBuf.length > 0) {
    blocks.push({ kind: "code", lang: codeLang, content: codeBuf.join("\n") });
  }

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-white">
      {blocks.map((block, idx) => {
        if (block.kind === "code") {
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded border border-white/15 bg-[#0B1230] p-2.5 font-code text-[11px] leading-relaxed text-[#4ADE80]"
            >
              {block.content}
            </pre>
          );
        }
        const trimmed = block.line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 text-xs font-extrabold text-[#7AA4FF]">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="pt-2 text-sm font-extrabold text-[#7AA4FF]">
              {trimmed.slice(3)}
            </h3>
          );
        }
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="pl-2 flex gap-2">
              <span className="font-code font-bold text-[#7AA4FF] shrink-0 tabular-nums">
                {numMatch[1]}.
              </span>
              <span className="min-w-0">{renderAiInline(numMatch[2])}</span>
            </div>
          );
        }
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={idx} className="pl-3 flex gap-2">
              <span className="text-[#14B8C4] shrink-0">•</span>
              <span className="min-w-0">{renderAiInline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderAiInline(block.line)}</p>;
      })}
    </div>
  );
}

export function formatTaipeiTime(raw: string | null | undefined, includeYear = true): string {
  if (!raw) return "—";
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!m) return raw;
  const utcMs = Date.UTC(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4]),
    Number(m[5]),
    Number(m[6])
  );
  const tw = new Date(utcMs + 8 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const datePart = includeYear
    ? `${tw.getUTCFullYear()}-${pad(tw.getUTCMonth() + 1)}-${pad(tw.getUTCDate())}`
    : `${pad(tw.getUTCMonth() + 1)}/${pad(tw.getUTCDate())}`;
  return `${datePart} ${pad(tw.getUTCHours())}:${pad(tw.getUTCMinutes())}:${pad(tw.getUTCSeconds())}`;
}

interface OjSubmissionModalProps {
  submissionId: number | null;
  initialDetail?: OjSubmissionDetail | null;
  enableTeacherAi?: boolean;
  onOpenAiSettings?: () => void;
  onClose: () => void;
}

export function OjSubmissionModal({
  submissionId,
  initialDetail = null,
  enableTeacherAi = false,
  onOpenAiSettings,
  onClose,
}: OjSubmissionModalProps) {
  const [detail, setDetail] = useState<OjSubmissionDetail | null>(initialDetail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [aiDiag, setAiDiag] = useState<AiDiagnosisView | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNeedsSetup, setAiNeedsSetup] = useState(false);
  const [chatMessages, setChatMessages] = useState<OjAiFollowupRecord[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatPendingQuestion, setChatPendingQuestion] = useState<string | null>(null);
  const [chatElapsedSec, setChatElapsedSec] = useState(0);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const activeSubId = detail?.id ?? null;

  useEffect(() => {
    if (!chatLoading) {
      setChatElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setChatElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [chatLoading]);

  useEffect(() => {
    setAiDiag(null);
    setAiError(null);
    setAiNeedsSetup(false);
    setChatMessages([]);
    setChatInput("");
    setChatLoading(false);
    setChatPendingQuestion(null);
    setChatError(null);
    if (!enableTeacherAi || !activeSubId) return;
    let active = true;
    fetch(`/api/teacher/oj/submissions/${activeSubId}/diagnose`)
      .then(async (res) => {
        if (!res.ok) return null;
        const d = await res.json();
        return {
          diagnosis: (d.diagnosis ?? null) as AiDiagnosisView | null,
          messages: (Array.isArray(d.messages) ? d.messages : []) as OjAiFollowupRecord[],
        };
      })
      .then((payload) => {
        if (!active || !payload) return;
        if (payload.diagnosis) setAiDiag(payload.diagnosis);
        setChatMessages(payload.messages);
      })
      .catch(() => {
        // Ignore background cache load errors
      });
    return () => {
      active = false;
    };
  }, [enableTeacherAi, activeSubId]);

  async function handleRunAiDiagnosis(force = false) {
    if (!activeSubId || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setAiNeedsSetup(false);
    setChatError(null);
    try {
      const res = await fetch(`/api/teacher/oj/submissions/${activeSubId}/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiNeedsSetup(Boolean(data.needsSetup));
        throw new Error(data.error || "AI 分析失敗");
      }
      setAiDiag(data.diagnosis as AiDiagnosisView);
      setChatMessages(Array.isArray(data.messages) ? (data.messages as OjAiFollowupRecord[]) : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI 分析失敗");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSendFollowup(rawQuestion?: string) {
    const q = (rawQuestion ?? chatInput).trim();
    if (!activeSubId || !q || chatLoading) return;
    const fromInput = rawQuestion === undefined;
    setChatLoading(true);
    setChatPendingQuestion(q);
    setChatError(null);
    setAiNeedsSetup(false);
    if (fromInput) setChatInput("");
    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 40);

    try {
      const res = await fetch(`/api/teacher/oj/submissions/${activeSubId}/diagnose/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiNeedsSetup(Boolean(data.needsSetup));
        if (fromInput) setChatInput(q);
        throw new Error(data.error || "AI 追問失敗");
      }
      setChatMessages(Array.isArray(data.messages) ? (data.messages as OjAiFollowupRecord[]) : []);
      window.setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "AI 追問失敗");
    } finally {
      setChatLoading(false);
      setChatPendingQuestion(null);
    }
  }

  async function handleClearFollowups() {
    if (!activeSubId || chatLoading) return;
    setChatError(null);
    try {
      const res = await fetch(`/api/teacher/oj/submissions/${activeSubId}/diagnose/chat`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "清空追問失敗");
      }
      setChatMessages([]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "清空追問失敗");
    }
  }

  async function handleCopyCode() {
    if (!detail?.code) return;
    try {
      await navigator.clipboard.writeText(detail.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  }

  useEffect(() => {
    if (initialDetail) {
      setDetail(initialDetail);
      setError(null);
      return;
    }
    if (!submissionId) {
      setDetail(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    fetch(`/api/oj/submissions/${submissionId}`)
      .then(async (res) => {
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || "無法載入提交詳情");
        return d.submission as OjSubmissionDetail;
      })
      .then((sub) => {
        if (active) setDetail(sub);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "載入失敗");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [submissionId, initialDetail]);

  if (!submissionId && !initialDetail) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="提交紀錄詳情"
      onClick={onClose}
    >
      <div
        className="relative rail-frame max-h-[90vh] w-full max-w-4xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <OjLoadingOverlay
          scoped
          open={aiLoading}
          title="AI 正在分析學生程式碼"
          badge="教師專用 AI 診斷"
          stages={[
            { afterSec: 0, text: "正在整理題目敘述、行號程式碼與失敗測資…" },
            { afterSec: 2.5, text: "AI 正在診斷錯誤原因並規劃完成步驟…" },
            { afterSec: 7, text: "正在產生繁體中文解析、破題清單與課堂引導建議，即將完成…" },
          ]}
        />
        <div className="flex items-center justify-between gap-3 border-b border-white/20 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-code text-xs font-bold text-[#7AA4FF]">
              #{detail?.id ?? submissionId}
            </span>
            {detail && (
              <>
                <OjVerdictBadge verdict={detail.verdict} full />
                <span className="font-code text-sm font-extrabold text-white tabular-nums">
                  {detail.score} / 100
                </span>
                <span className="truncate text-xs font-bold text-[#B8C5E0]">
                  {detail.problem_code} · {detail.problem_title}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="rail-btn p-1.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {loading && (
            <div className="py-10 text-center text-sm text-[#B8C5E0]">載入中…</div>
          )}
          {error && (
            <div className="rounded border border-[#E21D2D]/50 bg-[#E21D2D]/15 p-3 text-sm text-[#FF7A85]">
              {error}
            </div>
          )}
          {detail && !loading && (
            <>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#B8C5E0]">
                {detail.student_name && (
                  <span>
                    學生：<strong className="text-white">{detail.student_name}</strong>{" "}
                    <span className="font-code text-[#7E91B8]">({detail.student_username})</span>
                  </span>
                )}
                <span>
                  語言：<strong className="font-code text-white">{OJ_LANGUAGE_LABELS[detail.language]}</strong>
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {detail.runtime_ms} ms
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Cpu className="h-3.5 w-3.5" />
                  {Math.round(detail.memory_kb / 1024 * 10) / 10} MB
                </span>
                <span className="tabular-nums">
                  通過測資：{detail.passed_cases} / {detail.total_cases}
                </span>
                <span className="font-code text-[#7E91B8]">
                  {formatTaipeiTime(detail.created_at)} (台灣時間)
                </span>
              </div>

              {detail.compile_output && (
                <div className="rail-well border-[#1E5BFF]/40 p-3">
                  <div className="mb-1 text-xs font-bold text-[#7AA4FF]">編譯 / 系統訊息</div>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-code text-xs text-[#FF7A85]">
                    {detail.compile_output}
                  </pre>
                </div>
              )}

              {detail.case_results.length > 0 && (() => {
                const diagCases = detail.case_results.filter(
                  (cr) =>
                    Boolean(cr.stderrPreview) ||
                    (cr.isSample &&
                      cr.verdict !== "AC" &&
                      (cr.actualPreview !== undefined || cr.expectedPreview !== undefined))
                );
                return (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-[#B8C5E0]">測資執行明細</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {detail.case_results.map((cr) => (
                        <div
                          key={`${cr.caseId}-${cr.caseIndex}`}
                          className="rail-well p-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">
                              #{cr.caseIndex}{" "}
                              <span className="font-normal text-[#7E91B8]">
                                {cr.isSample ? "範例" : "隱藏"} · 子題 {cr.subtaskGroup}
                              </span>
                            </div>
                            <div className="font-code text-[11px] text-[#7E91B8] tabular-nums">
                              {cr.runtimeMs} ms · {Math.round((cr.memoryKb / 1024) * 10) / 10} MB
                            </div>
                          </div>
                          <OjVerdictBadge verdict={cr.verdict} />
                        </div>
                      ))}
                    </div>

                    {diagCases.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-[#FF7A85]">
                          錯誤輸出 / 範例輸出比對
                        </div>
                        {diagCases.map((cr) => (
                          <div
                            key={`diag-${cr.caseId}-${cr.caseIndex}`}
                            className="rail-well border-[#E21D2D]/35 p-3 space-y-2 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-code font-bold text-white">
                                測資 #{cr.caseIndex}
                              </span>
                              <span className="text-[11px] text-[#7E91B8]">
                                {cr.isSample ? "公開範例" : "隱藏測資"} · 子題 {cr.subtaskGroup}
                              </span>
                              <OjVerdictBadge verdict={cr.verdict} />
                            </div>
                            {cr.stderrPreview && (
                              <div>
                                <div className="mb-1 text-[10px] font-bold text-[#FF7A85]">
                                  錯誤訊息 (stderr)
                                </div>
                                <pre className="overflow-x-auto whitespace-pre-wrap rounded border border-[#E21D2D]/30 bg-[#E21D2D]/10 p-2 font-code text-[11px] text-[#FF7A85]">
                                  {cr.stderrPreview}
                                </pre>
                              </div>
                            )}
                            {cr.isSample &&
                              cr.verdict !== "AC" &&
                              (cr.actualPreview !== undefined || cr.expectedPreview !== undefined) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <div className="mb-1 text-[10px] font-bold text-[#7E91B8]">
                                      學生輸出 (stdout)
                                    </div>
                                    <pre className="overflow-x-auto whitespace-pre rounded border border-white/15 bg-[#0B1230] p-2 font-code text-[11px] text-white max-h-[140px]">
                                      {cr.actualPreview || "(無輸出)"}
                                    </pre>
                                  </div>
                                  <div>
                                    <div className="mb-1 text-[10px] font-bold text-[#7E91B8]">
                                      預期輸出
                                    </div>
                                    <pre className="overflow-x-auto whitespace-pre rounded border border-white/15 bg-[#0B1230] p-2 font-code text-[11px] text-[#4ADE80] max-h-[140px]">
                                      {cr.expectedPreview ?? ""}
                                    </pre>
                                  </div>
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {enableTeacherAi && (
                <div className="rail-well border-[#14B8C4]/40 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5EEAD4]">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI 錯誤診斷（教師專用）
                      </span>
                      {aiDiag && (
                        <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-code text-[10px] text-[#B8C5E0]">
                          {aiDiag.provider} · {aiDiag.model}
                        </span>
                      )}
                      {aiDiag && (
                        <span className="font-code text-[10px] text-[#7E91B8]">
                          {formatTaipeiTime(aiDiag.created_at, false)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onOpenAiSettings && (
                        <button
                          type="button"
                          onClick={onOpenAiSettings}
                          className="rail-btn px-2 py-1 text-[11px] font-bold"
                        >
                          AI 設定
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleRunAiDiagnosis(Boolean(aiDiag))}
                        disabled={aiLoading}
                        className="rail-btn-cobalt inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold disabled:opacity-50"
                      >
                        {aiLoading ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : aiDiag ? (
                          <RefreshCw className="h-3 w-3" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        <span>
                          {aiLoading
                            ? "AI 分析中…"
                            : aiDiag
                              ? "重新分析"
                              : detail.verdict === "AC"
                                ? "AI 程式碼點評"
                                : "AI 分析錯誤"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {aiError && (
                    <div className="rounded border border-[#E21D2D]/45 bg-[#E21D2D]/12 px-3 py-2 text-xs text-[#FF7A85] flex flex-wrap items-center justify-between gap-2">
                      <span>{aiError}</span>
                      {aiNeedsSetup && onOpenAiSettings && (
                        <button
                          type="button"
                          onClick={onOpenAiSettings}
                          className="rail-btn px-2.5 py-1 text-[11px] font-bold shrink-0"
                        >
                          設定免費 AI Key →
                        </button>
                      )}
                    </div>
                  )}

                  {!aiDiag && !aiLoading && !aiError && (
                    <p className="text-[11px] text-[#B8C5E0]">
                      點擊右側「{detail.verdict === "AC" ? "AI 程式碼點評" : "AI 分析錯誤"}」，系統將自動比對題敘、行號與失敗測資，產出繁體中文錯誤分析、還需完成的步驟清單與課堂引導問句。
                    </p>
                  )}

                  {aiDiag && (
                    <>
                      <AiMarkdown text={aiDiag.diagnosis_md} />

                      {/* Multi-turn follow-up chat */}
                      <div className="mt-3 border-t border-white/15 pt-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7AA4FF]">
                            <MessageSquare className="h-3.5 w-3.5" />
                            接續追問 AI
                          </span>
                          {chatMessages.length > 0 && (
                            <button
                              type="button"
                              onClick={() => void handleClearFollowups()}
                              disabled={chatLoading}
                              className="rail-btn inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold text-[#B8C5E0] disabled:opacity-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>清空追問</span>
                            </button>
                          )}
                        </div>

                        {(chatMessages.length > 0 || chatLoading) && (
                          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                            {chatMessages.map((m) =>
                              m.role === "user" ? (
                                <div key={m.id} className="flex justify-end">
                                  <div className="max-w-[90%] rounded border border-[#1E5BFF]/40 bg-[#1E5BFF]/15 px-3 py-2 text-xs text-white space-y-1">
                                    <div className="flex items-center justify-between gap-3 text-[10px] font-bold text-[#7AA4FF]">
                                      <span>老師提問</span>
                                      <span className="font-code text-[#7E91B8] font-normal">
                                        {formatTaipeiTime(m.created_at, false)}
                                      </span>
                                    </div>
                                    <p className="whitespace-pre-wrap leading-relaxed">
                                      {m.content}
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <div
                                  key={m.id}
                                  className="rounded border border-white/15 bg-[#0B1230]/70 px-3 py-2.5 space-y-1.5"
                                >
                                  <div className="flex flex-wrap items-center gap-2 text-[10px]">
                                    <span className="font-bold text-[#5EEAD4]">AI 回覆</span>
                                    {m.provider && (
                                      <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-code text-[#B8C5E0]">
                                        {m.provider}
                                        {m.model ? ` · ${m.model}` : ""}
                                      </span>
                                    )}
                                  </div>
                                  <AiMarkdown text={m.content} />
                                </div>
                              )
                            )}

                            {chatLoading && chatPendingQuestion && (
                              <>
                                <div className="flex justify-end">
                                  <div className="max-w-[90%] rounded border border-[#1E5BFF]/40 bg-[#1E5BFF]/15 px-3 py-2 text-xs text-white space-y-1">
                                    <div className="text-[10px] font-bold text-[#7AA4FF]">
                                      老師提問
                                    </div>
                                    <p className="whitespace-pre-wrap leading-relaxed">
                                      {chatPendingQuestion}
                                    </p>
                                  </div>
                                </div>
                                <div className="rounded border border-[#14B8C4]/35 bg-[#0B1230]/70 px-3 py-2.5 flex items-center gap-2 text-xs text-[#5EEAD4]">
                                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                                  <span>
                                    AI 正在結合程式碼與上文回答…
                                    {chatElapsedSec >= 2 ? `（${chatElapsedSec}s）` : ""}
                                  </span>
                                </div>
                              </>
                            )}
                            <div ref={chatEndRef} />
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_FOLLOWUP_PROMPTS.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              disabled={chatLoading}
                              onClick={() => void handleSendFollowup(chip)}
                              className="rounded-full border border-white/20 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-[#B8C5E0] hover:border-[#14B8C4] hover:text-white disabled:opacity-45 ui-transition"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>

                        {chatError && (
                          <div className="rounded border border-[#E21D2D]/45 bg-[#E21D2D]/12 px-3 py-2 text-xs text-[#FF7A85] flex flex-wrap items-center justify-between gap-2">
                            <span>{chatError}</span>
                            {aiNeedsSetup && onOpenAiSettings && (
                              <button
                                type="button"
                                onClick={onOpenAiSettings}
                                className="rail-btn px-2.5 py-1 text-[11px] font-bold shrink-0"
                              >
                                設定免費 AI Key →
                              </button>
                            )}
                          </div>
                        )}

                        <div className="flex items-end gap-2">
                          <textarea
                            rows={2}
                            value={chatInput}
                            disabled={chatLoading}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (
                                e.key === "Enter" &&
                                !e.shiftKey &&
                                !e.nativeEvent.isComposing
                              ) {
                                e.preventDefault();
                                void handleSendFollowup();
                              }
                            }}
                            placeholder="繼續問 AI，例如：第 14 行哪裡錯？"
                            className="rail-input flex-1 resize-none px-3 py-2 text-xs leading-relaxed disabled:opacity-60"
                          />
                          <button
                            type="button"
                            disabled={chatLoading || !chatInput.trim()}
                            onClick={() => void handleSendFollowup()}
                            className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold shrink-0 disabled:opacity-45"
                          >
                            {chatLoading ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                            <span>送出</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#B8C5E0]">繳交程式碼</div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold"
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-[#4ADE80]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copied ? "已複製" : "複製程式碼"}</span>
                  </button>
                </div>
                <div className="rail-well overflow-auto max-h-[380px]">
                  <table className="w-full border-collapse font-code text-xs leading-relaxed">
                    <tbody>
                      {detail.code.replace(/\r\n/g, "\n").split("\n").map((line, idx) => (
                        <tr key={idx}>
                          <td className="select-none border-r border-white/10 bg-[#070C22]/80 px-2.5 py-0.5 text-right align-top text-[#7E91B8] tabular-nums w-10">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-0.5 text-white whitespace-pre align-top">
                            {line || " "}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
