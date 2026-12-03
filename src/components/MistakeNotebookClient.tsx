"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
  Terminal,
  Trophy,
} from "lucide-react";
import type {
  AttemptSubmitResult,
  MistakeNotebookPayload,
  UserRole,
} from "@/lib/types";
import { PracticeQuestionCard } from "./PracticeQuestionCard";

interface MistakeNotebookClientProps {
  initialData: MistakeNotebookPayload;
  userRole: UserRole;
}

export function MistakeNotebookClient({
  initialData,
  userRole,
}: MistakeNotebookClientProps) {
  const [data, setData] = useState<MistakeNotebookPayload>(initialData);
  const [tab, setTab] = useState<"active" | "cleared">("active");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [selectedQid, setSelectedQid] = useState<number | null>(
    initialData.activeMistakes[0]?.question.id ??
      initialData.clearedMistakes[0]?.question.id ??
      null
  );
  const [clearedBannerQid, setClearedBannerQid] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const listForTab = tab === "active" ? data.activeMistakes : data.clearedMistakes;

  const availableTopics = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of listForTab) {
      const slug = item.question.topic_slug;
      const title = item.question.topic_title;
      if (slug && title) map.set(slug, title);
    }
    return Array.from(map.entries()).map(([slug, title]) => ({ slug, title }));
  }, [listForTab]);

  const filteredList = useMemo(() => {
    if (topicFilter === "all") return listForTab;
    return listForTab.filter((m) => m.question.topic_slug === topicFilter);
  }, [listForTab, topicFilter]);

  const activeItem =
    filteredList.find((m) => m.question.id === selectedQid) ??
    filteredList[0] ??
    null;

  async function refreshNotebook(pickTab?: "active" | "cleared") {
    setRefreshing(true);
    try {
      const res = await fetch("/api/student/mistakes");
      if (!res.ok) return;
      const next = (await res.json()) as MistakeNotebookPayload;
      setData(next);
      setClearedBannerQid(null);
      const targetList =
        (pickTab ?? tab) === "active"
          ? next.activeMistakes
          : next.clearedMistakes;
      setSelectedQid(targetList[0]?.question.id ?? null);
    } finally {
      setRefreshing(false);
    }
  }

  function handleAttempted(questionId: number, result: AttemptSubmitResult) {
    if (result.isCorrect && tab === "active") {
      setClearedBannerQid(questionId);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="rail-frame overflow-hidden">
        <div className="h-1 w-full bg-[#FFC20E]" />
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[#FFC20E] px-2 py-0.5 font-code text-xs font-black text-[#0B1230]">
                <BookOpen className="h-3.5 w-3.5" strokeWidth={2.2} />
                MISTAKE NOTEBOOK
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                個人錯題本與訂正消滅站
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#B8C5E0]">
              自動彙整你在刷題與模擬考中曾答錯的題目；重新答對後即會移入「已訂正清單」。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void refreshNotebook()}
              className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={2}
              />
              <span>同步錯題</span>
            </button>
            <Link
              href="/exam"
              className="rail-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
            >
              <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>去限時模考</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 3-Column KPI Strip */}
      <section className="rail-frame grid grid-cols-3 divide-x divide-white/15">
        <div className="p-3.5 sm:p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">
            待訂正題數
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#FF7A85] tabular-nums">
            {data.activeMistakes.length}
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">
            已訂正消滅
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#4ADE80] tabular-nums">
            {data.clearedMistakes.length}
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="font-code text-[11px] font-bold text-[#7E91B8]">
            錯題消滅率
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#FFD452] tabular-nums">
            {data.clearanceRate}%
          </div>
        </div>
      </section>

      {/* Mode Tabs + Topic Filters */}
      <div className="rail-frame p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("active");
              setTopicFilter("all");
              setClearedBannerQid(null);
              setSelectedQid(data.activeMistakes[0]?.question.id ?? null);
            }}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold ${
              tab === "active" ? "rail-btn-primary" : "rail-btn"
            }`}
          >
            待訂正錯題 ({data.activeMistakes.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("cleared");
              setTopicFilter("all");
              setClearedBannerQid(null);
              setSelectedQid(data.clearedMistakes[0]?.question.id ?? null);
            }}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold ${
              tab === "cleared" ? "rail-btn-green" : "rail-btn"
            }`}
          >
            已訂正清單 ({data.clearedMistakes.length})
          </button>
        </div>

        {availableTopics.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTopicFilter("all")}
              className={`px-2.5 py-1 text-xs font-bold ${
                topicFilter === "all" ? "rail-btn-cobalt" : "rail-btn"
              }`}
            >
              全部主題
            </button>
            {availableTopics.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setTopicFilter(t.slug)}
                className={`px-2.5 py-1 text-xs font-bold ${
                  topicFilter === t.slug ? "rail-btn-cobalt" : "rail-btn"
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      {filteredList.length === 0 ? (
        <div className="rail-frame p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#22B14C]/20 text-[#4ADE80]">
            <Trophy className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-black text-white">
              {tab === "active" ? "目前沒有待訂正錯題！" : "尚無已訂正完成的題目"}
            </h2>
            <p className="text-xs sm:text-sm text-[#B8C5E0]">
              {tab === "active"
                ? "所有答錯過的題目都已重新答對消滅，或是先來場限時模擬考檢測盲點！"
                : "只要在「待訂正錯題」重新答對任一題，就會自動歸檔到這裡。"}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link
              href="/exam"
              className="rail-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
            >
              <ClipboardCheck className="h-4 w-4" strokeWidth={2.2} />
              <span>來場限時模擬考</span>
            </Link>
            <Link
              href="/practice"
              className="rail-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold"
            >
              <Terminal className="h-4 w-4" strokeWidth={2} />
              <span>前往題庫刷題</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Mistake List */}
          <aside className="lg:col-span-4 rail-frame divide-y divide-white/10 max-h-[680px] overflow-y-auto">
            {filteredList.map((item) => {
              const selected = activeItem?.question.id === item.question.id;
              return (
                <button
                  key={item.question.id}
                  type="button"
                  onClick={() => {
                    setClearedBannerQid(null);
                    setSelectedQid(item.question.id);
                  }}
                  className={`w-full p-3.5 text-left space-y-1.5 ui-transition ${
                    selected
                      ? "bg-[#1E5BFF]/18"
                      : "hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      {item.question.official_ref && (
                        <span className="rounded bg-white px-1.5 py-0.5 font-code text-[11px] font-black text-[#0B1230]">
                          {item.question.official_ref}
                        </span>
                      )}
                      <span
                        data-on-accent="true"
                        className={`rounded px-1.5 py-0.5 font-code text-[11px] font-bold ${
                          item.lastIsCorrect
                            ? "bg-[#168A3B] text-white"
                            : "bg-[#E21D2D] text-white"
                        }`}
                      >
                        錯 {item.wrongCount} 次
                      </span>
                    </div>
                    <span className="font-code text-[11px] font-bold text-[#FFD452]">
                      上次選 {item.lastSelectedOption}
                    </span>
                  </div>

                  <div className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {item.question.title}
                  </div>
                  {item.lastMisconception && (
                    <p className="text-[11px] text-[#B8C5E0] line-clamp-2 leading-relaxed">
                      {item.lastMisconception}
                    </p>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Right: Active Re-practice Card */}
          <div className="lg:col-span-8 min-w-0 space-y-3">
            {clearedBannerQid !== null &&
              activeItem?.question.id === clearedBannerQid && (
                <div className="rail-frame border-[#22B14C] bg-[#22B14C]/18 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                    <CheckCircle2
                      className="h-5 w-5 text-[#4ADE80] shrink-0"
                      strokeWidth={2.2}
                    />
                    <span>恭喜攻克此題！系統已記錄答對，點擊右側按鈕可將此題移入「已訂正清單」。</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshNotebook("active")}
                    className="rail-btn-green inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold shrink-0"
                  >
                    <span>刷新清單並練下一題</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </button>
                </div>
              )}

            {activeItem && (
              <PracticeQuestionCard
                key={activeItem.question.id}
                question={activeItem.question}
                isLoggedIn={true}
                userRole={userRole}
                onAttempted={handleAttempted}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
