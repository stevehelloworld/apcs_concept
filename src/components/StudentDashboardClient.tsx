"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  PlusCircle,
  RefreshCw,
  Target,
} from "lucide-react";
import { getTopicTheme, QUESTION_TYPE_PAD_CODES } from "@/lib/topic-theme";
import type { StudentDashboardPayload } from "@/lib/types";
import { QUESTION_TYPE_LABELS } from "@/lib/types";

interface StudentDashboardClientProps {
  initialData: StudentDashboardPayload;
}

export function StudentDashboardClient({ initialData }: StudentDashboardClientProps) {
  const router = useRouter();
  const [data, setData] = useState<StudentDashboardPayload>(initialData);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinSuccess, setJoinSuccess] = useState<string | null>(null);

  async function refreshDashboard() {
    const res = await fetch("/api/student/dashboard");
    if (res.ok) {
      const next = (await res.json()) as StudentDashboardPayload;
      setData(next);
    }
  }

  async function handleJoinClass(e: React.FormEvent) {
    e.preventDefault();
    setJoinError(null);
    setJoinSuccess(null);
    setJoining(true);

    try {
      const res = await fetch("/api/student/classes/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joinCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setJoinError(json.error ?? "無法加入班級，請確認代碼。");
        return;
      }
      setJoinSuccess(`已加入「${json.joinedClass.name}」`);
      setJoinCode("");
      await refreshDashboard();
      router.refresh();
    } catch {
      setJoinError("網路連線異常");
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:py-8 space-y-6">
      {/* Compact Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-3xl font-extrabold text-white">
            {data.user.display_name}
          </h1>
          <span className="rounded bg-[#070C22] border border-white/20 px-2 py-0.5 font-code text-xs font-bold text-[#B8C5E0]">
            {data.user.username}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refreshDashboard}
            className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
            <span>同步</span>
          </button>
          <Link
            href="/exam"
            className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
          >
            <span>全真模考</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </Link>
          <Link
            href="/practice"
            className="rail-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
          >
            <span>刷題</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </Link>
        </div>
      </header>

      {/* Today's Study Prescription Card */}
      {(() => {
        if (data.recentWrong.length > 0) {
          return (
            <section className="rail-frame p-4 sm:p-5 border-[#FFC20E]/55 bg-[#FFC20E]/12 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#FFC20E] text-[#0B1230]">
                  <Target className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div className="space-y-0.5 min-w-0">
                  <div className="font-code text-xs font-black text-[#FFD452]">
                    今日建議衝刺任務
                  </div>
                  <div className="text-sm sm:text-base font-black text-white">
                    先消滅 {data.recentWrong.length} 題待訂正錯題，再繼續往下推進進度！
                  </div>
                  <p className="text-xs text-[#B8C5E0]">
                    重新答對錯題會自動歸檔至已訂正清單，考前複習效率最高。
                  </p>
                </div>
              </div>
              <Link
                href="/mistakes"
                className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold shrink-0"
              >
                <span>前往個人錯題本</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </Link>
            </section>
          );
        }

        const weakByAcc = [...data.topicMastery]
          .filter((t) => t.accuracy !== null && t.accuracy < 70)
          .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100))[0];
        const weakByCoverage = [...data.topicMastery]
          .filter((t) => t.solvedCorrect < t.totalQuestions)
          .sort(
            (a, b) =>
              a.solvedCorrect / Math.max(1, a.totalQuestions) -
              b.solvedCorrect / Math.max(1, b.totalQuestions)
          )[0];
        const weakTopic = weakByAcc ?? weakByCoverage;

        if (weakTopic) {
          return (
            <section className="rail-frame p-4 sm:p-5 border-[#1E5BFF]/55 bg-[#1E5BFF]/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <span
                  data-on-accent="true"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#1E5BFF] text-white"
                >
                  <Target className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div className="space-y-0.5 min-w-0">
                  <div className="font-code text-xs font-black text-[#7AA4FF]">
                    今日建議衝刺任務
                  </div>
                  <div className="text-sm sm:text-base font-black text-white">
                    建議優先補強「{weakTopic.title}」（已完成 {weakTopic.solvedCorrect}/
                    {weakTopic.totalQuestions} 題）
                  </div>
                  <p className="text-xs text-[#B8C5E0]">
                    可先重看白板觀念與單步追蹤，再集中刷本主題 5 題建立穩定度。
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={`/topics/${weakTopic.slug}`}
                  className="rail-btn inline-flex items-center gap-1 px-3 py-2 text-xs font-bold"
                >
                  <span>複習觀念</span>
                </Link>
                <Link
                  href={`/practice?topic=${weakTopic.slug}`}
                  className="rail-btn-cobalt inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
                >
                  <span>刷本主題題庫</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </Link>
              </div>
            </section>
          );
        }

        return (
          <section className="rail-frame p-4 sm:p-5 border-[#22B14C]/55 bg-[#22B14C]/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <span
                data-on-accent="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#168A3B] text-white"
              >
                <Award className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div className="space-y-0.5 min-w-0">
                <div className="font-code text-xs font-black text-[#4ADE80]">
                  今日建議衝刺任務
                </div>
                <div className="text-sm sm:text-base font-black text-white">
                  全主題已達成高度精熟！立即挑戰 25 題全真限時模擬考衝刺 5 級分
                </div>
              </div>
            </div>
            <Link
              href="/exam"
              className="rail-btn-green inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold shrink-0"
            >
              <span>開始 25 題模考</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </Link>
          </section>
        );
      })()}

      {/* 4-Column Porcelain-Ruled KPI Strip */}
      <section className="rail-frame grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/15">
        <div className="p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">破關</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-white tabular-nums">
            {data.stats.uniqueSolved} / {data.stats.totalVisibleQuestions}
          </div>
        </div>
        <div className="p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">作答</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-white tabular-nums">
            {data.stats.totalAttempts}
          </div>
        </div>
        <div className="p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">正確率</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-[#4ADE80] tabular-nums">
            {data.stats.totalAttempts > 0 ? `${data.stats.accuracy}%` : "—"}
          </div>
        </div>
        <div className="p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">均時</div>
          <div className="mt-1 font-display text-3xl font-extrabold text-[#7AA4FF] tabular-nums">
            {data.stats.avgDurationSec > 0 ? `${data.stats.avgDurationSec}s` : "—"}
          </div>
        </div>
      </section>

      {/* Line Mastery + Exam Type Mastery */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rail-frame p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
            <h2 className="font-display text-base font-extrabold tracking-wide text-white">
              路線進度
            </h2>
            <Link
              href="/topics"
              className="font-code text-xs font-bold text-[#B8C5E0] hover:text-white"
            >
              路線圖 →
            </Link>
          </div>
          <div className="space-y-3">
            {data.topicMastery.map((t, idx) => {
              const theme = getTopicTheme(t.slug, idx);
              const pct =
                t.totalQuestions > 0
                  ? Math.round((t.solvedCorrect / t.totalQuestions) * 100)
                  : 0;
              return (
                <div key={t.topicId} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/topics/${t.slug}`}
                      className="inline-flex items-center gap-2 font-bold text-white hover:underline truncate"
                    >
                      <span
                        className="rounded px-1.5 py-0.5 font-code text-[10px] font-bold shrink-0"
                        style={{
                          backgroundColor: theme.hex,
                          color: theme.buttonText,
                        }}
                      >
                        {theme.code}
                      </span>
                      <span className="truncate">{t.title}</span>
                    </Link>
                    <span className="font-code text-[#B8C5E0] tabular-nums shrink-0">
                      {t.solvedCorrect}/{t.totalQuestions}
                      {t.accuracy !== null ? ` · ${t.accuracy}%` : ""}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#070C22]">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: theme.hex }}
                      className="h-full ui-transition"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rail-frame p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
            <h2 className="font-display text-base font-extrabold tracking-wide text-white">
              題型正確率
            </h2>
            <Link
              href="/practice"
              className="font-code text-xs font-bold text-[#B8C5E0] hover:text-white"
            >
              特訓 →
            </Link>
          </div>
          <div className="divide-y divide-white/10">
            {data.typeMastery.map((tm) => (
              <Link
                key={tm.type}
                href={`/practice?type=${tm.type}`}
                className="flex items-center justify-between py-2.5 px-1.5 hover:bg-white/[0.04] rounded ui-transition text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-white px-1.5 py-0.5 font-code text-[10px] font-bold text-[#0B1230]">
                    {QUESTION_TYPE_PAD_CODES[tm.type]}
                  </span>
                  <span className="font-bold text-white">{tm.label}</span>
                  <span className="font-code text-[#7E91B8] tabular-nums">
                    {tm.correct}/{tm.attempts}
                  </span>
                </div>
                <span
                  className={`font-display text-sm font-extrabold tabular-nums ${
                    tm.accuracy === null
                      ? "text-[#7E91B8]"
                      : tm.accuracy >= 70
                      ? "text-[#4ADE80]"
                      : "text-[#FF7A85]"
                  }`}
                >
                  {tm.accuracy !== null ? `${tm.accuracy}%` : "—"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Classes & Assignments */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rail-frame p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
            <h2 className="font-display text-base font-extrabold tracking-wide text-white">
              所屬班級
            </h2>
          </div>

          <form onSubmit={handleJoinClass} className="flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="輸入教師提供的班級代碼"
              className="rail-input flex-1 px-3 py-1.5 font-code text-xs uppercase"
            />
            <button
              type="submit"
              disabled={joining || !joinCode.trim()}
              className="rail-btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-45"
            >
              <PlusCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>{joining ? "加入中" : "加入"}</span>
            </button>
          </form>

          {joinError && (
            <div className="flex items-center gap-1.5 rounded border border-[#E21D2D]/50 bg-[#E21D2D]/15 px-3 py-2 text-xs text-[#FF7A85]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>{joinError}</span>
            </div>
          )}
          {joinSuccess && (
            <div className="flex items-center gap-1.5 rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-3 py-2 text-xs text-[#4ADE80]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>{joinSuccess}</span>
            </div>
          )}

          {data.classes.length === 0 ? (
            <div className="rail-well p-3 text-xs text-[#7E91B8]">
              尚無班級，輸入代碼加入
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {data.classes.map((cls) => (
                <div key={cls.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <div className="font-bold text-white">{cls.name}</div>
                    <div className="text-[#7E91B8]">{cls.teacher_name}</div>
                  </div>
                  <span className="rounded bg-[#070C22] border border-white/20 px-2 py-0.5 font-code font-bold text-[#B8C5E0]">
                    {cls.join_code}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 rail-frame p-4 sm:p-5 space-y-3">
          <div className="border-b border-white/15 pb-2.5">
            <h2 className="font-display text-base font-extrabold tracking-wide text-white">
              班級作業 ({data.assignments.length})
            </h2>
          </div>

          {data.assignments.length === 0 ? (
            <div className="rail-well p-4 text-xs text-[#7E91B8]">
              目前無指派作業
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {data.assignments.map((a) => {
                const donePct =
                  a.question_count > 0
                    ? Math.round((a.completed_count / a.question_count) * 100)
                    : 0;
                return (
                  <div key={a.id} className="py-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#070C22] border border-white/20 px-2 py-0.5 font-code text-[11px] font-bold text-[#B8C5E0]">
                          {a.class_name}
                        </span>
                        <span className="text-sm font-bold text-white">
                          {a.title}
                        </span>
                        {a.due_date && (
                          <span className="font-code text-xs text-[#7E91B8]">
                            截止 {a.due_date}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/practice?assignmentId=${a.id}`}
                        className="rail-btn-primary inline-flex items-center gap-1 px-3 py-1 text-xs font-bold"
                      >
                        <span>
                          {a.completed_count >= a.question_count ? "重練" : "作答"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </Link>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#070C22]">
                        <div
                          style={{ width: `${donePct}%` }}
                          className="h-full bg-[#22B14C]"
                        />
                      </div>
                      <span className="font-code text-[#B8C5E0] tabular-nums">
                        {a.completed_count}/{a.question_count}（對 {a.correct_count}）
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Exam History & APCS Level Trend */}
      <section className="rail-frame p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
          <h2 className="font-display text-base font-extrabold tracking-wide text-white">
            歷次模擬考成績與級分紀錄 ({data.examHistory.length})
          </h2>
          <Link
            href="/exam"
            className="rail-btn inline-flex items-center gap-1 px-3 py-1 text-xs font-bold"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[#FFD452]" strokeWidth={2.2} />
            <span>參加限時模擬考 →</span>
          </Link>
        </div>

        {data.examHistory.length === 0 ? (
          <div className="rail-well p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#B8C5E0]">
              尚無模擬考紀錄，立即來場計時模擬考建立你的 APCS 級分基準！
            </span>
            <Link href="/exam" className="rail-btn-cobalt px-3 py-1.5 font-bold">
              前往模考 →
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.examHistory.map((ex) => {
              const mm = String(Math.floor(ex.totalDurationSec / 60)).padStart(2, "0");
              const ss = String(ex.totalDurationSec % 60).padStart(2, "0");
              return (
                <div
                  key={ex.id}
                  className="rail-well p-3 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        data-on-accent="true"
                        className={`rounded px-2 py-0.5 font-code text-[11px] font-black shrink-0 ${
                          ex.apcsLevel >= 4
                            ? "bg-[#168A3B] text-white"
                            : ex.apcsLevel === 3
                            ? "bg-[#1E5BFF] text-white"
                            : "bg-[#E21D2D] text-white"
                        }`}
                      >
                        APCS {ex.apcsLevel} 級分
                      </span>
                      <span className="font-bold text-white truncate">
                        {ex.examTitle}
                      </span>
                      <span className="font-code text-[#7E91B8]">
                        {ex.createdAt}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 font-code font-bold tabular-nums shrink-0">
                      <span className="text-[#B8C5E0]">
                        {ex.correctCount}/{ex.totalCount} 題
                      </span>
                      <span className="text-[#7AA4FF]">用時 {mm}:{ss}</span>
                      <span className="text-[#FFD452]">{ex.score100} 分</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B1230]">
                    <div
                      className={`h-full ${
                        ex.score100 >= 75
                          ? "bg-[#22B14C]"
                          : ex.score100 >= 60
                          ? "bg-[#1E5BFF]"
                          : "bg-[#E21D2D]"
                      }`}
                      style={{ width: `${ex.score100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Wrong Questions Queue */}
      <section className="rail-frame p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
          <h2 className="font-display text-base font-extrabold tracking-wide text-white">
            待訂正站點 ({data.recentWrong.length})
          </h2>
          <Link
            href="/mistakes"
            className="rail-btn inline-flex items-center gap-1 px-3 py-1 text-xs font-bold"
          >
            <span>開啟個人錯題本 →</span>
          </Link>
        </div>

        {data.recentWrong.length === 0 ? (
          <div className="rail-well p-4 text-xs font-bold text-[#4ADE80]">
            無待訂正錯題
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {data.recentWrong.map((w) => (
              <div
                key={w.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="space-y-1 min-w-0 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {w.officialRef && (
                      <span className="rounded bg-white px-1.5 py-0.5 font-code text-[11px] font-bold text-[#0B1230]">
                        {w.officialRef}
                      </span>
                    )}
                    <span className="font-bold text-white">{w.title}</span>
                    <span className="text-[#7E91B8]">{w.topicTitle}</span>
                    <span className="font-code font-bold text-[#FF7A85]">
                      誤選 {w.selectedOption}
                    </span>
                  </div>
                  {w.misconception && (
                    <p className="text-[#B8C5E0]">{w.misconception}</p>
                  )}
                </div>

                <Link
                  href={`/practice?topic=${w.topicSlug}&qid=${w.questionId}`}
                  className="rail-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold shrink-0"
                >
                  <span>重練</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
