"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Terminal,
} from "lucide-react";
import {
  PRIMM_STEPS,
  type PrimmLang,
  type PrimmModuleMeta,
  type PrimmStepKey,
} from "./primm-types";

interface PrimmShellProps {
  topicCode: string;
  topicTitle: string;
  topicAccent: string;
  topicAccentText: string;
  modules: PrimmModuleMeta[];
  moduleIdx: number;
  onSelectModule: (idx: number) => void;
  stepKey: PrimmStepKey;
  onSelectStep: (step: PrimmStepKey) => void;
  lang: PrimmLang;
  onChangeLang: (lang: PrimmLang) => void;
  questionCount: number;
  completedModules: Set<string>;
  onOpenPractice: () => void;
  nextTopicHref?: string | null;
  nextTopicTitle?: string | null;
  children: React.ReactNode;
}

export function PrimmShell({
  topicCode,
  topicTitle,
  topicAccent,
  topicAccentText,
  modules,
  moduleIdx,
  onSelectModule,
  stepKey,
  onSelectStep,
  lang,
  onChangeLang,
  questionCount,
  completedModules,
  onOpenPractice,
  nextTopicHref = null,
  nextTopicTitle = null,
  children,
}: PrimmShellProps) {
  const stepIdx = PRIMM_STEPS.findIndex((s) => s.key === stepKey);
  const isFirstStep = stepIdx <= 0;
  const isLastStep = stepIdx >= PRIMM_STEPS.length - 1;
  const isLastModule = moduleIdx >= modules.length - 1;

  useEffect(() => {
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
      if (e.key === "ArrowRight" && stepIdx < PRIMM_STEPS.length - 1) {
        e.preventDefault();
        onSelectStep(PRIMM_STEPS[stepIdx + 1].key);
      } else if (e.key === "ArrowLeft" && stepIdx > 0) {
        e.preventDefault();
        onSelectStep(PRIMM_STEPS[stepIdx - 1].key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepIdx, onSelectStep]);

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-3.5 space-y-3.5 min-w-0">
      {/* Compact Classroom Header */}
      <header className="rail-frame overflow-hidden">
        <div className="h-1 w-full" style={{ backgroundColor: topicAccent }} />
        <div className="px-3.5 py-2.5 sm:px-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                href="/topics"
                className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">全部路線</span>
              </Link>
              <span
                data-on-accent={topicAccentText === "#FFFFFF" ? "true" : undefined}
                data-on-light-accent={topicAccentText === "#0B1230" ? "true" : undefined}
                className="rounded px-2 py-0.5 font-display text-xs font-extrabold shrink-0"
                style={{ backgroundColor: topicAccent, color: topicAccentText }}
              >
                {topicCode}
              </span>
              <h1 className="truncate text-base sm:text-lg font-black text-white">
                {topicTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                className="rail-well inline-flex p-0.5 gap-0.5"
                role="group"
                aria-label="切換範例語言"
              >
                {(["python", "cpp"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={lang === item}
                    onClick={() => onChangeLang(item)}
                    className={`rounded px-2.5 py-1 font-code text-xs font-bold ui-transition ${
                      lang === item
                        ? "bg-white text-[#0B1230]"
                        : "text-[#B8C5E0] hover:text-white"
                    }`}
                  >
                    {item === "python" ? "Python" : "C++"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenPractice}
                className="rail-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">帶做考題 ({questionCount})</span>
                <span className="sm:hidden">考題</span>
              </button>
            </div>
          </div>

          {/* Module Selector Tabs */}
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-1.5"
            role="tablist"
            aria-label="單元列表"
          >
            {modules.map((m, idx) => {
              const active = idx === moduleIdx;
              const done = completedModules.has(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectModule(idx)}
                  className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-left ui-transition min-w-0 ${
                    active
                      ? "border-[#14B8C4] bg-[#14B8C4]/15 text-white"
                      : "border-white/15 bg-white/[0.03] text-[#B8C5E0] hover:border-white/35 hover:text-white"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-code text-[10px] font-bold text-[#7E91B8]">
                      單元 {m.number}
                    </div>
                    <div className="truncate text-xs font-bold">{m.title}</div>
                  </div>
                  {done && (
                    <Check className="h-3.5 w-3.5 text-[#4ADE80] shrink-0" strokeWidth={2.6} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 5-step PRIMM Stepper */}
      <nav
        aria-label="PRIMM 教學步驟"
        className="rail-well p-1 grid grid-cols-5 gap-1"
      >
        {PRIMM_STEPS.map((st, idx) => {
          const active = st.key === stepKey;
          return (
            <button
              key={st.key}
              type="button"
              aria-current={active ? "step" : undefined}
              onClick={() => onSelectStep(st.key)}
              className={`flex items-center justify-center gap-1.5 rounded px-1.5 py-2 text-xs font-bold ui-transition min-w-0 ${
                active
                  ? "bg-white text-[#0B1230]"
                  : idx < stepIdx
                    ? "text-[#4ADE80] hover:bg-white/[0.05]"
                    : "text-[#B8C5E0] hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <span
                className={`rounded px-1 py-0 font-code text-[10px] font-extrabold shrink-0 ${
                  active
                    ? "bg-[#E21D2D] text-white"
                    : "border border-current/30"
                }`}
              >
                {st.code}
              </span>
              <span className="hidden sm:inline truncate">{st.label}</span>
              <span className="sm:hidden truncate">{st.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Stage */}
      <section className="rail-frame p-4 sm:p-5 min-w-0">{children}</section>

      {/* Bottom Step Navigation */}
      <footer className="rail-well flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5">
        <button
          type="button"
          disabled={isFirstStep && moduleIdx === 0}
          onClick={() => {
            if (!isFirstStep) {
              onSelectStep(PRIMM_STEPS[stepIdx - 1].key);
            } else if (moduleIdx > 0) {
              onSelectModule(moduleIdx - 1);
              onSelectStep("exam");
            }
          }}
          className="rail-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{isFirstStep ? "上一單元" : "上一步"}</span>
        </button>

        <span className="font-code text-xs text-[#7E91B8] tabular-nums">
          單元 {moduleIdx + 1} / {modules.length} · 步驟 {stepIdx + 1} / {PRIMM_STEPS.length}
        </span>

        {!isLastStep ? (
          <button
            type="button"
            onClick={() => onSelectStep(PRIMM_STEPS[stepIdx + 1].key)}
            className="rail-btn-primary inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold"
          >
            <span>下一步：{PRIMM_STEPS[stepIdx + 1].label}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : !isLastModule ? (
          <button
            type="button"
            onClick={() => {
              onSelectModule(moduleIdx + 1);
              onSelectStep("predict");
            }}
            className="rail-btn-green inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold"
          >
            <span>進入單元 {moduleIdx + 2}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : nextTopicHref ? (
          <Link
            href={nextTopicHref}
            className="rail-btn-green inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold"
            title={nextTopicTitle ?? "下個主題"}
          >
            <span>下個主題</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onOpenPractice}
            className="rail-btn-green inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold"
          >
            <span>帶做考題</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </footer>
    </div>
  );
}
