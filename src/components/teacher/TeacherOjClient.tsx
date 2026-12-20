"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Code2,
  Edit3,
  Eye,
  EyeOff,
  FileJson,
  History,
  ListChecks,
  Plus,
  Save,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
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
import { OjVerdictBadge } from "../oj/OjVerdictBadge";
import { OjSubmissionModal } from "../oj/OjSubmissionModal";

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
  const [tab, setTab] = useState<"problems" | "scoreboard" | "submissions">("problems");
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
  const [subFilterProblem, setSubFilterProblem] = useState<string>("");
  const [subFilterVerdict, setSubFilterVerdict] = useState<string>("");
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [activeSub, setActiveSub] = useState<OjSubmissionDetail | null>(null);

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

  async function refreshScoreboard(classId: number) {
    setLoadingBoard(true);
    try {
      const res = await fetch(`/api/oj/scoreboard?classId=${classId}`);
      if (res.ok) {
        setScoreboard((await res.json()) as OjScoreboardPayload);
      }
    } finally {
      setLoadingBoard(false);
    }
  }

  async function refreshSubmissions(next: {
    classId?: string;
    problemId?: string;
    verdict?: string;
  }) {
    const cid = next.classId ?? subFilterClass;
    const pid = next.problemId ?? subFilterProblem;
    const vd = next.verdict ?? subFilterVerdict;
    setLoadingSubs(true);
    try {
      const qs = new URLSearchParams();
      if (cid) qs.set("classId", cid);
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
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-white">實作判題（OJ）管理控台</h1>
          <p className="text-xs text-[#B8C5E0]">
            管理 Python 3 / C++ 17 實作題、APCS 子題與隱藏測資，並檢視全班記分板與學生繳交的程式碼。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          { id: "problems" as const, label: `題目與測資管理 (${problems.length})`, icon: ListChecks },
          { id: "scoreboard" as const, label: "班級記分板", icon: Trophy },
          { id: "submissions" as const, label: `學生程式碼檢視 (${submissions.length})`, icon: History },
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

      {/* Tab 2: Class Scoreboard */}
      {tab === "scoreboard" && (
        <div className="space-y-3">
          {classes.length === 0 ? (
            <div className="rail-frame p-6 text-center text-sm text-[#B8C5E0]">
              尚未建立任何班級。
            </div>
          ) : (
            <>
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
              </div>

              <div className="rail-frame overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                      <th className="px-3 py-2.5 w-14 text-center">名次</th>
                      <th className="px-3 py-2.5">學生</th>
                      <th className="px-3 py-2.5 w-20 text-center">AC 題數</th>
                      <th className="px-3 py-2.5 w-20 text-right">總分</th>
                      {scoreboard.problems.map((p) => (
                        <th key={p.id} className="px-2 py-2.5 text-center font-code min-w-[72px]">
                          {p.code}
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
                          <div className="font-bold text-white">{row.displayName}</div>
                          <div className="font-code text-[10px] text-[#7E91B8]">
                            {row.username}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center font-code font-bold text-[#4ADE80]">
                          {row.solvedCount}
                        </td>
                        <td className="px-3 py-2.5 text-right font-code font-bold text-white">
                          {row.totalScore}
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
                                <div className="font-extrabold">{cell.bestScore}</div>
                                <div className="text-[10px] opacity-80">{cell.attempts} 次</div>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 3: Student Submissions Inspector */}
      {tab === "submissions" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={subFilterClass}
              onChange={(e) => {
                setSubFilterClass(e.target.value);
                refreshSubmissions({ classId: e.target.value });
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
              value={subFilterProblem}
              onChange={(e) => {
                setSubFilterProblem(e.target.value);
                refreshSubmissions({ problemId: e.target.value });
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
                refreshSubmissions({ verdict: e.target.value });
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

            {loadingSubs && <span className="text-xs text-[#7E91B8]">篩選中…</span>}
          </div>

          <div className="rail-frame overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/20 bg-[#070C22]/75 text-[#B8C5E0]">
                  <th className="px-3 py-2.5 w-14">#</th>
                  <th className="px-3 py-2.5">學生</th>
                  <th className="px-3 py-2.5">題目</th>
                  <th className="px-3 py-2.5 w-24">結果</th>
                  <th className="px-3 py-2.5 w-16 text-right">得分</th>
                  <th className="px-3 py-2.5 w-24">語言</th>
                  <th className="px-3 py-2.5 w-20 text-right">耗時</th>
                  <th className="px-3 py-2.5 w-36">提交時間</th>
                  <th className="px-4 py-2.5 w-24 text-right">程式碼</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {submissions.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.03]">
                    <td className="px-3 py-2.5 font-code text-[#7E91B8]">{s.id}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-white">{s.student_name}</div>
                      <div className="font-code text-[10px] text-[#7E91B8]">
                        {s.student_username}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-bold text-white">
                      <span className="font-code text-[#7AA4FF] mr-1">{s.problem_code}</span>
                      {s.problem_title}
                    </td>
                    <td className="px-3 py-2.5">
                      <OjVerdictBadge verdict={s.verdict} />
                    </td>
                    <td className="px-3 py-2.5 text-right font-code font-bold text-white">
                      {s.score}
                    </td>
                    <td className="px-3 py-2.5 font-code text-[#B8C5E0]">
                      {OJ_LANGUAGE_LABELS[s.language]}
                    </td>
                    <td className="px-3 py-2.5 text-right font-code text-[#B8C5E0]">
                      {s.runtime_ms} ms
                    </td>
                    <td className="px-3 py-2.5 font-code text-[11px] text-[#7E91B8]">
                      {s.created_at}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveSub(s)}
                        className="text-xs font-bold text-[#7AA4FF] hover:underline"
                      >
                        檢視 →
                      </button>
                    </td>
                  </tr>
                ))}
                {submissions.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-[#7E91B8]">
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

      <OjSubmissionModal
        submissionId={activeSub?.id ?? null}
        initialDetail={activeSub}
        onClose={() => setActiveSub(null)}
      />
    </div>
  );
}
