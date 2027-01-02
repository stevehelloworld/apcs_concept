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

export function getCaretLineCol(text: string, pos: number): { line: number; col: number } {
  const slice = text.slice(0, pos);
  const lines = slice.split("\n");
  return { line: lines.length, col: lines[lines.length - 1].length };
}

/**
 * Official APCS brand mark with sweeping green-to-cyan arc across APCS letters
 * matching PDF p.1, p.2, and p.4.
 */
export function ApcsBrandMark({
  size = "md",
  className = "",
}: {
  size?: "xs" | "sm" | "md" | "fit";
  className?: string;
}) {
  const dims =
    size === "fit"
      ? "w-full h-full"
      : size === "xs"
        ? "w-[22px] h-[11px]"
        : size === "sm"
          ? "w-[68px] h-[28px]"
          : "w-[172px] h-[64px]";

  const gradId = `apcs-arc-${size}`;

  return (
    <svg
      viewBox="0 0 240 84"
      className={`${dims} shrink-0 select-none ${className}`}
      role="img"
      aria-label="APCS"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="65%" x2="100%" y2="25%">
          <stop offset="0%" stopColor="#8DC63F" />
          <stop offset="48%" stopColor="#6DB33F" />
          <stop offset="68%" stopColor="#3B9FB9" />
          <stop offset="100%" stopColor="#1D7FA8" />
        </linearGradient>
        <linearGradient id={`${gradId}-text-l`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#82B737" />
          <stop offset="100%" stopColor="#5D9A31" />
        </linearGradient>
        <linearGradient id={`${gradId}-text-r`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3DA3BE" />
          <stop offset="100%" stopColor="#1E7B9F" />
        </linearGradient>
      </defs>

      <text
        x="10"
        y="64"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="900"
        fontSize="66"
        letterSpacing="-2"
      >
        <tspan fill={`url(#${gradId}-text-l)`}>AP</tspan>
        <tspan fill={`url(#${gradId}-text-r)`}>CS</tspan>
      </text>

      {/* White knockout slash separating the sweeping arc cleanly */}
      <path
        d="M4 58 C62 34, 152 24, 236 30"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.96"
      />
      {/* Sweeping green-to-cyan arc */}
      <path
        d="M4 58 C62 34, 152 24, 236 30"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M36 47 C96 29, 170 25, 232 34"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        opacity="0.55"
      />
    </svg>
  );
}

/** Authentic Linux desktop icon SVGs matching official PDF p.5 & p.6 */
export function TrashIconSvg({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="trash-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8a9198" />
          <stop offset="35%" stopColor="#d2d7dc" />
          <stop offset="70%" stopColor="#a7aeb5" />
          <stop offset="100%" stopColor="#6c737a" />
        </linearGradient>
      </defs>
      <path d="M12 13 L36 13 L33 41 C32.8 42.5 31.5 43.5 30 43.5 L18 43.5 C16.5 43.5 15.2 42.5 15 41 Z" fill="url(#trash-body)" stroke="#4c5258" strokeWidth="1.2" />
      <ellipse cx="24" cy="12" rx="13" ry="3.8" fill="#c5cbd0" stroke="#4c5258" strokeWidth="1.2" />
      <ellipse cx="24" cy="12" rx="10" ry="2.2" fill="#565c63" />
      <line x1="19" y1="18" x2="20" y2="39" stroke="#7d848b" strokeWidth="1.4" />
      <line x1="24" y1="18" x2="24" y2="39" stroke="#7d848b" strokeWidth="1.4" />
      <line x1="29" y1="18" x2="28" y2="39" stroke="#7d848b" strokeWidth="1.4" />
    </svg>
  );
}

export function BackupFolderSvg({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="folder-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5d477" />
          <stop offset="100%" stopColor="#d19d34" />
        </linearGradient>
      </defs>
      <path d="M6 12 C6 10.5 7.2 9.5 8.8 9.5 L18 9.5 L21.5 13.5 L39.5 13.5 C41 13.5 42 14.5 42 16 L42 38 C42 39.5 40.8 40.5 39.2 40.5 L8.8 40.5 C7.2 40.5 6 39.5 6 38 Z" fill="#c6912d" stroke="#855f16" strokeWidth="1" />
      <rect x="9" y="13" width="30" height="7" rx="1" fill="#fbfbfa" opacity="0.92" />
      <path d="M5 17.5 C5 16.2 6 15.5 7.3 15.5 L40.7 15.5 C42 15.5 43 16.2 43 17.5 L41.8 39 C41.7 40.2 40.6 41 39.3 41 L8.7 41 C7.4 41 6.3 40.2 6.2 39 Z" fill="url(#folder-front)" stroke="#8c6618" strokeWidth="1" />
      <line x1="7" y1="18" x2="41" y2="18" stroke="#fff3c4" strokeWidth="1" opacity="0.7" />
    </svg>
  );
}

export function PdfFileIconSvg({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M10 5 L30 5 L38 13 L38 43 L10 43 Z" fill="#ffffff" stroke="#8b929a" strokeWidth="1.2" />
      <path d="M30 5 L30 13 L38 13 Z" fill="#d8dde2" stroke="#8b929a" strokeWidth="1" />
      <rect x="14" y="10" width="12" height="3" rx="0.5" fill="#d14338" />
      <rect x="14" y="17" width="19" height="2" fill="#4f565e" />
      <rect x="14" y="22" width="17" height="1.6" fill="#9ca3af" />
      <rect x="14" y="26" width="20" height="1.6" fill="#9ca3af" />
      <rect x="14" y="30" width="14" height="1.6" fill="#9ca3af" />
      <rect x="13" y="34" width="22" height="6" rx="1" fill="#c9302c" />
      <text x="24" y="38.8" textAnchor="middle" fill="#ffffff" fontSize="5" fontWeight="700" fontFamily="sans-serif">
        PDF
      </text>
    </svg>
  );
}

export function IdleIconSvg({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="6" y="6" width="36" height="36" rx="4" fill="#f7f7f7" stroke="#8b929a" strokeWidth="1.2" />
      <rect x="6" y="6" width="36" height="7" rx="3" fill="#dcdcdc" />
      {/* Python blue snake */}
      <path
        d="M24 16 C18.5 16 18.8 18.5 18.8 18.5 L18.8 21.5 L24.5 21.5 L24.5 22.8 L16.2 22.8 C16.2 22.8 13.5 22.5 13.5 27.2 C13.5 31.8 16.2 31.5 16.2 31.5 L18.2 31.5 L18.2 29.1 C18.2 29.1 18.1 26.4 20.9 26.4 L26.5 26.4 C26.5 26.4 29 26.4 29 24 L29 19 C29 19 29.3 16 24 16 Z"
        fill="#3776ab"
      />
      <circle cx="21" cy="18.8" r="1" fill="#ffffff" />
      {/* Python yellow snake */}
      <path
        d="M24 38 C29.5 38 29.2 35.5 29.2 35.5 L29.2 32.5 L23.5 32.5 L23.5 31.2 L31.8 31.2 C31.8 31.2 34.5 31.5 34.5 26.8 C34.5 22.2 31.8 22.5 31.8 22.5 L29.8 22.5 L29.8 24.9 C29.8 24.9 29.9 27.6 27.1 27.6 L21.5 27.6 C21.5 27.6 19 27.6 19 30 L19 35 C19 35 18.7 38 24 38 Z"
        fill="#ffd43b"
      />
      <circle cx="27" cy="35.2" r="1" fill="#ffffff" />
    </svg>
  );
}

export function CodeBlocksIconSvg({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cb-r" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f04b43" />
          <stop offset="100%" stopColor="#b01712" />
        </linearGradient>
        <linearGradient id="cb-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5ed358" />
          <stop offset="100%" stopColor="#1e8e24" />
        </linearGradient>
        <linearGradient id="cb-y" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe156" />
          <stop offset="100%" stopColor="#d49e00" />
        </linearGradient>
        <linearGradient id="cb-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4f9cf9" />
          <stop offset="100%" stopColor="#1a4eb5" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="17" height="17" rx="1.8" fill="url(#cb-r)" stroke="#7c100d" strokeWidth="1" />
      <rect x="25" y="6" width="17" height="17" rx="1.8" fill="url(#cb-g)" stroke="#145c18" strokeWidth="1" />
      <rect x="6" y="25" width="17" height="17" rx="1.8" fill="url(#cb-y)" stroke="#8f6a00" strokeWidth="1" />
      <rect x="25" y="25" width="17" height="17" rx="1.8" fill="url(#cb-b)" stroke="#11367c" strokeWidth="1" />
      <rect x="8" y="8" width="13" height="3" rx="1" fill="#ffffff" opacity="0.28" />
      <rect x="27" y="8" width="13" height="3" rx="1" fill="#ffffff" opacity="0.28" />
      <rect x="8" y="27" width="13" height="3" rx="1" fill="#ffffff" opacity="0.28" />
      <rect x="27" y="27" width="13" height="3" rx="1" fill="#ffffff" opacity="0.28" />
    </svg>
  );
}
