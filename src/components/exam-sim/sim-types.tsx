import type { OjSampleCase } from "@/lib/types";

export type SimMode = "reading" | "practical";

export type DesktopAppId = "apcs" | "pdf" | "idle" | "codeblocks" | "backup";

export type ApcsUploadLang = "c" | "cpp" | "java" | "python";

export const APCS_LANG_OPTIONS: Array<{
  key: ApcsUploadLang;
  label: string;
  ext: string;
  runnable?: "python" | "cpp";
}> = [
  { key: "c", label: "C Files (*.c)", ext: ".c" },
  { key: "cpp", label: "C++ Files (*.cpp)", ext: ".cpp", runnable: "cpp" },
  { key: "java", label: "Java Files (*.java)", ext: ".java" },
  { key: "python", label: "Python 3 Files (*.py)", ext: ".py", runnable: "python" },
];

export interface VirtualFile {
  name: string;
  folder: "Desktop" | "backup";
  content: string;
  language?: "python" | "cpp" | "c" | "java" | "binary" | "pdf";
  updatedAt: string;
  problemIdx?: number;
}

export interface PracticalProblemSim {
  id: number;
  code: string;
  slug: string;
  title: string;
  exam_ym: string;
  statement_md: string;
  input_format: string;
  output_format: string;
  constraints_text: string;
  samples: OjSampleCase[];
}

export interface PreExecRow {
  seq: number;
  qNum: number;
  langLabel: string;
  action: string;
  result: string;
  ok: boolean;
  time: string;
}

export type SimMilestoneKey =
  | "r_login"
  | "r_answer"
  | "r_submit"
  | "p_login"
  | "p_download"
  | "p_ide_save"
  | "p_ide_run"
  | "p_upload"
  | "p_submit";

export function formatApcsClock(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatApcsTimeLeft(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}小時${m}分${sec}秒`;
}

export function ApcsBrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      className={`inline-flex items-baseline font-black tracking-tight select-none ${
        size === "sm" ? "text-xl" : "text-4xl sm:text-5xl"
      }`}
      style={{ fontFamily: "Georgia, serif", letterSpacing: "-0.04em" }}
    >
      <span style={{ color: "#1E6F50" }}>A</span>
      <span style={{ color: "#1F4E79" }}>P</span>
      <span style={{ color: "#2E86AB" }}>C</span>
      <span style={{ color: "#7CB518" }}>S</span>
    </span>
  );
}
