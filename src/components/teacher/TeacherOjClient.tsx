"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Code2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  History,
  KeyRound,
  ListChecks,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import type { OjAiConfigSummary, OjAiProviderKey } from "@/lib/oj-ai";
import type {
  ClassRecord,
  Difficulty,
  OjProblemAdminRecord,
  OjSampleCase,
  OjScoreboardPayload,
  OjSubmissionDetail,
  OjVerdict,
} from "@/lib/types";
import { OJ_LANGUAGE_LABELS, OJ_LEVEL_LABELS } from "@/lib/types";
import { OjLoadingOverlay } from "../oj/OjLoadingOverlay";
import { OjVerdictBadge } from "../oj/OjVerdictBadge";
import { OjSubmissionModal, formatTaipeiTime } from "../oj/OjSubmissionModal";

interface TeacherOjClientProps {
  initialProblems: OjProblemAdminRecord[];
  classes: ClassRecord[];
  initialScoreboard: OjScoreboardPayload;
  initialSubmissions: OjSubmissionDetail[];
}

interface EditableCase {
  subtask_group: number;
  subtask_name: string;
  subtask_points: number;
  is_sample: boolean;
  stdin_text: string;
  expected_output: string;
}

function makeEmptyForm() {
  return {
    id: null as number | null,
    is_builtin: false,
    code: "",
    slug: "",
    exam_ym: "",
    title: "",
    difficulty: "basic" as Difficulty,
    tagsText: "陣列, 迴圈",
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    class_id: "" as string,
    is_published: true,
    sort_order: 100,
    statement_md: "",
    input_format: "",
    output_format: "",
    constraints_text: "",
    starter_python: "",
    starter_cpp: "",
    editorial_md: "",
    samples: [{ input: "", output: "", explanation: "" }] as OjSampleCase[],
    test_cases: [
      {
        subtask_group: 1,
        subtask_name: "基本測資",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "",
        expected_output: "",
      },
      {
        subtask_group: 2,
        subtask_name: "進階測資",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "",
        expected_output: "",
      },
    ] as EditableCase[],
  };
}

const SAMPLE_IMPORT_TEMPLATE = JSON.stringify(
  {
    code: "P101",
    slug: "p101-two-sum-demo",
    exam_ym: "2026-12",
    title: "兩數總和示範題",
    difficulty: "basic",
    tags: ["基本運算", "輸入輸出"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md: "讀入兩個整數 a 與 b，輸出 a + b。",
    input_format: "一行兩個以空白隔開的整數 a, b。",
    output_format: "輸出一行整數 a + b。",
    constraints_text: "-10^9 <= a, b <= 10^9",
    samples: [{ input: "3 5\n", output: "8\n", explanation: "3 + 5 = 8" }],
    starter_python: "",
    starter_cpp: "",
    editorial_md: "直接讀入兩整數相加輸出即可，C++ 建議用 long long。",
    test_cases: [
      {
        subtask_group: 1,
        subtask_name: "範例與小整數",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "3 5\n",
        expected_output: "8\n",
      },
      {
        subtask_group: 2,
        subtask_name: "大整數與負數",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "1000000000 -250000000\n",
        expected_output: "750000000\n",
      },
    ],
  },
  null,
  2
);

export function TeacherOjClient({
  initialProblems,
  classes,
  initialScoreboard,
  initialSubmissions,
}: TeacherOjClientProps) {
  const [tab, setTab] = useState<"scoreboard" | "submissions" | "problems">("scoreboard");
  const [problems, setProblems] = useState<OjProblemAdminRecord[]>(initialProblems);
  const [scoreboard, setScoreboard] = useState<OjScoreboardPayload>(initialScoreboard);
  const [submissions, setSubmissions] = useState<OjSubmissionDetail[]>(initialSubmissions);
  const [editing, setEditing] = useState<ReturnType<typeof makeEmptyForm> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState(SAMPLE_IMPORT_TEMPLATE);
  const [subFilterClass, setSubFilterClass] = useState<string>("");
  const [subFilterStudent, setSubFilterStudent] = useState<string>("");
  const [subFilterProblem, setSubFilterProblem] = useState<string>("");
  const [subFilterVerdict, setSubFilterVerdict] = useState<string>("");
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [onlyActiveProblems, setOnlyActiveProblems] = useState(() =>
    initialScoreboard.rows.some((r) => Object.keys(r.cells).length > 0)
  );
  const [loadingCellSub, setLoadingCellSub] = useState(false);
  const [activeSub, setActiveSub] = useState<OjSubmissionDetail | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>("");
  const [aiConfigOpen, setAiConfigOpen] = useState(false);
  const [aiConfig, setAiConfig] = useState<OjAiConfigSummary | null>(null);
  const [aiConfigLoading, setAiConfigLoading] = useState(false);
  const [aiKeyInputs, setAiKeyInputs] = useState<Record<"gemini" | "groq" | "openrouter", string>>({
    gemini: "",
    groq: "",
    openrouter: "",
  });
  const [cfAccountInput, setCfAccountInput] = useState("");
  const [cfTokenInput, setCfTokenInput] = useState("");
  const [aiConfigMsg, setAiConfigMsg] = useState<string | null>(null);
  const [aiConfigErr, setAiConfigErr] = useState<string | null>(null);
  const [aiSavingProvider, setAiSavingProvider] = useState<OjAiProviderKey | null>(null);
  const [aiTesting, setAiTesting] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{
    ok: boolean;
    provider?: string;
    model?: string;
    latencyMs?: number;
    warnings?: string[];
    error?: string;
  } | null>(null);

  const loadAiConfig = useCallback(async () => {
    setAiConfigLoading(true);
    setAiConfigErr(null);
    try {
      const res = await fetch("/api/teacher/oj/ai-config");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "無法載入 AI 設定");
      setAiConfig(data as OjAiConfigSummary);
    } catch (err) {
      setAiConfigErr(err instanceof Error ? err.message : "無法載入 AI 設定");
    } finally {
      setAiConfigLoading(false);
    }
  }, []);

  function openAiSettings() {
    setAiConfigMsg(null);
    setAiConfigErr(null);
    setAiTestResult(null);
    setAiConfigOpen(true);
    void loadAiConfig();
  }

  async function handleTestAiConnection() {
    if (aiTesting) return;
    setAiTesting(true);
    setAiTestResult(null);
    try {
      const res = await fetch("/api/teacher/oj/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test" }),
      });
      const data = await res.json();
      setAiTestResult(data);
    } catch (err) {
      setAiTestResult({
        ok: false,
        error: err instanceof Error ? err.message : "測試連線失敗",
      });
    } finally {
      setAiTesting(false);
    }
  }

  async function handleSaveAiKey(provider: "gemini" | "groq" | "openrouter", clear = false) {
    setAiSavingProvider(provider);
    setAiConfigMsg(null);
    setAiConfigErr(null);
    try {
      const res = await fetch("/api/teacher/oj/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          apiKey: clear ? "" : aiKeyInputs[provider],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "儲存失敗");
      setAiConfig(data as OjAiConfigSummary);
      setAiKeyInputs((prev) => ({ ...prev, [provider]: "" }));
      setAiConfigMsg(clear ? "已清除金鑰。" : "已儲存免費 AI 金鑰！現在可以直接在提交視窗使用「AI 分析錯誤」。");
    } catch (err) {
      setAiConfigErr(err instanceof Error ? err.message : "儲存失敗");
    } finally {
      setAiSavingProvider(null);
    }
  }

  async function handleSaveCloudflare(clear = false) {
    setAiSavingProvider("cloudflare");
    setAiConfigMsg(null);
    setAiConfigErr(null);
    try {
      const res = await fetch("/api/teacher/oj/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "cloudflare",
          accountId: clear ? "" : cfAccountInput,
          apiToken: clear ? "" : cfTokenInput,
          clear,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "儲存失敗");
      setAiConfig(data as OjAiConfigSummary);
      setCfAccountInput("");
      setCfTokenInput("");
      setAiConfigMsg(
        clear
          ? "已清除 Cloudflare Workers AI 設定。"
          : "已儲存 Cloudflare Workers AI 設定！現在可以直接在提交視窗使用「AI 分析錯誤」。"
      );
    } catch (err) {
      setAiConfigErr(err instanceof Error ? err.message : "儲存失敗");
    } finally {
      setAiSavingProvider(null);
    }
  }

  const activeProblemIds = useMemo(() => {
    const ids = new Set<number>();
    for (const row of scoreboard.rows) {
      for (const pidStr of Object.keys(row.cells)) {
        ids.add(Number(pidStr));
      }
    }
    return ids;
  }, [scoreboard.rows]);

  const visibleScoreboardProblems = useMemo(() => {
    if (onlyActiveProblems && activeProblemIds.size > 0) {
      return scoreboard.problems.filter((p) => activeProblemIds.has(p.id));
    }
    return scoreboard.problems;
  }, [onlyActiveProblems, activeProblemIds, scoreboard.problems]);

  const studentOptions = useMemo(() => {
    const map = new Map<number, { id: number; name: string; username: string }>();
    for (const r of scoreboard.rows) {
      map.set(r.studentId, { id: r.studentId, name: r.displayName, username: r.username });
    }
    for (const s of submissions) {
      if (s.user_id && !map.has(s.user_id)) {
        map.set(s.user_id, {
          id: s.user_id,
          name: s.student_name || s.student_username || `學生 #${s.user_id}`,
          username: s.student_username ?? "",
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.username.localeCompare(b.username));
  }, [scoreboard.rows, submissions]);

  const kpi = useMemo(() => {
    const studentCount = scoreboard.rows.length;
    const submittedCount = scoreboard.rows.filter((r) => r.totalAttempts > 0).length;
    const totalAcCount = scoreboard.rows.reduce((sum, r) => sum + r.solvedCount, 0);
    const latestSub = submissions[0] ?? null;
    return { studentCount, submittedCount, totalAcCount, latestSub };
  }, [scoreboard.rows, submissions]);

  const hasSubFilters = Boolean(
    subFilterClass || subFilterStudent || subFilterProblem || subFilterVerdict
  );

  const subtaskPointsSum = useMemo(() => {
    if (!editing) return 0;
    const map = new Map<number, number>();
    for (const tc of editing.test_cases) {
      map.set(Number(tc.subtask_group) || 1, Number(tc.subtask_points) || 0);
    }
    return Array.from(map.values()).reduce((a, b) => a + b, 0);
  }, [editing]);

  function openNewForm() {
    setError(null);
    setFeedback(null);
    setEditing(makeEmptyForm());
  }

  function openEditForm(p: OjProblemAdminRecord) {
    setError(null);
    setFeedback(null);
    setEditing({
      id: p.id,
      is_builtin: p.is_builtin,
      code: p.code,
      slug: p.slug,
      exam_ym: p.exam_ym ?? "",
      title: p.title,
      difficulty: p.difficulty,
      tagsText: p.tags.join(", "),
      time_limit_ms: p.time_limit_ms,
      memory_limit_mb: p.memory_limit_mb,
      class_id: p.class_id ? String(p.class_id) : "",
      is_published: p.is_published,
      sort_order: p.sort_order,
      statement_md: p.statement_md,
      input_format: p.input_format,
      output_format: p.output_format,
      constraints_text: p.constraints_text,
      starter_python: p.starter_python,
      starter_cpp: p.starter_cpp,
      editorial_md: p.editorial_md,
      samples:
        p.samples.length > 0
          ? p.samples.map((s) => ({ ...s }))
          : [{ input: "", output: "", explanation: "" }],
      test_cases: p.test_cases.map((tc) => ({
        subtask_group: tc.subtask_group,
        subtask_name: tc.subtask_name,
        subtask_points: tc.subtask_points,
        is_sample: tc.is_sample,
        stdin_text: tc.stdin_text,
        expected_output: tc.expected_output,
      })),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const payload = {
        code: editing.code.trim(),
        slug: editing.slug.trim(),
        exam_ym: editing.exam_ym.trim(),
        title: editing.title.trim(),
        difficulty: editing.difficulty,
        tags: editing.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        time_limit_ms: Number(editing.time_limit_ms) || 1000,
        memory_limit_mb: Number(editing.memory_limit_mb) || 256,
        class_id: editing.class_id ? Number(editing.class_id) : null,
        is_published: editing.is_published,
        sort_order: Number(editing.sort_order) || 100,
        statement_md: editing.statement_md,
        input_format: editing.input_format,
        output_format: editing.output_format,
        constraints_text: editing.constraints_text,
        starter_python: editing.starter_python,
        starter_cpp: editing.starter_cpp,
        editorial_md: editing.editorial_md,
        samples: editing.samples.filter((s) => s.input || s.output),
        test_cases: editing.test_cases.map((tc, idx) => ({
          ...tc,
          subtask_group: Number(tc.subtask_group) || 1,
          subtask_points: Number(tc.subtask_points) || 0,
          sort_order: idx + 1,
        })),
      };

      const res = await fetch(
        editing.id ? `/api/teacher/oj/problems/${editing.id}` : "/api/teacher/oj/problems",
        {
          method: editing.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "儲存失敗");

      const listRes = await fetch("/api/teacher/oj/problems");
      if (listRes.ok) {
        const listData = await listRes.json();
        setProblems((listData.problems ?? []) as OjProblemAdminRecord[]);
      }
      setEditing(null);
      setFeedback(editing.id ? "已更新實作題目與測資。" : "已成功新增實作題目！");
    } catch (err) {
      setError(err instanceof Error ? err.message : "儲存失敗");
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(p: OjProblemAdminRecord) {
    setError(null);
    const res = await fetch(`/api/teacher/oj/problems/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !p.is_published }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "更新狀態失敗");
      return;
    }
    setProblems((prev) =>
      prev.map((item) =>
        item.id === p.id ? { ...item, is_published: !item.is_published } : item
      )
    );
  }

  async function handleDelete(p: OjProblemAdminRecord) {
    if (!window.confirm(`確定要刪除實作題目「${p.code} ${p.title}」嗎？此操作將同時清除該題所有測資與提交紀錄。`)) {
      return;
    }
    setError(null);
    const res = await fetch(`/api/teacher/oj/problems/${p.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "刪除失敗");
      return;
    }
    setProblems((prev) => prev.filter((item) => item.id !== p.id));
    setFeedback(`已刪除題目 ${p.code}。`);
  }

  async function handleJsonImport() {
    setError(null);
    try {
      const parsed = JSON.parse(importText);
      const res = await fetch("/api/teacher/oj/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "匯入失敗");
      const listRes = await fetch("/api/teacher/oj/problems");
      if (listRes.ok) {
        const listData = await listRes.json();
        setProblems((listData.problems ?? []) as OjProblemAdminRecord[]);
      }
      setImportOpen(false);
      setFeedback(`已匯入新題目 ${parsed.code ?? ""}！`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 格式錯誤或匯入失敗");
    }
  }

  const refreshScoreboard = useCallback(async (classId: number) => {
    setLoadingBoard(true);
    try {
      const res = await fetch(`/api/oj/scoreboard?classId=${classId}`);
      if (res.ok) {
        setScoreboard((await res.json()) as OjScoreboardPayload);
      }
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  const refreshSubmissions = useCallback(
    async (next: {
      classId?: string;
      studentId?: string;
      problemId?: string;
      verdict?: string;
    }) => {
      const cid = next.classId ?? subFilterClass;
      const sid = next.studentId ?? subFilterStudent;
      const pid = next.problemId ?? subFilterProblem;
      const vd = next.verdict ?? subFilterVerdict;
      setLoadingSubs(true);
      try {
        const qs = new URLSearchParams();
        if (cid) qs.set("classId", cid);
        if (sid) qs.set("studentId", sid);
        if (pid) qs.set("problemId", pid);
        if (vd) qs.set("verdict", vd);
        const res = await fetch(`/api/teacher/oj/submissions?${qs.toString()}`);
        if (res.ok) {
          const d = await res.json();
          setSubmissions((d.submissions ?? []) as OjSubmissionDetail[]);
        }
      } finally {
        setLoadingSubs(false);
      }
    },
    [subFilterClass, subFilterStudent, subFilterProblem, subFilterVerdict]
  );

  const handleRefreshAll = useCallback(async () => {
    const tasks: Promise<void>[] = [refreshSubmissions({})];
    if (scoreboard.selectedClassId) {
      tasks.push(refreshScoreboard(scoreboard.selectedClassId));
    }
    await Promise.all(tasks);
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    setLastRefreshedAt(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`);
  }, [refreshScoreboard, refreshSubmissions, scoreboard.selectedClassId]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      void handleRefreshAll();
    }, 15_000);
    return () => clearInterval(timer);
  }, [autoRefresh, handleRefreshAll]);

  async function openStudentProblemSubmission(studentId: number, problemId: number) {
    const cached = submissions.find(
      (s) => s.user_id === studentId && s.problem_id === problemId
    );
    if (cached) {
      setActiveSub(cached);
      return;
    }
    setLoadingCellSub(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/teacher/oj/submissions?studentId=${studentId}&problemId=${problemId}`
      );
      if (res.ok) {
        const d = await res.json();
        const found = ((d.submissions ?? []) as OjSubmissionDetail[])[0];
        if (found) {
          setActiveSub(found);
        } else {
          setError("找不到該學生在此題目的提交紀錄。");
        }
      } else {
        setError("載入學生程式碼失敗。");
      }
    } finally {
      setLoadingCellSub(false);
    }
  }

  function jumpToStudentSubmissions(studentId: number) {
    const sid = String(studentId);
    setSubFilterStudent(sid);
    setSubFilterProblem("");
    setSubFilterVerdict("");
    setTab("submissions");
    void refreshSubmissions({ studentId: sid, problemId: "", verdict: "" });
  }

  function resetSubmissionFilters() {
    setSubFilterClass("");
    setSubFilterStudent("");
    setSubFilterProblem("");
    setSubFilterVerdict("");
    void refreshSubmissions({ classId: "", studentId: "", problemId: "", verdict: "" });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-white">實作判題（OJ）監看與題庫控台</h1>
          <p className="text-xs text-[#B8C5E0]">
            即時掌握全班作答進度、分數矩陣與最新提交，點選任一成績格或紀錄即可檢視完整程式碼與錯誤訊息。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefreshAll()}
            disabled={loadingBoard || loadingSubs}
            className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#14B8C4] ${loadingBoard || loadingSubs ? "animate-spin" : ""}`}
            />
            <span>立即重新整理</span>
          </button>
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            aria-pressed={autoRefresh}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold ui-transition ${
              autoRefresh
                ? "border-[#22B14C]/60 bg-[#22B14C]/18 text-[#4ADE80]"
                : "rail-btn"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                autoRefresh ? "bg-[#4ADE80] animate-pulse" : "bg-[#7E91B8]"
              }`}
            />
            <span>自動更新 (15秒)</span>
          </button>
          <button
            type="button"
            onClick={openAiSettings}
            className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#5EEAD4]" />
            <span>免費 AI 設定</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setImportOpen(true);
            }}
            className="rail-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <FileJson className="h-3.5 w-3.5 text-[#14B8C4]" />
            <span>JSON 匯入</span>
          </button>
          <button
            type="button"
            onClick={openNewForm}
            className="rail-btn-green inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增實作題</span>
          </button>
        </div>
      </div>

      {lastRefreshedAt && (
        <div className="text-[11px] font-code text-[#7E91B8]">
          上次更新：{lastRefreshedAt}
          {autoRefresh ? "（每 15 秒自動更新中）" : ""}
        </div>
      )}

      {error && (
        <div className="rounded border border-[#E21D2D]/50 bg-[#E21D2D]/15 px-3 py-2 text-xs text-[#FF7A85]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-3 py-2 text-xs text-[#4ADE80]">
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-white/20 overflow-x-auto">
        {[
          { id: "scoreboard" as const, label: "班級即時監看", icon: Trophy },
          { id: "submissions" as const, label: `學生提交與程式碼 (${submissions.length})`, icon: History },
          { id: "problems" as const, label: `題目與測資管理 (${problems.length})`, icon: ListChecks },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-bold ${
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

      {/* Tab 1: Problems & Test Cases */}
      {tab === "problems" && (
        <div className="rail-frame overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                <th className="px-3 py-2.5 font-bold w-20">題號</th>
                <th className="px-3 py-2.5 font-bold">標題 / 範圍</th>
                <th className="px-3 py-2.5 font-bold w-20">難度</th>
                <th className="px-3 py-2.5 font-bold w-28">限制</th>
                <th className="px-3 py-2.5 font-bold w-24 text-center">測資數</th>
                <th className="px-3 py-2.5 font-bold w-20 text-center">狀態</th>
                <th className="px-4 py-2.5 font-bold w-40 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {problems.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.03]">
                  <td className="px-3 py-3 font-code font-bold text-[#7AA4FF]">
                    {p.code}
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      href={`/oj/${p.slug}`}
                      className="font-bold text-sm text-white hover:text-[#7AA4FF]"
                    >
                      {p.title}
                    </Link>
                    <div className="mt-0.5 text-[11px] text-[#7E91B8] font-code">
                      {p.exam_ym ? `${p.exam_ym} · ` : ""}/oj/{p.slug} · {p.is_builtin ? "內建考古題" : p.class_name || "全站公開"}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-[#B8C5E0]">
                    {OJ_LEVEL_LABELS[p.difficulty]}
                  </td>
                  <td className="px-3 py-3 font-code text-[11px] text-[#B8C5E0] tabular-nums">
                    {p.time_limit_ms} ms / {p.memory_limit_mb} MB
                  </td>
                  <td className="px-3 py-3 text-center font-code text-white tabular-nums">
                    {p.test_cases.length} 筆
                  </td>
                  <td className="px-3 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(p)}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-bold ${
                        p.is_published
                          ? "border-[#22B14C]/50 bg-[#22B14C]/15 text-[#4ADE80]"
                          : "border-white/25 bg-white/[0.04] text-[#7E91B8]"
                      }`}
                    >
                      {p.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {p.is_published ? "公開" : "隱藏"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {!p.is_builtin && (
                      <button
                        type="button"
                        onClick={() => openEditForm(p)}
                        className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold"
                      >
                        <Edit3 className="h-3 w-3" />
                        編輯
                      </button>
                    )}
                    <Link
                      href={`/oj/${p.slug}`}
                      className="rail-btn inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-[#7AA4FF]"
                    >
                      <Code2 className="h-3 w-3" />
                      試寫
                    </Link>
                    {!p.is_builtin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rail-btn inline-flex items-center p-1 text-[#FF7A85]"
                        aria-label={`刪除 ${p.code}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 1: Class Live Monitor & Scoreboard */}
      {tab === "scoreboard" && (
        <div className="space-y-4">
          {classes.length === 0 ? (
            <div className="rail-frame p-6 text-center text-sm text-[#B8C5E0]">
              尚未建立任何班級。
            </div>
          ) : (
            <>
              {/* Compact 4-card KPI strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rail-frame p-3.5">
                  <div className="text-[11px] font-bold text-[#B8C5E0]">班級學生數</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                    {kpi.studentCount}
                  </div>
                </div>
                <div className="rail-frame p-3.5">
                  <div className="text-[11px] font-bold text-[#B8C5E0]">已提交人數</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#7AA4FF] tabular-nums">
                    {kpi.submittedCount}
                    <span className="ml-1 text-sm font-bold text-[#7E91B8]">
                      / {kpi.studentCount}
                    </span>
                  </div>
                </div>
                <div className="rail-frame p-3.5">
                  <div className="text-[11px] font-bold text-[#B8C5E0]">累計 AC 題次</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#4ADE80] tabular-nums">
                    {kpi.totalAcCount}
                  </div>
                </div>
                <div className="rail-frame p-3.5 min-w-0">
                  <div className="text-[11px] font-bold text-[#B8C5E0]">最新一筆提交</div>
                  {kpi.latestSub ? (
                    <button
                      type="button"
                      onClick={() => setActiveSub(kpi.latestSub)}
                      className="mt-1 w-full text-left group min-w-0"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-extrabold text-white group-hover:text-[#7AA4FF] truncate">
                          {kpi.latestSub.student_name}
                        </span>
                        <span className="font-code text-[11px] font-bold text-[#7AA4FF]">
                          {kpi.latestSub.problem_code}
                        </span>
                        <OjVerdictBadge verdict={kpi.latestSub.verdict} />
                      </div>
                      <div className="mt-0.5 font-code text-[10px] text-[#7E91B8] truncate">
                        {formatTaipeiTime(kpi.latestSub.created_at, false)} · 點擊檢視程式碼 →
                      </div>
                    </button>
                  ) : (
                    <div className="mt-1 text-xs text-[#7E91B8]">尚無提交紀錄</div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-bold text-[#B8C5E0]">選擇班級：</label>
                  <select
                    value={scoreboard.selectedClassId ?? ""}
                    onChange={(e) => refreshScoreboard(Number(e.target.value))}
                    className="rounded border border-white/25 bg-[#070C22]/85 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.join_code})
                      </option>
                    ))}
                  </select>
                  {loadingBoard && <span className="text-xs text-[#7E91B8]">更新中…</span>}
                  {loadingCellSub && <span className="text-xs text-[#7AA4FF]">載入程式碼中…</span>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-code text-[#7E91B8] tabular-nums">
                    顯示 {visibleScoreboardProblems.length} / {scoreboard.problems.length} 題
                  </span>
                  <button
                    type="button"
                    onClick={() => setOnlyActiveProblems((prev) => !prev)}
                    aria-pressed={onlyActiveProblems}
                    className={`rounded border px-2.5 py-1 text-xs font-bold ui-transition ${
                      onlyActiveProblems
                        ? "border-[#1E5BFF]/60 bg-[#1E5BFF]/20 text-[#7AA4FF]"
                        : "rail-btn"
                    }`}
                  >
                    {onlyActiveProblems ? "只顯示有作答的題目 ✓" : "只顯示有作答的題目"}
                  </button>
                </div>
              </div>

              {onlyActiveProblems && activeProblemIds.size === 0 && (
                <div className="rounded border border-white/15 bg-white/[0.03] px-3 py-2 text-xs text-[#B8C5E0] flex flex-wrap items-center justify-between gap-2">
                  <span>此班級目前尚無任何實作提交紀錄，暫時顯示全部題目。</span>
                  <button
                    type="button"
                    onClick={() => setOnlyActiveProblems(false)}
                    className="font-bold text-[#7AA4FF] hover:underline"
                  >
                    切換為顯示全部 {scoreboard.problems.length} 題
                  </button>
                </div>
              )}

              <div className="rail-frame overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                      <th className="px-3 py-2.5 min-w-[56px] text-center whitespace-nowrap">名次</th>
                      <th className="px-3 py-2.5 min-w-[160px] whitespace-nowrap">學生（點姓名看紀錄）</th>
                      <th className="px-3 py-2.5 min-w-[80px] text-center whitespace-nowrap">AC 題數</th>
                      <th className="px-3 py-2.5 min-w-[68px] text-right whitespace-nowrap">總分</th>
                      {visibleScoreboardProblems.map((p) => (
                        <th
                          key={p.id}
                          title={`${p.code} ${p.title}`}
                          className="px-2 py-2.5 text-center min-w-[92px] max-w-[120px]"
                        >
                          <div className="font-code font-bold text-[#7AA4FF]">{p.code}</div>
                          <div className="mt-0.5 truncate text-[10px] font-normal text-[#7E91B8]">
                            {p.title}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {scoreboard.rows.map((row) => (
                      <tr key={row.studentId} className="hover:bg-white/[0.03]">
                        <td className="px-3 py-2.5 text-center font-code font-bold text-[#FFD452]">
                          {row.rank}
                        </td>
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => jumpToStudentSubmissions(row.studentId)}
                            className="text-left group"
                            title={`查看 ${row.displayName} 的所有提交紀錄`}
                          >
                            <div className="font-bold text-white group-hover:text-[#7AA4FF] group-hover:underline">
                              {row.displayName}
                            </div>
                            <div className="font-code text-[10px] text-[#7E91B8]">
                              {row.username}
                            </div>
                          </button>
                        </td>
                        <td className="px-3 py-2.5 text-center font-code font-bold text-[#4ADE80] tabular-nums">
                          {row.solvedCount}
                        </td>
                        <td className="px-3 py-2.5 text-right font-code font-bold text-white tabular-nums">
                          {row.totalScore}
                        </td>
                        {visibleScoreboardProblems.map((p) => {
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
                              ? "bg-[#22B14C]/18 text-[#4ADE80] border-[#22B14C]/40 hover:border-[#4ADE80]"
                              : cell.status === "PA"
                                ? "bg-[#FFC20E]/18 text-[#FFD452] border-[#FFC20E]/40 hover:border-[#FFD452]"
                                : "bg-[#E21D2D]/16 text-[#FF7A85] border-[#E21D2D]/40 hover:border-[#FF7A85]";
                          return (
                            <td key={p.id} className="px-1.5 py-2 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  void openStudentProblemSubmission(row.studentId, p.id)
                                }
                                title={`點擊檢視 ${row.displayName} 在 ${p.code} 的最新程式碼`}
                                className={`w-full rounded border px-1.5 py-1 font-code ui-transition cursor-pointer ${tone}`}
                              >
                                <div className="font-extrabold tabular-nums">{cell.bestScore}</div>
                                <div className="text-[10px] opacity-80 tabular-nums">
                                  {cell.attempts} 次
                                </div>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-[11px] text-[#7E91B8]">
                小提示：點選任何有作答的成績格，可直接彈出該生在此題最新繳交的程式碼與錯誤輸出；點選學生姓名則切換至該生完整提交紀錄。
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Student Submissions Inspector */}
      {tab === "submissions" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={subFilterClass}
              onChange={(e) => {
                setSubFilterClass(e.target.value);
                void refreshSubmissions({ classId: e.target.value });
              }}
              aria-label="班級篩選"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white"
            >
              <option value="">全部班級</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={subFilterStudent}
              onChange={(e) => {
                setSubFilterStudent(e.target.value);
                void refreshSubmissions({ studentId: e.target.value });
              }}
              aria-label="學生篩選"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white"
            >
              <option value="">全部學生</option>
              {studentOptions.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.username})
                </option>
              ))}
            </select>

            <select
              value={subFilterProblem}
              onChange={(e) => {
                setSubFilterProblem(e.target.value);
                void refreshSubmissions({ problemId: e.target.value });
              }}
              aria-label="題目篩選"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white"
            >
              <option value="">全部題目</option>
              {problems.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} · {p.title}
                </option>
              ))}
            </select>

            <select
              value={subFilterVerdict}
              onChange={(e) => {
                setSubFilterVerdict(e.target.value);
                void refreshSubmissions({ verdict: e.target.value });
              }}
              aria-label="結果篩選"
              className="rounded border border-white/25 bg-[#070C22]/85 px-2.5 py-1.5 text-xs font-bold text-white"
            >
              <option value="">全部結果</option>
              {(["AC", "PA", "WA", "TLE", "RE", "MLE", "CE", "SE"] as OjVerdict[]).map(
                (v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                )
              )}
            </select>

            {hasSubFilters && (
              <button
                type="button"
                onClick={resetSubmissionFilters}
                className="rail-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold"
              >
                <RotateCcw className="h-3 w-3" />
                <span>重設篩選</span>
              </button>
            )}

            {loadingSubs && <span className="text-xs text-[#7E91B8]">篩選中…</span>}
          </div>

          <div className="rail-frame overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                  <th className="px-3 py-2.5 w-12">#</th>
                  <th className="px-3 py-2.5">學生</th>
                  <th className="px-3 py-2.5">題目</th>
                  <th className="px-3 py-2.5 w-28">結果</th>
                  <th className="px-3 py-2.5 w-20 text-center">通過測資</th>
                  <th className="px-3 py-2.5 w-16 text-right">得分</th>
                  <th className="px-3 py-2.5 w-24">語言</th>
                  <th className="px-3 py-2.5 w-20 text-right">耗時</th>
                  <th className="px-3 py-2.5 w-40">提交時間 (台灣)</th>
                  <th className="px-4 py-2.5 w-28 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {submissions.map((s) => {
                  const hasErrMsg =
                    Boolean(s.compile_output) ||
                    s.case_results.some((cr) => Boolean(cr.stderrPreview));
                  return (
                    <tr key={s.id} className="hover:bg-white/[0.03]">
                      <td className="px-3 py-2.5 font-code text-[#7E91B8] tabular-nums">{s.id}</td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (s.user_id) {
                              const sid = String(s.user_id);
                              setSubFilterStudent(sid);
                              void refreshSubmissions({ studentId: sid });
                            }
                          }}
                          className="text-left group"
                        >
                          <div className="font-bold text-white group-hover:text-[#7AA4FF]">
                            {s.student_name}
                          </div>
                          <div className="font-code text-[10px] text-[#7E91B8]">
                            {s.student_username}
                          </div>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 font-bold text-white">
                        <span className="font-code text-[#7AA4FF] mr-1">{s.problem_code}</span>
                        {s.problem_title}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <OjVerdictBadge verdict={s.verdict} />
                          {hasErrMsg && (
                            <span
                              title="含錯誤訊息 / Traceback，點選看程式碼檢視詳情"
                              className="inline-flex items-center gap-0.5 rounded border border-[#E21D2D]/40 bg-[#E21D2D]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#FF7A85]"
                            >
                              <AlertTriangle className="h-2.5 w-2.5" />
                              錯誤訊息
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center font-code text-[#B8C5E0] tabular-nums">
                        {s.passed_cases} / {s.total_cases}
                      </td>
                      <td className="px-3 py-2.5 text-right font-code font-bold text-white tabular-nums">
                        {s.score}
                      </td>
                      <td className="px-3 py-2.5 font-code text-[#B8C5E0]">
                        {OJ_LANGUAGE_LABELS[s.language]}
                      </td>
                      <td className="px-3 py-2.5 text-right font-code text-[#B8C5E0] tabular-nums">
                        {s.runtime_ms} ms
                      </td>
                      <td className="px-3 py-2.5 font-code text-[11px] text-[#7E91B8] tabular-nums">
                        {formatTaipeiTime(s.created_at)}
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setActiveSub(s)}
                          className="text-xs font-bold text-[#7AA4FF] hover:underline"
                        >
                          看程式碼 →
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {submissions.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-[#7E91B8]">
                      目前沒有符合篩選條件的學生提交紀錄。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Problem Create/Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="rail-frame max-h-[92vh] w-full max-w-4xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/20 px-4 py-3">
              <h2 className="text-base font-extrabold text-white">
                {editing.id ? `編輯實作題目 ${editing.code}` : "新增實作題目"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rail-btn p-1.5"
                aria-label="關閉編輯視窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">題號 (code)*</label>
                  <input
                    required
                    disabled={Boolean(editing.id)}
                    value={editing.code}
                    onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                    placeholder="P068"
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2.5 py-1.5 font-code text-white disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">場次年月</label>
                  <input
                    value={editing.exam_ym}
                    onChange={(e) => setEditing({ ...editing, exam_ym: e.target.value })}
                    placeholder="2026-11"
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2.5 py-1.5 font-code text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">網址識別碼 (slug)</label>
                  <input
                    disabled={Boolean(editing.id)}
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="p068-my-problem"
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2.5 py-1.5 font-code text-white disabled:opacity-50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-[#B8C5E0]">題目標題*</label>
                  <input
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">難度</label>
                  <select
                    value={editing.difficulty}
                    onChange={(e) =>
                      setEditing({ ...editing, difficulty: e.target.value as Difficulty })
                    }
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2 py-1.5 text-white"
                  >
                    <option value="basic">初級</option>
                    <option value="medium">中級</option>
                    <option value="advanced">進階</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">時限 (ms)</label>
                  <input
                    type="number"
                    min={200}
                    max={5000}
                    value={editing.time_limit_ms}
                    onChange={(e) =>
                      setEditing({ ...editing, time_limit_ms: Number(e.target.value) })
                    }
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2 py-1.5 font-code text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">記憶體 (MB)</label>
                  <input
                    type="number"
                    min={64}
                    max={1024}
                    value={editing.memory_limit_mb}
                    onChange={(e) =>
                      setEditing({ ...editing, memory_limit_mb: Number(e.target.value) })
                    }
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2 py-1.5 font-code text-white"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block font-bold text-[#B8C5E0]">開放班級</label>
                  <select
                    value={editing.class_id}
                    onChange={(e) => setEditing({ ...editing, class_id: e.target.value })}
                    className="w-full rounded border border-white/25 bg-[#070C22] px-2 py-1.5 text-white"
                  >
                    <option value="">全站公開</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        僅限 {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#B8C5E0]">標籤（逗號分隔）</label>
                <input
                  value={editing.tagsText}
                  onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                  className="w-full rounded border border-white/25 bg-[#070C22] px-2.5 py-1.5 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#B8C5E0]">題目敘述*</label>
                <textarea
                  required
                  rows={4}
                  value={editing.statement_md}
                  onChange={(e) => setEditing({ ...editing, statement_md: e.target.value })}
                  className="w-full rounded border border-white/25 bg-[#070C22] p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">輸入說明</label>
                  <textarea
                    rows={2}
                    value={editing.input_format}
                    onChange={(e) => setEditing({ ...editing, input_format: e.target.value })}
                    className="w-full rounded border border-white/25 bg-[#070C22] p-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">輸出說明</label>
                  <textarea
                    rows={2}
                    value={editing.output_format}
                    onChange={(e) => setEditing({ ...editing, output_format: e.target.value })}
                    className="w-full rounded border border-white/25 bg-[#070C22] p-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#B8C5E0]">資料範圍與限制</label>
                <textarea
                  rows={2}
                  value={editing.constraints_text}
                  onChange={(e) => setEditing({ ...editing, constraints_text: e.target.value })}
                  className="w-full rounded border border-white/25 bg-[#070C22] p-2 font-code text-white"
                />
              </div>

              {/* Public Samples */}
              <div className="space-y-2 border-t border-white/15 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#7AA4FF]">公開範例（顯示於題面）</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        samples: [
                          ...editing.samples,
                          { input: "", output: "", explanation: "" },
                        ],
                      })
                    }
                    className="rail-btn px-2 py-1 text-[11px] font-bold"
                  >
                    + 新增範例
                  </button>
                </div>
                {editing.samples.map((s, idx) => (
                  <div key={idx} className="rail-well p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <textarea
                      rows={2}
                      placeholder="範例輸入 (stdin)"
                      value={s.input}
                      onChange={(e) => {
                        const next = [...editing.samples];
                        next[idx] = { ...s, input: e.target.value };
                        setEditing({ ...editing, samples: next });
                      }}
                      className="rounded border border-white/20 bg-[#0B1230] p-1.5 font-code text-white"
                    />
                    <textarea
                      rows={2}
                      placeholder="範例輸出 (stdout)"
                      value={s.output}
                      onChange={(e) => {
                        const next = [...editing.samples];
                        next[idx] = { ...s, output: e.target.value };
                        setEditing({ ...editing, samples: next });
                      }}
                      className="rounded border border-white/20 bg-[#0B1230] p-1.5 font-code text-[#4ADE80]"
                    />
                  </div>
                ))}
              </div>

              {/* Test Cases & Subtask Points */}
              <div className="space-y-2 border-t border-white/15 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#4ADE80]">判題測資與子題配分*</span>
                    <span
                      className={`rounded border px-2 py-0.5 font-code text-[11px] font-bold ${
                        subtaskPointsSum === 100
                          ? "border-[#22B14C]/50 bg-[#22B14C]/15 text-[#4ADE80]"
                          : "border-[#FFC20E]/50 bg-[#FFC20E]/15 text-[#FFD452]"
                      }`}
                    >
                      總配分：{subtaskPointsSum} / 100
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        test_cases: [
                          ...editing.test_cases,
                          {
                            subtask_group: 2,
                            subtask_name: "隱藏測資",
                            subtask_points: 60,
                            is_sample: false,
                            stdin_text: "",
                            expected_output: "",
                          },
                        ],
                      })
                    }
                    className="rail-btn px-2 py-1 text-[11px] font-bold"
                  >
                    + 新增測資
                  </button>
                </div>

                {editing.test_cases.map((tc, idx) => (
                  <div key={idx} className="rail-well p-2.5 space-y-2">
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                      <input
                        type="number"
                        min={1}
                        aria-label="子題群組"
                        value={tc.subtask_group}
                        onChange={(e) => {
                          const next = [...editing.test_cases];
                          next[idx] = { ...tc, subtask_group: Number(e.target.value) };
                          setEditing({ ...editing, test_cases: next });
                        }}
                        className="rounded border border-white/20 bg-[#0B1230] px-2 py-1 font-code text-white"
                      />
                      <input
                        placeholder="子題名稱"
                        value={tc.subtask_name}
                        onChange={(e) => {
                          const next = [...editing.test_cases];
                          next[idx] = { ...tc, subtask_name: e.target.value };
                          setEditing({ ...editing, test_cases: next });
                        }}
                        className="col-span-2 rounded border border-white/20 bg-[#0B1230] px-2 py-1 text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        max={100}
                        aria-label="子題分數"
                        value={tc.subtask_points}
                        onChange={(e) => {
                          const next = [...editing.test_cases];
                          next[idx] = { ...tc, subtask_points: Number(e.target.value) };
                          setEditing({ ...editing, test_cases: next });
                        }}
                        className="rounded border border-white/20 bg-[#0B1230] px-2 py-1 font-code text-[#FFD452]"
                      />
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={tc.is_sample}
                          onChange={(e) => {
                            const next = [...editing.test_cases];
                            next[idx] = { ...tc, is_sample: e.target.checked };
                            setEditing({ ...editing, test_cases: next });
                          }}
                        />
                        {tc.is_sample ? "公開範例" : "隱藏測資"}
                      </label>
                      <button
                        type="button"
                        disabled={editing.test_cases.length <= 1}
                        onClick={() =>
                          setEditing({
                            ...editing,
                            test_cases: editing.test_cases.filter((_, i) => i !== idx),
                          })
                        }
                        className="justify-self-end rail-btn p-1 text-[#FF7A85] disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <textarea
                        rows={2}
                        placeholder="測資輸入 (stdin)"
                        value={tc.stdin_text}
                        onChange={(e) => {
                          const next = [...editing.test_cases];
                          next[idx] = { ...tc, stdin_text: e.target.value };
                          setEditing({ ...editing, test_cases: next });
                        }}
                        className="rounded border border-white/20 bg-[#0B1230] p-1.5 font-code text-white"
                      />
                      <textarea
                        rows={2}
                        placeholder="預期輸出 (stdout)"
                        value={tc.expected_output}
                        onChange={(e) => {
                          const next = [...editing.test_cases];
                          next[idx] = { ...tc, expected_output: e.target.value };
                          setEditing({ ...editing, test_cases: next });
                        }}
                        className="rounded border border-white/20 bg-[#0B1230] p-1.5 font-code text-[#4ADE80]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/15 pt-3">
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">Python 3 起始範本</label>
                  <textarea
                    rows={4}
                    value={editing.starter_python}
                    onChange={(e) => setEditing({ ...editing, starter_python: e.target.value })}
                    className="w-full rounded border border-white/25 bg-[#070C22] p-2 font-code text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#B8C5E0]">C++ 17 起始範本</label>
                  <textarea
                    rows={4}
                    value={editing.starter_cpp}
                    onChange={(e) => setEditing({ ...editing, starter_cpp: e.target.value })}
                    className="w-full rounded border border-white/25 bg-[#070C22] p-2 font-code text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#B8C5E0]">
                  參考解法 / 提示（學生 AC 後自動解鎖）
                </label>
                <textarea
                  rows={3}
                  value={editing.editorial_md}
                  onChange={(e) => setEditing({ ...editing, editorial_md: e.target.value })}
                  className="w-full rounded border border-white/25 bg-[#070C22] p-2 text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/20 px-4 py-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rail-btn px-3 py-1.5 text-xs font-bold"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rail-btn-green inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "儲存中…" : "儲存題目"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* JSON Quick Import Modal */}
      {importOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="rail-frame max-h-[88vh] w-full max-w-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/20 px-4 py-3">
              <h2 className="text-sm font-extrabold text-white">JSON 快速匯入實作題</h2>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="rail-btn p-1.5"
                aria-label="關閉匯入視窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto">
              <p className="text-xs text-[#B8C5E0]">
                貼上符合下列結構的 JSON（含公開範例與隱藏測資），即可一鍵建立新題目。
              </p>
              <textarea
                rows={16}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                spellCheck={false}
                className="w-full rounded border border-white/25 bg-[#070C22] p-3 font-code text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-white/20 px-4 py-3">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="rail-btn px-3 py-1.5 text-xs font-bold"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleJsonImport}
                className="rail-btn-green px-4 py-1.5 text-xs font-bold"
              >
                確認匯入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Free AI Diagnosis Settings Modal */}
      {aiConfigOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="免費 AI 診斷設定"
          onClick={() => setAiConfigOpen(false)}
        >
          <div
            className="rail-frame max-h-[88vh] w-full max-w-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/20 px-4 py-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#5EEAD4]" />
                <h2 className="text-sm font-extrabold text-white">免費 AI 程式碼診斷設定</h2>
              </div>
              <button
                type="button"
                onClick={() => setAiConfigOpen(false)}
                className="rail-btn p-1.5"
                aria-label="關閉 AI 設定視窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto text-xs">
              <div className="rail-well p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="font-bold text-[#B8C5E0]">目前狀態</div>
                    {aiConfigLoading ? (
                      <div className="text-[#7E91B8]">檢查設定中…</div>
                    ) : aiConfig?.ready ? (
                      <div className="text-[#4ADE80] font-bold">
                        已就緒：優先使用 {aiConfig.activeProvider}
                      </div>
                    ) : (
                      <div className="text-[#FFD452] font-bold">
                        尚未設定免費 AI 金鑰（填入下方任一免綁卡金鑰即可立即啟用）
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={aiTesting || aiConfigLoading || !aiConfig?.ready}
                    onClick={() => void handleTestAiConnection()}
                    className="rail-btn-cobalt inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold disabled:opacity-50"
                  >
                    {aiTesting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>{aiTesting ? "測試中…" : "測試 AI 連線"}</span>
                  </button>
                </div>
                {aiConfig?.gateway.configured && (
                  <div className="text-[11px] text-[#7E91B8]">
                    偵測到 Vercel AI Gateway 憑證（{aiConfig.gateway.hint}），若未設定自訂金鑰將自動使用作為備援。
                  </div>
                )}
                {aiTestResult && (
                  <div className="space-y-1.5 pt-1">
                    {aiTestResult.ok ? (
                      <div className="rounded border border-[#22B14C]/45 bg-[#22B14C]/12 px-2.5 py-1.5 text-[11px] font-bold text-[#4ADE80]">
                        連線成功：實際由 {aiTestResult.provider}（{aiTestResult.model}）回應，耗時{" "}
                        {aiTestResult.latencyMs} ms
                      </div>
                    ) : (
                      <div className="rounded border border-[#E21D2D]/45 bg-[#E21D2D]/12 px-2.5 py-1.5 text-[11px] text-[#FF7A85]">
                        {aiTestResult.error}
                      </div>
                    )}
                    {aiTestResult.warnings && aiTestResult.warnings.length > 0 && (
                      <div className="rounded border border-[#FFC20E]/45 bg-[#FFC20E]/12 px-2.5 py-1.5 text-[11px] text-[#FFD452]">
                        前序供應商失敗（已自動切換備援）：{aiTestResult.warnings.join(" / ")}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {aiConfigErr && (
                <div className="rounded border border-[#E21D2D]/50 bg-[#E21D2D]/15 px-3 py-2 text-[#FF7A85]">
                  {aiConfigErr}
                </div>
              )}
              {aiConfigMsg && (
                <div className="rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-3 py-2 text-[#4ADE80]">
                  {aiConfigMsg}
                </div>
              )}

              <div className="space-y-3">
                {/* Cloudflare Workers AI */}
                {aiConfig?.cloudflare && (
                  <div className="rail-well border-[#FFC20E]/40 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 text-[#FFD452]" />
                        <span className="font-extrabold text-white">
                          Cloudflare Workers AI
                        </span>
                        {aiConfig.cloudflare.configured ? (
                          <span className="rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-1.5 py-0.5 font-code text-[10px] font-bold text-[#4ADE80]">
                            已設定 ({aiConfig.cloudflare.source === "env" ? "環境變數" : "後台"} · ID {aiConfig.cloudflare.accountIdHint})
                          </span>
                        ) : (
                          <span className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-[#7E91B8]">
                            未設定
                          </span>
                        )}
                      </div>
                      <a
                        href={aiConfig.cloudflare.signupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#7AA4FF] hover:underline"
                      >
                        開啟 Workers AI
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="text-[11px] text-[#B8C5E0]">
                      {aiConfig.cloudflare.freeTierNote}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cfAccountInput}
                        onChange={(e) => setCfAccountInput(e.target.value)}
                        placeholder="Account ID（32 碼英數字）"
                        autoComplete="off"
                        spellCheck={false}
                        className="rail-input px-2.5 py-1.5 font-code text-xs"
                      />
                      <input
                        type="password"
                        value={cfTokenInput}
                        onChange={(e) => setCfTokenInput(e.target.value)}
                        placeholder="API Token（權限選 Workers AI）"
                        autoComplete="off"
                        className="rail-input px-2.5 py-1.5 font-code text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {aiConfig.cloudflare.source === "db" && (
                        <button
                          type="button"
                          onClick={() => void handleSaveCloudflare(true)}
                          disabled={aiSavingProvider === "cloudflare"}
                          className="rail-btn px-2.5 py-1.5 font-bold text-[#FF7A85] disabled:opacity-50"
                        >
                          清除
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleSaveCloudflare(false)}
                        disabled={
                          aiSavingProvider === "cloudflare" ||
                          !cfAccountInput.trim() ||
                          !cfTokenInput.trim()
                        }
                        className="rail-btn-green px-3 py-1.5 font-bold disabled:opacity-50"
                      >
                        {aiSavingProvider === "cloudflare" ? "儲存中…" : "儲存"}
                      </button>
                    </div>
                  </div>
                )}

                {(aiConfig?.providers ?? []).map((p) => (
                  <div key={p.key} className="rail-well p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 text-[#7AA4FF]" />
                        <span className="font-extrabold text-white">{p.label}</span>
                        {p.configured ? (
                          <span className="rounded border border-[#22B14C]/50 bg-[#22B14C]/15 px-1.5 py-0.5 font-code text-[10px] font-bold text-[#4ADE80]">
                            已設定 ({p.source === "env" ? "環境變數" : "後台"} · {p.hint})
                          </span>
                        ) : (
                          <span className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-[#7E91B8]">
                            未設定
                          </span>
                        )}
                      </div>
                      <a
                        href={p.signupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#7AA4FF] hover:underline"
                      >
                        免費申請金鑰
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="text-[11px] text-[#B8C5E0]">{p.freeTierNote}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="password"
                        value={aiKeyInputs[p.key]}
                        onChange={(e) =>
                          setAiKeyInputs((prev) => ({ ...prev, [p.key]: e.target.value }))
                        }
                        placeholder="貼上 API Key（儲存於伺服器資料庫，僅教師可用且不外洩明碼）"
                        autoComplete="off"
                        className="flex-1 min-w-[200px] rail-input px-2.5 py-1.5 font-code text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveAiKey(p.key, false)}
                        disabled={aiSavingProvider === p.key || !aiKeyInputs[p.key].trim()}
                        className="rail-btn-green px-3 py-1.5 font-bold disabled:opacity-50"
                      >
                        {aiSavingProvider === p.key ? "儲存中…" : "儲存"}
                      </button>
                      {p.source === "db" && (
                        <button
                          type="button"
                          onClick={() => void handleSaveAiKey(p.key, true)}
                          disabled={aiSavingProvider === p.key}
                          className="rail-btn px-2.5 py-1.5 font-bold text-[#FF7A85] disabled:opacity-50"
                        >
                          清除
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#7E91B8]">
                分析結果會快取於資料庫，同一筆提交重複開啟不會消耗額度；學生端完全看不到此功能。
              </p>
            </div>
          </div>
        </div>
      )}

      <OjSubmissionModal
        submissionId={activeSub?.id ?? null}
        initialDetail={activeSub}
        enableTeacherAi
        onOpenAiSettings={() => {
          setActiveSub(null);
          openAiSettings();
        }}
        onClose={() => setActiveSub(null)}
      />

      <OjLoadingOverlay
        open={loadingCellSub}
        title="正在讀取學生程式碼與判題明細"
        badge="教師監看"
        stages={[
          { afterSec: 0, text: "正在從資料庫載入該生最新提交紀錄…" },
          { afterSec: 3, text: "正在整理測資結果與行號程式碼，請稍候…" },
        ]}
      />
    </div>
  );
}
