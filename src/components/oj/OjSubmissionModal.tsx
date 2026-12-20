"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Copy, Cpu, X } from "lucide-react";
import type { OjSubmissionDetail } from "@/lib/types";
import { OJ_LANGUAGE_LABELS } from "@/lib/types";
import { OjVerdictBadge } from "./OjVerdictBadge";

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
  onClose: () => void;
}

export function OjSubmissionModal({
  submissionId,
  initialDetail = null,
  onClose,
}: OjSubmissionModalProps) {
  const [detail, setDetail] = useState<OjSubmissionDetail | null>(initialDetail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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
        className="rail-frame max-h-[90vh] w-full max-w-4xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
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
