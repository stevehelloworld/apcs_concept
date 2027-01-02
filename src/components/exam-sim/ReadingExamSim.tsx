"use client";

import { useEffect, useState } from "react";
import type { PublicQuestionRecord } from "@/lib/types";
import {
  ApcsBrandMark,
  formatApcsClock,
  formatApcsTimeLeft,
  type SimMilestoneKey,
} from "./sim-types";

type ReadingStage = "login" | "notice" | "exam" | "confirm" | "finished";

interface ReadingExamSimProps {
  userName: string | null;
  questions: PublicQuestionRecord[];
  onMilestone?: (key: SimMilestoneKey) => void;
}

const READING_RULES = [
  "按下本頁下方「開始檢測並開始計時」按鍵後，系統即開始計時。",
  "檢測期間，如因病、因故（如廁等）需暫時離場時，須經監試人員同意，並在監試人員陪同始准離場。離場應測者經治療或處理後，如檢測尚未結束，仍可入場，但不得請求延長時間或補考。",
  "每人每節次提供一張計算紙，檢測結束後不可攜出，計算紙上請填寫應測編號。",
  "欲提前交卷者，請按下「結束作答，送出答案」按鍵，並舉手通知監試人員，待監試人員回收計算紙後方可離場。",
  "檢測結束請留在座位上，等監試人員清點完計算紙；由監試人員宣布離場才可離開。",
  "請勿觸碰隨身碟，離場不要關機或關閉檢測系統。",
];

export function ReadingExamSim({
  userName,
  questions,
  onMilestone,
}: ReadingExamSimProps) {
  const [stage, setStage] = useState<ReadingStage>("login");
  const [idInput, setIdInput] = useState("A123456789");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(90 * 60);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [clockText, setClockText] = useState("");

  const totalCount = Math.max(questions.length, 1);
  const activeQ = questions[currentIdx] ?? null;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = Math.max(0, questions.length - answeredCount);

  useEffect(() => {
    setClockText(formatApcsClock(new Date()));
    const t = window.setInterval(() => {
      setClockText(formatApcsClock(new Date()));
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (stage !== "exam" && stage !== "confirm") return;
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

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = idInput.trim();
    if (cleaned.length < 6) {
      setLoginError("請輸入至少 6 碼的練習用身分證號碼（例如 A123456789）。");
      return;
    }
    setLoginError(null);
    onMilestone?.("r_login");
    setStage("notice");
  }

  function handlePickOption(optKey: string) {
    setAnswers((prev) => ({ ...prev, [currentIdx]: optKey }));
    onMilestone?.("r_answer");
  }

  function handleReset() {
    setStage("login");
    setCurrentIdx(0);
    setAnswers({});
    setRemainingSec(90 * 60);
    setLoginError(null);
  }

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
        <span>題本：C</span>
        <span>現在時間:{clockText || "—"}</span>
      </div>
    </div>
  );

  return (
    <div className="apcs-sim-surface rounded-md border border-[#9aa1ab] overflow-hidden shadow-lg min-h-[600px] flex flex-col justify-between">
      {/* Stage 1: Login */}
      {stage === "login" && (
        <>
          <div className="apcs-sim-banner flex items-center justify-between gap-3 px-4 py-2 border-b border-[#8eb7cf]">
            <ApcsBrandMark size="sm" />
            <span className="text-sm sm:text-base font-bold tracking-wide">
              大學程式設計先修檢測
            </span>
            <span className="w-12 hidden sm:inline-block" />
          </div>

          <form
            onSubmit={handleLoginSubmit}
            className="flex-1 bg-white flex flex-col items-center justify-center px-4 py-12"
          >
            <div className="w-full max-w-xs space-y-5 text-sm">
              <div className="space-y-1">
                <div>檢測科目：　程式識讀</div>
                <div>題　　本：　C</div>
                <div>開始時間：　13:10</div>
                <div>檢測時長：　90 分鐘</div>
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
                    placeholder="任意 10 碼練習"
                    className="apcs-win-input px-2 py-0.5 text-sm flex-1 min-w-0"
                  />
                </label>
                <p className="text-[11px] text-[#64748b]">
                  練習模式：免填真實個資，預設已填入範例 10 碼。
                </p>
                {loginError && (
                  <p className="text-xs font-bold text-[#dc2626]">{loginError}</p>
                )}
              </div>

              <div className="text-center pt-1">
                <button
                  type="submit"
                  className="apcs-win-btn px-5 py-1.5 text-sm font-medium"
                >
                  資料確認無誤
                </button>
              </div>
            </div>
          </form>

          <StatusBar />
        </>
      )}

      {/* Stage 2: Notice */}
      {stage === "notice" && (
        <>
          <div className="flex-1 bg-white flex flex-col items-center justify-between px-4 py-8 sm:py-12">
            <div className="w-full max-w-2xl space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
                <ApcsBrandMark />
                <div className="leading-tight">
                  <div className="text-xl sm:text-2xl font-bold text-[#334155]">
                    大學程式設計先修檢測
                  </div>
                  <div className="text-xs sm:text-sm text-[#475569]">
                    Advanced Placement Computer Science
                  </div>
                </div>
              </div>

              <div className="text-center space-y-1 pt-2">
                <div className="text-xl font-black text-[#111827]">程式識讀</div>
                <div className="text-sm font-bold text-[#111827]">
                  題數：{questions.length}題
                </div>
                <div className="text-xs font-bold text-[#dc2626] pt-1">
                  檢測注意事項
                </div>
              </div>

              <ol className="mx-auto max-w-xl list-decimal list-inside space-y-1.5 text-xs leading-relaxed text-[#1f2937]">
                {READING_RULES.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ol>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => setStage("exam")}
                className="apcs-win-btn px-8 py-2 text-sm font-medium"
              >
                開始檢測並開始計時
              </button>
            </div>
          </div>

          <StatusBar />
        </>
      )}

      {/* Stage 3: Exam Screen */}
      {stage === "exam" && (
        <>
          <div className="bg-white flex-1 flex flex-col justify-between min-h-[540px]">
            {/* Top info bar */}
            <div className="flex items-start justify-between gap-2 px-4 sm:px-6 pt-3 pb-2 border-b border-[#e5e7eb]">
              <div className="text-xl sm:text-2xl font-black text-[#1d4ed8]">
                第{currentIdx + 1}題
              </div>
              <div className="text-right space-y-0.5 tabular-nums">
                <div className="text-[11px] text-[#374151]">
                  距離檢測時間結束尚有{formatApcsTimeLeft(remainingSec)}
                </div>
                <div className="text-sm font-bold text-[#111827]">題本：C</div>
              </div>
            </div>

            {/* Question body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-10 py-6 space-y-5 max-w-4xl mx-auto w-full">
              {activeQ ? (
                <>
                  <div className="space-y-3">
                    <p
                      className="text-base sm:text-lg leading-relaxed text-[#111827] whitespace-pre-wrap"
                      style={{ fontFamily: "Georgia, 'Noto Serif TC', serif" }}
                    >
                      {activeQ.prompt}
                    </p>
                    {activeQ.code && (
                      <pre className="overflow-x-auto rounded border border-[#cbd5e1] bg-[#f8fafc] p-3.5 font-code text-xs sm:text-[13px] leading-relaxed text-[#0f172a]">
                        {activeQ.code}
                      </pre>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {activeQ.options.map((opt) => {
                      const checked = answers[currentIdx] === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handlePickOption(opt.key)}
                          className={`w-full text-left flex items-start gap-2.5 rounded px-3 py-2 text-sm sm:text-base transition-colors ${
                            checked
                              ? "bg-[#dbeafe] text-[#1e3a8a] font-bold border border-[#60a5fa]"
                              : "hover:bg-[#f3f4f6] text-[#111827] border border-transparent"
                          }`}
                          style={{ fontFamily: "Georgia, 'Noto Serif TC', serif" }}
                        >
                          <span className="shrink-0">（{opt.key}）</span>
                          <span className="whitespace-pre-wrap">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="text-center text-sm text-[#6b7280] py-12">
                  目前沒有載入練習題目。
                </p>
              )}
            </div>

            {/* Bottom authentic control bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#d1d5db] bg-[#f9fafb] px-3 sm:px-5 py-2.5">
              {/* Quick Jump */}
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className="text-[#4b5563] hidden sm:inline">快速跳題</span>
                <select
                  aria-label="快速跳題"
                  value={currentIdx}
                  onChange={(e) => setCurrentIdx(Number(e.target.value))}
                  className="apcs-win-input px-2 py-1 text-xs min-w-[92px]"
                >
                  {questions.map((_, idx) => (
                    <option key={idx} value={idx}>
                      第{idx + 1}題 {answers[idx] ? `(${answers[idx]})` : ""}
                    </option>
                  ))}
                </select>
              </label>

              {/* Center Prev + Radios + Next */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <button
                  type="button"
                  disabled={currentIdx <= 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="apcs-win-btn px-3 py-1 text-xs font-medium"
                >
                  上一題
                </button>

                <div className="flex items-center gap-2 sm:gap-3" role="radiogroup" aria-label="答案選項">
                  {["A", "B", "C", "D"].map((k) => {
                    const checked = answers[currentIdx] === k;
                    return (
                      <label
                        key={k}
                        className="inline-flex items-center gap-1 cursor-pointer text-xs sm:text-sm font-bold text-[#111827] select-none"
                      >
                        <input
                          type="radio"
                          name={`sim-q-${currentIdx}`}
                          checked={checked}
                          onChange={() => handlePickOption(k)}
                          className="accent-[#1d4ed8]"
                        />
                        <span>{k}</span>
                      </label>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={currentIdx >= totalCount - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(totalCount - 1, i + 1))
                  }
                  className="apcs-win-btn px-3 py-1 text-xs font-medium"
                >
                  下一題
                </button>
              </div>

              {/* Submit button */}
              <button
                type="button"
                onClick={() => setStage("confirm")}
                className="apcs-win-btn px-3.5 py-1 text-xs font-medium"
              >
                結束作答，送出答案
              </button>
            </div>
          </div>

          <StatusBar />
        </>
      )}

      {/* Stage 4: Early Submit Confirmation (PDF p.3) */}
      {stage === "confirm" && (
        <>
          <div className="flex-1 bg-[#f0f0f0] flex flex-col items-center justify-center px-4 sm:px-8 py-10 space-y-6">
            <div className="w-full max-w-4xl grid grid-cols-5 sm:grid-cols-10 gap-x-2 gap-y-2 text-xs">
              {Array.from({ length: Math.min(30, questions.length) }, (_, idx) => {
                const answered = Boolean(answers[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setStage("exam");
                    }}
                    className="flex items-center gap-1.5 text-left hover:bg-[#e5e7eb] rounded px-1 py-0.5 tabular-nums"
                    title="點擊返回此題"
                  >
                    <span className="text-[#111827] font-medium">Q{idx + 1}:</span>
                    <span className="font-bold text-[#1d4ed8] w-3">
                      {answered ? "v" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="w-full max-w-4xl space-y-1 text-xs sm:text-sm text-[#111827]">
              <div>尚有{unansweredCount}題未作答</div>
              <div>距離結束時間尚有{formatApcsTimeLeft(remainingSec)}</div>
              <div>繳交送出後將不得再作答，請確認是否結束作答。</div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStage("exam")}
                className="apcs-win-btn px-4 py-1.5 text-xs font-medium"
              >
                返回題目列表繼續作答
              </button>
              <button
                type="button"
                onClick={() => {
                  onMilestone?.("r_submit");
                  setStage("finished");
                }}
                className="apcs-win-btn px-4 py-1.5 text-xs font-medium"
              >
                確定結束作答
              </button>
            </div>
          </div>

          <StatusBar />
        </>
      )}

      {/* Stage 5: Finished Screen (PDF p.3) */}
      {stage === "finished" && (
        <>
          <div className="flex-1 bg-[#f0f0f0] flex flex-col items-center justify-center px-4 py-16 gap-6">
            <div className="space-y-1 text-lg sm:text-xl font-medium text-[#111827]">
              <div>檢測結束。</div>
              <div>請依監試人員指示離場。</div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#4b5563]">
              <span>
                本次練習已作答 {answeredCount} / {questions.length} 題
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="apcs-win-btn px-3.5 py-1.5 text-xs font-medium"
              >
                重新練習一次
              </button>
            </div>
          </div>

          <StatusBar />
        </>
      )}
    </div>
  );
}
