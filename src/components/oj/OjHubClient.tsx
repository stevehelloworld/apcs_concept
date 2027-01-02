"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Code2,
  History,
  ListChecks,
  Search,
  Trophy,
  Clock,
  Cpu,
} from "lucide-react";
import type {
  AuthUser,
  Difficulty,
  OjProblemListItem,
  OjScoreboardPayload,
  OjSubmissionSummary,
} from "@/lib/types";
import { OJ_LANGUAGE_LABELS, OJ_LEVEL_LABELS } from "@/lib/types";
import { OjVerdictBadge } from "./OjVerdictBadge";
import { OjSubmissionModal } from "./OjSubmissionModal";

interface OjHubClientProps {
  user: AuthUser | null;
  initialProblems: OjProblemListItem[];
  initialScoreboard: OjScoreboardPayload;
  initialSubmissions: OjSubmissionSummary[];
  runnerMode: "vercel-sandbox" | "local-subprocess";
}

type HubTab = "problems" | "scoreboard" | "submissions";

const DIFF_TONE: Record<Difficulty, string> = {
  basic: "border-[#22B14C]/50 bg-[#22B14C]/15 text-[#4ADE80]",
  medium: "border-[#FFC20E]/50 bg-[#FFC20E]/15 text-[#FFD452]",
  advanced: "border-[#E21D2D]/50 bg-[#E21D2D]/15 text-[#FF7A85]",
};

export function OjHubClient({
  user,
  initialProblems,
  initialScoreboard,
  initialSubmissions,
  runnerMode,
}: OjHubClientProps) {
  const [tab, setTab] = useState<HubTab>("problems");
  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState<"all" | Difficulty>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "AC" | "PA" | "TODO">("all");
  const [sortBy, setSortBy] = useState<"ym-desc" | "ym-asc" | "code">("ym-desc");
  const [scoreboard, setScoreboard] = useState<OjScoreboardPayload>(initialScoreboard);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState<number | null>(null);

  const solvedCount = initialProblems.filter((p) => p.user_status === "AC").length;
  const totalBestScore = initialProblems.reduce(
    (sum, p) => sum + (p.user_best_score ?? 0),
    0
  );
  const maxPossibleScore = initialProblems.length * 100;

  const levelCounts = useMemo(() => {
    let basic = 0;
    let medium = 0;
    let advanced = 0;
    for (const p of initialProblems) {
      if (p.difficulty === "basic") basic += 1;
      else if (p.difficulty === "medium") medium += 1;
      else advanced += 1;
    }
    return { basic, medium, advanced };
  }, [initialProblems]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProblems.filter((p) => {
      if (diffFilter !== "all" && p.difficulty !== diffFilter) return false;
      if (statusFilter === "AC" && p.user_status !== "AC") return false;
      if (statusFilter === "PA" && p.user_status !== "PA") return false;
      if (statusFilter === "TODO" && p.user_status === "AC") return false;
      if (q) {
        const hay = `${p.code} ${p.exam_ym} ${p.title} ${p.tags.join(" ")} ${OJ_LEVEL_LABELS[p.difficulty]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const isYm = (v: string) => /^\d{4}-\d{2}$/.test(v);
    return [...list].sort((a, b) => {
      if (sortBy === "code") return a.code.localeCompare(b.code);
      const aYm = isYm(a.exam_ym) ? a.exam_ym : "";
      const bYm = isYm(b.exam_ym) ? b.exam_ym : "";
      if (aYm && bYm && aYm !== bYm) {
        return sortBy === "ym-desc" ? bYm.localeCompare(aYm) : aYm.localeCompare(bYm);
      }
      if (aYm && !bYm) return -1;
      if (!aYm && bYm) return 1;
      return a.code.localeCompare(b.code);
    });
  }, [initialProblems, search, diffFilter, statusFilter, sortBy]);

  async function handleSelectClass(classId: number) {
    setLoadingBoard(true);
    try {
      const res = await fetch(`/api/oj/scoreboard?classId=${classId}`);
      if (res.ok) {
        const d = (await res.json()) as OjScoreboardPayload;
        setScoreboard(d);
      }
    } finally {
      setLoadingBoard(false);
    }
  }

  useEffect(() => {
    setScoreboard(initialScoreboard);
  }, [initialScoreboard]);

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-6 space-y-5">
      {/* Header Banner */}
      <section className="rail-frame p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-on-accent="true"
              className="inline-flex items-center gap-1 rounded bg-[#168A3B] px-2 py-0.5 font-code text-[11px] font-extrabold text-white"
            >
              <Code2 className="h-3.5 w-3.5" />
              ONLINE JUDGE
            </span>
            <span className="font-code text-xs text-[#B8C5E0]">
              Python 3 · C++ 17 · 子題配分制
            </span>
            <span className="rounded border border-white/20 px-1.5 py-0.5 font-code text-[10px] text-[#7E91B8]">
              {runnerMode === "vercel-sandbox" ? "Vercel Sandbox 隔離執行" : "本機沙盒模式"}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            APCS 實作線上判題系統
          </h1>
          <p className="text-sm text-[#B8C5E0] max-w-2xl">
            支援 ACM / APCS 標準輸入輸出（stdin / stdout）與隱藏測資子題配分。寫完程式可先用公開範例或自訂輸入測試，再一鍵交卷評分。
          </p>
          <div className="pt-1">
            <Link
              href="/exam-sim"
              className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
            >
              <span>練習官方考場系統 / IDLE / Code::Blocks →</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
          <div className="rail-well px-3 py-2.5 text-center">
            <div className="text-[11px] text-[#7E91B8]">題目總數</div>
            <div className="font-display text-2xl font-extrabold text-white tabular-nums">
              {initialProblems.length}
            </div>
          </div>
          <div className="rail-well px-3 py-2.5 text-center">
            <div className="text-[11px] text-[#7E91B8]">已 AC</div>
            <div className="font-display text-2xl font-extrabold text-[#4ADE80] tabular-nums">
              {user ? solvedCount : "—"}
            </div>
          </div>
          <div className="rail-well px-3 py-2.5 text-center">
            <div className="text-[11px] text-[#7E91B8]">累計最高分</div>
            <div className="font-display text-2xl font-extrabold text-[#FFD452] tabular-nums">
              {user ? `${totalBestScore}` : "—"}
            </div>
            {user && maxPossibleScore > 0 && (
              <div className="font-code text-[10px] text-[#7E91B8] tabular-nums">
                / {maxPossibleScore}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: "problems" as const, label: "題目列表", icon: ListChecks },
            { id: "scoreboard" as const, label: "班級記分板", icon: Trophy },
            { id: "submissions" as const, label: "我的提交紀錄", icon: History },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-bold ui-transition ${
                  active ? "text-white" : "text-[#B8C5E0] hover:text-white"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-[#4ADE80]" : ""}`} />
                <span>{item.label}</span>
                <span
                  className={`absolute inset-x-2 bottom-0 h-[2px] ${
                    active ? "bg-[#22B14C]" : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {user?.role === "teacher" && (
          <Link
            href="/teacher/oj"
            className="rail-btn-green inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold mb-1.5"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>教師監看與題庫 →</span>
          </Link>
        )}
      </div>

      {/* Problems Tab */}
      {tab === "problems" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7E91B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜尋年月 (如 2026-06)、題號、標題或標籤…"
                className="w-full rounded border border-white/25 bg-[#070C22]/85 py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#7E91B8] outline-none focus:border-[#1E5BFF]"
              />
            </div>

            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as "all" | Difficulty)}
              aria-label="APCS 等級篩選"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-[#1E5BFF]"
            >
              <option value="all">全部等級 ({initialProblems.length})</option>
              <option value="basic">初級 ({levelCounts.basic})</option>
              <option value="medium">中級 ({levelCounts.medium})</option>
              {levelCounts.advanced > 0 && (
                <option value="advanced">進階 ({levelCounts.advanced})</option>
              )}
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "ym-desc" | "ym-asc" | "code")
              }
              aria-label="排序方式"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-[#1E5BFF]"
            >
              <option value="ym-desc">依年月（新 → 舊）</option>
              <option value="ym-asc">依年月（舊 → 新）</option>
              <option value="code">依題號（P001 →）</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "AC" | "PA" | "TODO")
              }
              aria-label="狀態篩選"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-[#1E5BFF]"
            >
              <option value="all">全部狀態</option>
              <option value="AC">已通過 AC</option>
              <option value="PA">部分得分 PA</option>
              <option value="TODO">未完成</option>
            </select>
          </div>

          <div className="rail-frame overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                  <th className="px-4 py-2.5 font-bold w-24">狀態</th>
                  <th className="px-3 py-2.5 font-bold w-24">場次年月</th>
                  <th className="px-3 py-2.5 font-bold w-20">題號</th>
                  <th className="px-3 py-2.5 font-bold">題目標題與標籤</th>
                  <th className="px-3 py-2.5 font-bold w-20">等級</th>
                  <th className="px-3 py-2.5 font-bold w-28">限制</th>
                  <th className="px-3 py-2.5 font-bold w-24 text-right">通過率</th>
                  <th className="px-4 py-2.5 font-bold w-28 text-right">最高分</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredProblems.map((p) => {
                  const passRate =
                    p.submission_count > 0
                      ? Math.round((p.ac_submission_count / p.submission_count) * 100)
                      : null;
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-white/[0.04] ui-transition"
                    >
                      <td className="px-4 py-3">
                        {p.user_status === "AC" ? (
                          <span className="inline-flex items-center gap-1 font-code text-[11px] font-extrabold text-[#4ADE80]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            AC
                          </span>
                        ) : p.user_status === "PA" ? (
                          <OjVerdictBadge verdict="PA" />
                        ) : p.user_status === "ATTEMPTED" ? (
                          <span className="font-code text-[11px] font-bold text-[#FF7A85]">
                            嘗試中
                          </span>
                        ) : (
                          <span className="font-code text-[11px] text-[#7E91B8]">
                            未作答
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 font-code whitespace-nowrap">
                        {p.exam_ym ? (
                          <span className="rounded border border-[#14B8C4]/45 bg-[#14B8C4]/12 px-1.5 py-0.5 text-[11px] font-bold text-[#5EEAD4] tabular-nums">
                            {p.exam_ym}
                          </span>
                        ) : (
                          <span className="text-[#7E91B8]">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3 font-code font-bold text-[#7AA4FF]">
                        {p.code}
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          href={`/oj/${p.slug}`}
                          className="font-bold text-sm text-white hover:text-[#7AA4FF] ui-transition"
                        >
                          {p.title}
                        </Link>
                        {!p.is_published && (
                          <span className="ml-2 rounded border border-white/25 px-1.5 py-0.5 text-[10px] text-[#FFD452]">
                            草稿
                          </span>
                        )}
                        <div className="mt-1 flex flex-wrap gap-1">
                          {p.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#B8C5E0]"
                            >
                              {tag}
                            </span>
                          ))}
                          {p.class_name && (
                            <span className="rounded border border-[#1E5BFF]/40 bg-[#1E5BFF]/15 px-1.5 py-0.5 text-[10px] text-[#7AA4FF]">
                              {p.class_name}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-bold ${DIFF_TONE[p.difficulty]}`}
                        >
                          {OJ_LEVEL_LABELS[p.difficulty]}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-code text-[11px] text-[#B8C5E0] tabular-nums">
                        <div className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#7E91B8]" />
                          {p.time_limit_ms} ms
                        </div>
                        <div className="inline-flex items-center gap-1 ml-0 sm:block">
                          <Cpu className="h-3 w-3 inline mr-1 text-[#7E91B8]" />
                          {p.memory_limit_mb} MB
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-code text-[#B8C5E0] tabular-nums">
                        {passRate === null ? "—" : `${passRate}%`}
                        <div className="text-[10px] text-[#7E91B8]">
                          {p.ac_submission_count}/{p.submission_count}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="font-code text-sm font-extrabold text-white tabular-nums">
                          {p.user_best_score === null ? "—" : `${p.user_best_score}`}
                        </div>
                        <Link
                          href={`/oj/${p.slug}`}
                          className="text-[11px] font-bold text-[#7AA4FF] hover:underline"
                        >
                          開始作答 →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {filteredProblems.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-[#7E91B8]">
                      找不到符合條件的實作題目。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Scoreboard Tab */}
      {tab === "scoreboard" && (
        <div className="space-y-4">
          {!user ? (
            <div className="rail-frame p-6 text-center space-y-2">
              <p className="text-sm text-[#B8C5E0]">
                登入學生或教師帳號後，即可查看所屬班級的 ACM / APCS 即時記分板。
              </p>
              <Link href="/login" className="rail-btn-primary inline-block px-4 py-2 text-xs font-bold">
                前往登入 →
              </Link>
            </div>
          ) : scoreboard.classes.length === 0 ? (
            <div className="rail-frame p-6 text-center text-sm text-[#B8C5E0]">
              目前尚未加入任何班級，請至「進度」頁輸入教師提供的班級代碼加入班級。
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold text-[#B8C5E0]">選擇班級：</label>
                <select
                  value={scoreboard.selectedClassId ?? ""}
                  onChange={(e) => handleSelectClass(Number(e.target.value))}
                  className="rounded border border-white/25 bg-[#070C22]/85 px-3 py-1.5 text-xs font-bold text-white outline-none focus:border-[#1E5BFF]"
                >
                  {scoreboard.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.join_code})
                    </option>
                  ))}
                </select>
                {loadingBoard && (
                  <span className="text-xs text-[#7E91B8]">更新中…</span>
                )}
              </div>

              <div className="rail-frame overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                      <th className="px-3 py-2.5 font-bold w-14 text-center">排名</th>
                      <th className="px-3 py-2.5 font-bold min-w-[140px]">學生</th>
                      <th className="px-3 py-2.5 font-bold w-20 text-center">AC 題數</th>
                      <th className="px-3 py-2.5 font-bold w-24 text-right">總分</th>
                      <th className="px-3 py-2.5 font-bold w-24 text-right">AC 總耗時</th>
                      {scoreboard.problems.map((p) => (
                        <th key={p.id} className="px-2 py-2.5 text-center font-code min-w-[78px]">
                          <Link
                            href={`/oj/${p.slug}`}
                            title={p.title}
                            className="text-[#7AA4FF] hover:underline"
                          >
                            {p.code}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {scoreboard.rows.map((row) => {
                      const isMe = user.id === row.studentId;
                      return (
                        <tr
                          key={row.studentId}
                          className={isMe ? "bg-[#1E5BFF]/15" : "hover:bg-white/[0.03]"}
                        >
                          <td className="px-3 py-2.5 text-center font-code font-extrabold tabular-nums">
                            {row.rank <= 3 && row.totalScore > 0 ? (
                              <span className="text-[#FFD452]">#{row.rank}</span>
                            ) : (
                              <span className="text-[#B8C5E0]">{row.rank}</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-bold text-white">
                              {row.displayName}
                              {isMe && (
                                <span className="ml-1.5 rounded bg-[#1E5BFF] px-1 py-0.5 text-[10px] text-white" data-on-accent="true">
                                  我
                                </span>
                              )}
                            </div>
                            <div className="font-code text-[10px] text-[#7E91B8]">
                              {row.username}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-center font-code font-extrabold text-[#4ADE80] tabular-nums">
                            {row.solvedCount}
                          </td>
                          <td className="px-3 py-2.5 text-right font-code font-extrabold text-white tabular-nums">
                            {row.totalScore}
                          </td>
                          <td className="px-3 py-2.5 text-right font-code text-[#B8C5E0] tabular-nums">
                            {row.totalRuntimeMs} ms
                          </td>
                          {scoreboard.problems.map((p) => {
                            const cell = row.cells[p.id];
                            if (!cell) {
                              return (
                                <td key={p.id} className="px-2 py-2.5 text-center text-[#7E91B8]">
                                  —
                                </td>
                              );
                            }
                            const tone =
                              cell.status === "AC"
                                ? "bg-[#22B14C]/18 text-[#4ADE80] border-[#22B14C]/40"
                                : cell.status === "PA"
                                  ? "bg-[#FFC20E]/18 text-[#FFD452] border-[#FFC20E]/40"
                                  : "bg-[#E21D2D]/16 text-[#FF7A85] border-[#E21D2D]/40";
                            return (
                              <td key={p.id} className="px-1.5 py-2 text-center">
                                <div className={`rounded border px-1.5 py-1 font-code ${tone}`}>
                                  <div className="font-extrabold tabular-nums">
                                    {cell.bestScore}
                                  </div>
                                  <div className="text-[10px] opacity-80 tabular-nums">
                                    {cell.attempts} 次
                                  </div>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    {scoreboard.rows.length === 0 && (
                      <tr>
                        <td
                          colSpan={5 + scoreboard.problems.length}
                          className="px-4 py-8 text-center text-[#7E91B8]"
                        >
                          此班級目前尚未有學生。
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* My Submissions Tab */}
      {tab === "submissions" && (
        <div className="space-y-4">
          {!user ? (
            <div className="rail-frame p-6 text-center space-y-2">
              <p className="text-sm text-[#B8C5E0]">
                登入帳號後可保存每次交卷結果、得分歷程與程式碼回看。
              </p>
              <Link href="/login" className="rail-btn-primary inline-block px-4 py-2 text-xs font-bold">
                前往登入 →
              </Link>
            </div>
          ) : (
            <div className="rail-frame overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                    <th className="px-4 py-2.5 font-bold w-16">#</th>
                    <th className="px-3 py-2.5 font-bold">題目</th>
                    <th className="px-3 py-2.5 font-bold w-24">結果</th>
                    <th className="px-3 py-2.5 font-bold w-20 text-right">得分</th>
                    <th className="px-3 py-2.5 font-bold w-24">語言</th>
                    <th className="px-3 py-2.5 font-bold w-24 text-right">耗時</th>
                    <th className="px-3 py-2.5 font-bold w-36">提交時間</th>
                    <th className="px-4 py-2.5 font-bold w-20 text-right">檢視</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {initialSubmissions.map((s) => (
                    <tr key={s.id} className="hover:bg-white/[0.04]">
                      <td className="px-4 py-2.5 font-code text-[#7E91B8] tabular-nums">
                        {s.id}
                      </td>
                      <td className="px-3 py-2.5">
                        <Link
                          href={`/oj/${s.problem_slug}`}
                          className="font-bold text-white hover:text-[#7AA4FF]"
                        >
                          <span className="font-code text-[#7AA4FF] mr-1.5">{s.problem_code}</span>
                          {s.problem_title}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5">
                        <OjVerdictBadge verdict={s.verdict} />
                      </td>
                      <td className="px-3 py-2.5 text-right font-code font-extrabold text-white tabular-nums">
                        {s.score}
                      </td>
                      <td className="px-3 py-2.5 font-code text-[#B8C5E0]">
                        {OJ_LANGUAGE_LABELS[s.language]}
                      </td>
                      <td className="px-3 py-2.5 text-right font-code text-[#B8C5E0] tabular-nums">
                        {s.runtime_ms} ms
                      </td>
                      <td className="px-3 py-2.5 font-code text-[11px] text-[#7E91B8]">
                        {s.created_at}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedSubId(s.id)}
                          className="text-xs font-bold text-[#7AA4FF] hover:underline"
                        >
                          查看
                        </button>
                      </td>
                    </tr>
                  ))}
                  {initialSubmissions.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-[#7E91B8]">
                        尚無提交紀錄，快挑選一題開始挑戰吧！
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <OjSubmissionModal
        submissionId={selectedSubId}
        onClose={() => setSelectedSubId(null)}
      />
    </div>
  );
}
