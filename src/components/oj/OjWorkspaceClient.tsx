"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Cpu,
  History,
  Lightbulb,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  Terminal,
  XCircle,
} from "lucide-react";
import type {
  AuthUser,
  Difficulty,
  OjLanguage,
  OjProblemDetail,
  OjRunResponse,
  OjSubmissionSummary,
  OjSubmitResponse,
} from "@/lib/types";
import { OJ_LANGUAGE_LABELS, OJ_LEVEL_LABELS } from "@/lib/types";
import { OjCodeEditor } from "./OjCodeEditor";
import { OjLoadingOverlay } from "./OjLoadingOverlay";
import { OjVerdictBadge } from "./OjVerdictBadge";
import { OjSubmissionModal } from "./OjSubmissionModal";

interface OjWorkspaceClientProps {
  user: AuthUser | null;
  initialProblem: OjProblemDetail;
  initialSubmissions: OjSubmissionSummary[];
  runnerMode: "vercel-sandbox" | "local-subprocess";
}

type LeftTab = "statement" | "submissions" | "editorial";
type BottomTab = "output" | "judge";

const DIFF_TONE: Record<Difficulty, string> = {
  basic: "border-[#22B14C]/50 bg-[#22B14C]/15 text-[#4ADE80]",
  medium: "border-[#FFC20E]/50 bg-[#FFC20E]/15 text-[#FFD452]",
  advanced: "border-[#E21D2D]/50 bg-[#E21D2D]/15 text-[#FF7A85]",
};

function renderInlineCodeAndBold(line: string) {
  const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length >= 2) {
      return (
        <code
          key={i}
          className="rounded border border-white/15 bg-white/[0.06] px-1 py-0.5 font-code text-[0.92em] text-[#FFD452]"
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

function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed text-white">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 text-sm font-extrabold text-white">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="pt-2 text-base font-extrabold text-white">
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
              <span className="min-w-0">
                {renderInlineCodeAndBold(numMatch[2])}
              </span>
            </div>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <div key={idx} className="pl-3 flex gap-2">
              <span className="text-[#7AA4FF] shrink-0">•</span>
              <span className="min-w-0">
                {renderInlineCodeAndBold(trimmed.slice(2))}
              </span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineCodeAndBold(line)}</p>;
      })}
    </div>
  );
}

export function OjWorkspaceClient({
  user,
  initialProblem,
  initialSubmissions,
  runnerMode,
}: OjWorkspaceClientProps) {
  const [problem, setProblem] = useState<OjProblemDetail>(initialProblem);
  const [submissions, setSubmissions] = useState<OjSubmissionSummary[]>(initialSubmissions);
  const [language, setLanguage] = useState<OjLanguage>("python");
  const [code, setCode] = useState<string>("");
  const [customInput, setCustomInput] = useState<string>(
    initialProblem.samples[0]?.input ?? ""
  );
  const [leftTab, setLeftTab] = useState<LeftTab>("statement");
  const [bottomTab, setBottomTab] = useState<BottomTab>("output");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<OjRunResponse | null>(null);
  const [submitResult, setSubmitResult] = useState<OjSubmitResponse | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [selectedSubId, setSelectedSubId] = useState<number | null>(null);

  const draftKey = (lang: OjLanguage) => `apcs_oj_draft_v2:${problem.slug}:${lang}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey(language));
      if (saved !== null) {
        setCode(saved);
        return;
      }
    } catch {
      // ignore storage errors
    }
    setCode("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, problem.slug]);

  function handleCodeChange(next: string) {
    setCode(next);
    try {
      localStorage.setItem(draftKey(language), next);
    } catch {
      // ignore storage errors
    }
  }

  function handleClearCode() {
    setCode("");
    try {
      localStorage.removeItem(draftKey(language));
    } catch {
      // ignore storage errors
    }
  }

  async function handleCopySample(idx: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleRun(mode: "sample" | "custom") {
    if (running || submitting) return;
    setError(null);
    setRunning(true);
    setBottomTab("output");
    try {
      const res = await fetch("/api/oj/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          code,
          mode,
          customInput: mode === "custom" ? customInput : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "執行失敗");
      }
      setRunResult(data as OjRunResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "程式執行失敗");
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmit() {
    if (running || submitting) return;
    setError(null);
    setSubmitting(true);
    setBottomTab("judge");
    try {
      const res = await fetch("/api/oj/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "提交失敗");
      }
      const subRes = data as OjSubmitResponse;
      setSubmitResult(subRes);

      if (subRes.editorialUnlocked && subRes.editorialMd !== undefined) {
        setProblem((prev) => ({
          ...prev,
          editorial_unlocked: true,
          editorial_md: subRes.editorialMd ?? prev.editorial_md,
          user_status:
            subRes.verdict === "AC"
              ? "AC"
              : prev.user_status === "AC"
                ? "AC"
                : subRes.score > 0
                  ? "PA"
                  : "ATTEMPTED",
          user_best_score:
            prev.user_best_score === null
              ? subRes.score
              : Math.max(prev.user_best_score, subRes.score),
        }));
      }

      if (user && subRes.saved) {
        const listRes = await fetch(`/api/oj/submissions?problemId=${problem.id}`);
        if (listRes.ok) {
          const d = await listRes.json();
          setSubmissions((d.submissions ?? []) as OjSubmissionSummary[]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交判題失敗");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1560px] px-3 sm:px-5 py-4 space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <Link
            href="/oj"
            className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>題庫</span>
          </Link>
          <span className="font-code text-sm font-extrabold text-[#7AA4FF]">
            {problem.code}
          </span>
          {problem.exam_ym && (
            <span className="rounded border border-[#14B8C4]/50 bg-[#14B8C4]/15 px-1.5 py-0.5 font-code text-[11px] font-bold text-[#5EEAD4]">
              {problem.exam_ym}
            </span>
          )}
          <h1 className="text-base sm:text-lg font-extrabold text-white truncate">
            {problem.title}
          </h1>
          <span
            className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${DIFF_TONE[problem.difficulty]}`}
          >
            {OJ_LEVEL_LABELS[problem.difficulty]}
          </span>
          {problem.user_status === "AC" && (
            <OjVerdictBadge verdict="AC" />
          )}
          {problem.user_status === "PA" && (
            <OjVerdictBadge verdict="PA" />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-code text-[#B8C5E0]">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#7E91B8]" />
            {problem.time_limit_ms} ms
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Cpu className="h-3.5 w-3.5 text-[#7E91B8]" />
            {problem.memory_limit_mb} MB
          </span>
          <span className="hidden sm:inline rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-[#7E91B8]">
            {runnerMode === "vercel-sandbox" ? "Vercel Sandbox" : "本機沙盒"}
          </span>
        </div>
      </div>

      {!user && (
        <div className="rounded border border-[#FFC20E]/45 bg-[#FFC20E]/12 px-3 py-2 text-xs text-[#FFD452] flex flex-wrap items-center justify-between gap-2">
          <span>
            目前為訪客模式：可直接試跑與交卷測試，但紀錄不會寫入班級記分板。
          </span>
          <Link href="/login" className="font-bold underline text-white">
            登入保存成績 →
          </Link>
        </div>
      )}

      {/* Main Split Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Statement / Submissions / Editorial */}
        <section className="lg:col-span-5 rail-frame overflow-hidden flex flex-col">
          <div className="flex items-center border-b border-white/20 bg-[#070C22]/80 px-2 overflow-x-auto">
            {[
              { id: "statement" as const, label: "題目說明", icon: Terminal },
              {
                id: "submissions" as const,
                label: `提交紀錄${submissions.length > 0 ? ` (${submissions.length})` : ""}`,
                icon: History,
              },
              {
                id: "editorial" as const,
                label: problem.editorial_unlocked ? "參考解法" : "解法 (AC 解鎖)",
                icon: problem.editorial_unlocked ? Lightbulb : Lock,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = leftTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLeftTab(item.id)}
                  className={`relative inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-xs font-bold ui-transition ${
                    active ? "text-white" : "text-[#B8C5E0] hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  <span
                    className={`absolute inset-x-2 bottom-0 h-[2px] ${
                      active ? "bg-[#E21D2D]" : "bg-transparent"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="p-4 space-y-5 lg:max-h-[820px] lg:overflow-y-auto">
            {leftTab === "statement" && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {problem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#B8C5E0]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xs font-extrabold tracking-wider text-[#7AA4FF]">
                    題目敘述
                  </h2>
                  <SimpleMarkdown text={problem.statement_md} />
                </div>

                {problem.input_format && (
                  <div className="space-y-1.5">
                    <h2 className="text-xs font-extrabold tracking-wider text-[#7AA4FF]">
                      輸入說明
                    </h2>
                    <SimpleMarkdown text={problem.input_format} />
                  </div>
                )}

                {problem.output_format && (
                  <div className="space-y-1.5">
                    <h2 className="text-xs font-extrabold tracking-wider text-[#7AA4FF]">
                      輸出說明
                    </h2>
                    <SimpleMarkdown text={problem.output_format} />
                  </div>
                )}

                {problem.constraints_text && (
                  <div className="space-y-1.5">
                    <h2 className="text-xs font-extrabold tracking-wider text-[#7AA4FF]">
                      資料範圍與限制
                    </h2>
                    <pre className="rail-well p-2.5 font-code text-xs text-white whitespace-pre-wrap">
                      {problem.constraints_text}
                    </pre>
                  </div>
                )}

                {problem.subtasks.length > 0 && (
                  <div className="space-y-1.5">
                    <h2 className="text-xs font-extrabold tracking-wider text-[#7AA4FF]">
                      APCS 子題配分
                    </h2>
                    <div className="rail-well divide-y divide-white/10">
                      {problem.subtasks.map((st) => (
                        <div
                          key={st.group}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-code font-bold text-white mr-2">
                              子題 {st.group}
                            </span>
                            <span className="text-[#B8C5E0]">{st.name}</span>
                            <span className="ml-1.5 text-[11px] text-[#7E91B8]">
                              ({st.caseCount} 筆測資)
                            </span>
                          </div>
                          <span className="font-code font-extrabold text-[#FFD452] shrink-0 tabular-nums">
                            {st.points} 分
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {problem.samples.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-extrabold tracking-wider text-[#7AA4FF]">
                      範例輸入與輸出
                    </h2>
                    {problem.samples.map((sample, idx) => (
                      <div key={idx} className="rail-well p-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-code text-xs font-extrabold text-white">
                            範例 #{idx + 1}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopySample(idx, sample.input)}
                              className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold"
                            >
                              {copiedIdx === idx ? (
                                <Check className="h-3 w-3 text-[#4ADE80]" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedIdx === idx ? "已複製" : "複製輸入"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCustomInput(sample.input);
                                setBottomTab("output");
                              }}
                              className="rail-btn px-2 py-1 text-[11px] font-bold text-[#7AA4FF]"
                            >
                              帶入測試區
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <div className="mb-1 text-[11px] font-bold text-[#7E91B8]">
                              輸入 (stdin)
                            </div>
                            <pre className="rounded border border-white/15 bg-[#0B1230] p-2 font-code text-xs text-white overflow-x-auto whitespace-pre">
                              {sample.input}
                            </pre>
                          </div>
                          <div>
                            <div className="mb-1 text-[11px] font-bold text-[#7E91B8]">
                              輸出 (stdout)
                            </div>
                            <pre className="rounded border border-white/15 bg-[#0B1230] p-2 font-code text-xs text-[#4ADE80] overflow-x-auto whitespace-pre">
                              {sample.output}
                            </pre>
                          </div>
                        </div>

                        {sample.explanation && (
                          <div className="text-xs text-[#B8C5E0] whitespace-pre-line leading-relaxed">
                            說明：{sample.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {leftTab === "submissions" && (
              <div className="space-y-2">
                {!user ? (
                  <p className="py-6 text-center text-xs text-[#7E91B8]">
                    登入後即可在此查看本題歷次提交紀錄與程式碼。
                  </p>
                ) : submissions.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#7E91B8]">
                    本題尚無提交紀錄。
                  </p>
                ) : (
                  submissions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSubId(s.id)}
                      className="w-full text-left rail-well p-2.5 flex items-center justify-between gap-2 hover:border-white/40 ui-transition"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <OjVerdictBadge verdict={s.verdict} />
                          <span className="font-code text-xs font-extrabold text-white tabular-nums">
                            {s.score} 分
                          </span>
                          <span className="font-code text-[11px] text-[#B8C5E0]">
                            {OJ_LANGUAGE_LABELS[s.language]}
                          </span>
                        </div>
                        <div className="font-code text-[10px] text-[#7E91B8] tabular-nums">
                          {s.runtime_ms} ms · 通過 {s.passed_cases}/{s.total_cases} · {s.created_at}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#7AA4FF] shrink-0">
                        查看 →
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {leftTab === "editorial" && (
              <div>
                {problem.editorial_unlocked ? (
                  problem.editorial_md ? (
                    <SimpleMarkdown text={problem.editorial_md} />
                  ) : (
                    <p className="text-xs text-[#7E91B8]">此題尚未提供文字解題提示。</p>
                  )
                ) : (
                  <div className="rail-well p-6 text-center space-y-2">
                    <Lock className="mx-auto h-6 w-6 text-[#FFD452]" />
                    <div className="text-sm font-bold text-white">
                      先挑戰看看吧！
                    </div>
                    <p className="text-xs text-[#B8C5E0]">
                      取得本題 <strong className="text-[#4ADE80]">AC（100 分）</strong> 後將自動解鎖官方參考解法與複雜度分析。
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right: Code Editor + Runner + Judge Results */}
        <section className="lg:col-span-7 space-y-3 min-w-0">
          {/* Toolbar */}
          <div className="rail-frame p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(["python", "cpp"] as OjLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded px-3 py-1.5 font-code text-xs font-extrabold ui-transition ${
                    language === lang
                      ? "bg-[#1E5BFF] text-white"
                      : "rail-btn text-[#B8C5E0]"
                  }`}
                  data-on-accent={language === lang ? "true" : undefined}
                >
                  {OJ_LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleClearCode}
              className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>清空程式碼</span>
            </button>
          </div>

          <OjCodeEditor
            value={code}
            onChange={handleCodeChange}
            language={language}
            onRunShortcut={() => handleRun("sample")}
            disabled={running || submitting}
          />

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleRun("sample")}
                disabled={running || submitting}
                className="rail-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold disabled:opacity-50"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#14B8C4]" />
                )}
                <span>試跑範例</span>
              </button>

              <button
                type="button"
                onClick={() => handleRun("custom")}
                disabled={running || submitting}
                className="rail-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold disabled:opacity-50"
              >
                <Terminal className="h-3.5 w-3.5 text-[#FFD452]" />
                <span>自訂輸入執行</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={running || submitting}
              className="rail-btn-green inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>{submitting ? "判題中…" : "交卷評分"}</span>
            </button>
          </div>

          {error && (
            <div className="rounded border border-[#E21D2D]/55 bg-[#E21D2D]/16 px-3 py-2 text-xs text-[#FF7A85]">
              {error}
            </div>
          )}

          {/* Console / Judge Result Panel */}
          <div className="rail-frame overflow-hidden">
            <div className="flex items-center border-b border-white/20 bg-[#070C22]/80 px-2">
              <button
                type="button"
                onClick={() => setBottomTab("output")}
                className={`relative px-3.5 py-2 text-xs font-bold ${
                  bottomTab === "output" ? "text-white" : "text-[#B8C5E0]"
                }`}
              >
                執行輸出與自訂測資
                {bottomTab === "output" && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#1E5BFF]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setBottomTab("judge")}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold ${
                  bottomTab === "judge" ? "text-white" : "text-[#B8C5E0]"
                }`}
              >
                <span>判題結果與子題配分</span>
                {submitResult && <OjVerdictBadge verdict={submitResult.verdict} />}
                {bottomTab === "judge" && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#22B14C]" />
                )}
              </button>
            </div>

            <div className="p-3.5 space-y-3">
              {bottomTab === "output" && (
                <>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#B8C5E0]">
                      自訂輸入 (stdin)
                    </label>
                    <textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      rows={3}
                      spellCheck={false}
                      className="w-full rounded border border-white/20 bg-[#070C22]/90 p-2 font-code text-xs text-white outline-none focus:border-[#1E5BFF]"
                      placeholder="在此貼上自訂測試資料，按「自訂輸入執行」即可查看輸出…"
                    />
                  </div>

                  {running && (
                    <div className="flex items-center gap-2 text-xs text-[#7AA4FF]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>
                        正在執行（{OJ_LANGUAGE_LABELS[language]}，
                        {language === "cpp" && runnerMode === "vercel-sandbox"
                          ? "首次 C++ 編譯環境暖機可能需 10–25 秒"
                          : "請稍候"}
                        ）…
                      </span>
                    </div>
                  )}

                  {runResult && !running && (
                    <div className="space-y-3">
                      {runResult.compileError ? (
                        <div className="rail-well border-[#1E5BFF]/50 p-3">
                          <div className="mb-1 text-xs font-bold text-[#7AA4FF]">
                            編譯 / 語法錯誤
                          </div>
                          <pre className="overflow-x-auto whitespace-pre-wrap font-code text-xs text-[#FF7A85]">
                            {runResult.compileError}
                          </pre>
                        </div>
                      ) : (
                        runResult.results.map((r) => (
                          <div key={r.index} className="rail-well p-3 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{r.label}</span>
                                <OjVerdictBadge verdict={r.verdict} />
                              </div>
                              <span className="font-code text-[11px] text-[#7E91B8] tabular-nums">
                                {r.runtimeMs} ms · {Math.round((r.memoryKb / 1024) * 10) / 10} MB
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              <div>
                                <div className="mb-1 text-[10px] font-bold text-[#7E91B8]">
                                  實際輸出 (stdout)
                                </div>
                                <pre className="rounded border border-white/15 bg-[#0B1230] p-2 font-code text-xs text-white overflow-x-auto whitespace-pre max-h-[160px]">
                                  {r.stdout || "(無輸出)"}
                                </pre>
                              </div>
                              {r.expected !== undefined && (
                                <div>
                                  <div className="mb-1 text-[10px] font-bold text-[#7E91B8]">
                                    預期輸出
                                  </div>
                                  <pre className="rounded border border-white/15 bg-[#0B1230] p-2 font-code text-xs text-[#4ADE80] overflow-x-auto whitespace-pre max-h-[160px]">
                                    {r.expected}
                                  </pre>
                                </div>
                              )}
                            </div>

                            {r.stderr && (
                              <div>
                                <div className="mb-1 text-[10px] font-bold text-[#FF7A85]">
                                  錯誤輸出 (stderr)
                                </div>
                                <pre className="rounded border border-[#E21D2D]/35 bg-[#E21D2D]/10 p-2 font-code text-xs text-[#FF7A85] overflow-x-auto whitespace-pre-wrap max-h-[140px]">
                                  {r.stderr}
                                </pre>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </>
              )}

              {bottomTab === "judge" && (
                <>
                  {submitting && (
                    <div className="flex items-center gap-2 py-4 text-xs text-[#4ADE80]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>正在以公開範例與隱藏測資進行隔離判題…</span>
                    </div>
                  )}

                  {!submitting && !submitResult && (
                    <div className="py-5 text-center text-xs text-[#7E91B8]">
                      點擊「交卷評分」後，系統將執行所有子題測資並計算 APCS 0–100 分成績。
                    </div>
                  )}

                  {!submitting && submitResult && (
                    <div className="space-y-3">
                      <div className="rail-well p-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {submitResult.verdict === "AC" ? (
                            <CheckCircle2 className="h-7 w-7 text-[#4ADE80] shrink-0" />
                          ) : (
                            <XCircle className="h-7 w-7 text-[#FF7A85] shrink-0" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <OjVerdictBadge verdict={submitResult.verdict} full />
                              {submitResult.saved && (
                                <span className="text-[11px] text-[#4ADE80]">
                                  已存入提交紀錄
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-code text-[11px] text-[#B8C5E0] tabular-nums">
                              通過 {submitResult.passedCases} / {submitResult.totalCases} 筆測資 · 最大耗時{" "}
                              {submitResult.runtimeMs} ms · 峰值記憶體{" "}
                              {Math.round((submitResult.memoryKb / 1024) * 10) / 10} MB
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-[10px] text-[#7E91B8]">APCS 得分</div>
                          <div className="font-display text-3xl font-extrabold text-white tabular-nums">
                            {submitResult.score}
                            <span className="text-base text-[#7E91B8]"> / 100</span>
                          </div>
                        </div>
                      </div>

                      {submitResult.compileOutput && (
                        <div className="rail-well border-[#1E5BFF]/50 p-3">
                          <div className="mb-1 text-xs font-bold text-[#7AA4FF]">
                            編譯 / 系統訊息
                          </div>
                          <pre className="overflow-x-auto whitespace-pre-wrap font-code text-xs text-[#FF7A85]">
                            {submitResult.compileOutput}
                          </pre>
                        </div>
                      )}

                      {submitResult.subtasks.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {submitResult.subtasks.map((st) => (
                            <div
                              key={st.group}
                              className={`rounded border p-2.5 text-xs ${
                                st.passed
                                  ? "border-[#22B14C]/50 bg-[#22B14C]/12"
                                  : "border-white/15 bg-[#070C22]/70"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-white truncate">
                                  子題 {st.group}：{st.name}
                                </span>
                                <span
                                  className={`font-code font-extrabold shrink-0 tabular-nums ${
                                    st.passed ? "text-[#4ADE80]" : "text-[#FFD452]"
                                  }`}
                                >
                                  {st.earned} / {st.points}
                                </span>
                              </div>
                              <div className="mt-1 font-code text-[11px] text-[#B8C5E0] tabular-nums">
                                通過 {st.passedCases} / {st.totalCases} 筆
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {submitResult.caseResults.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {submitResult.caseResults.map((cr) => (
                            <div
                              key={cr.caseId}
                              className="rail-well px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-code font-bold text-white">
                                  #{cr.caseIndex}{" "}
                                  <span className="text-[10px] font-normal text-[#7E91B8]">
                                    {cr.isSample ? "範例" : "隱藏"}
                                  </span>
                                </div>
                                <div className="font-code text-[10px] text-[#7E91B8] tabular-nums">
                                  {cr.runtimeMs} ms
                                </div>
                              </div>
                              <OjVerdictBadge verdict={cr.verdict} />
                            </div>
                          ))}
                        </div>
                      )}

                      {submitResult.verdict === "AC" && problem.editorial_md && (
                        <div className="rounded border border-[#22B14C]/45 bg-[#22B14C]/12 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#4ADE80]">
                            恭喜 AC！已解鎖本題參考解法與複雜度分析。
                          </span>
                          <button
                            type="button"
                            onClick={() => setLeftTab("editorial")}
                            className="rail-btn px-2.5 py-1 text-xs font-bold"
                          >
                            查看參考解法 →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      <OjSubmissionModal
        submissionId={selectedSubId}
        onClose={() => setSelectedSubId(null)}
      />

      <OjLoadingOverlay
        open={running || submitting}
        title={submitting ? "正在交卷評分（公開 + 隱藏測資）" : "正在執行程式碼"}
        badge={`${OJ_LANGUAGE_LABELS[language]} · ${
          runnerMode === "vercel-sandbox" ? "Vercel Sandbox" : "本機沙盒"
        }`}
        stages={[
          { afterSec: 0, text: "正在連線隔離判題沙盒，請勿關閉視窗…" },
          { afterSec: 2, text: "正在編譯並逐筆執行測資…" },
          {
            afterSec: 6,
            text:
              language === "cpp" && runnerMode === "vercel-sandbox"
                ? "C++ 沙盒環境首次暖機中（約需 10–20 秒），系統正常運作中…"
                : "多組測資隔離判題中，即將完成，請稍候…",
          },
        ]}
      />
    </div>
  );
}
