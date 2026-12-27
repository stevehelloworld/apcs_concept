import type { DbClient } from "./db";
import type { OjCaseResult, OjLanguage, OjSampleCase, OjVerdict } from "./types";

export type OjAiSimpleProviderKey = "gemini" | "groq" | "openrouter";
export type OjAiProviderKey = OjAiSimpleProviderKey | "cloudflare";

export interface OjAiProviderMeta {
  key: OjAiSimpleProviderKey;
  label: string;
  envVar: string;
  metaKey: string;
  freeTierNote: string;
  signupUrl: string;
}

export const OJ_AI_PROVIDERS: OjAiProviderMeta[] = [
  {
    key: "gemini",
    label: "Google Gemini（推薦）",
    envVar: "GEMINI_API_KEY",
    metaKey: "ai_key_gemini",
    freeTierNote: "免綁卡免費額度，繁體中文與 APCS 程式碼分析品質最佳（gemini-2.5-flash）。",
    signupUrl: "https://aistudio.google.com/apikey",
  },
  {
    key: "groq",
    label: "Groq（Llama 3.3 70B）",
    envVar: "GROQ_API_KEY",
    metaKey: "ai_key_groq",
    freeTierNote: "免綁卡免費額度，推論極快（llama-3.3-70b-versatile）。",
    signupUrl: "https://console.groq.com/keys",
  },
  {
    key: "openrouter",
    label: "OpenRouter Free",
    envVar: "OPENROUTER_API_KEY",
    metaKey: "ai_key_openrouter",
    freeTierNote: "免綁卡使用 openrouter/free 免費模型池。",
    signupUrl: "https://openrouter.ai/keys",
  },
];

export interface OjAiProviderStatus {
  key: OjAiSimpleProviderKey;
  label: string;
  configured: boolean;
  source: "env" | "db" | "none";
  hint: string;
  freeTierNote: string;
  signupUrl: string;
}

export interface OjAiCloudflareStatus {
  configured: boolean;
  source: "env" | "db" | "none";
  accountIdHint: string;
  tokenHint: string;
  signupUrl: string;
  freeTierNote: string;
}

export interface OjAiConfigSummary {
  ready: boolean;
  activeProvider: string | null;
  providers: OjAiProviderStatus[];
  cloudflare: OjAiCloudflareStatus;
  gateway: {
    configured: boolean;
    source: "env" | "oidc" | "none";
    hint: string;
  };
}

export interface OjAiDiagnosisRecord {
  id: number;
  submission_id: number;
  provider: string;
  model: string;
  diagnosis_md: string;
  created_at: string;
}

export interface OjAiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface OjAiFollowupRecord {
  id: number;
  submission_id: number;
  role: "user" | "assistant";
  content: string;
  provider: string;
  model: string;
  created_at: string;
}

export interface OjDiagnosisContext {
  problemCode: string;
  problemTitle: string;
  examYm: string;
  statementMd: string;
  inputFormat: string;
  outputFormat: string;
  constraintsText: string;
  samples: OjSampleCase[];
  editorialMd: string;
  studentName: string;
  language: OjLanguage;
  code: string;
  verdict: OjVerdict;
  score: number;
  passedCases: number;
  totalCases: number;
  compileOutput: string;
  caseResults: OjCaseResult[];
  failedHiddenCases: Array<{
    caseIndex: number;
    subtaskGroup: number;
    subtaskName: string;
    verdict: OjVerdict;
    stdinPreview: string;
    expectedPreview: string;
  }>;
}

const CF_ACCOUNT_META_KEY = "ai_key_cf_account_id";
const CF_TOKEN_META_KEY = "ai_key_cf_token";
const AI_META_KEYS = [
  ...OJ_AI_PROVIDERS.map((p) => p.metaKey),
  CF_ACCOUNT_META_KEY,
  CF_TOKEN_META_KEY,
];

function maskKey(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 8) return "••••";
  return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}\n…(已截斷)`;
}

function numberLines(code: string): string {
  return code
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line, i) => `${i + 1}: ${line}`)
    .join("\n");
}

async function readDbAiKeys(db: DbClient): Promise<Map<string, string>> {
  const ph = AI_META_KEYS.map(() => "?").join(",");
  const rows = await db.queryAll<{ meta_key: string; meta_value: string }>(
    `SELECT meta_key, meta_value FROM oj_runner_meta WHERE meta_key IN (${ph})`,
    AI_META_KEYS
  );
  const map = new Map<string, string>();
  for (const r of rows) {
    const val = String(r.meta_value ?? "").trim();
    if (val) map.set(String(r.meta_key), val);
  }
  return map;
}

function resolveGatewayToken(oidcHeader?: string | null): {
  token: string;
  source: "env" | "oidc" | "none";
} {
  const envKey = process.env.AI_GATEWAY_API_KEY?.trim();
  if (envKey) return { token: envKey, source: "env" };
  const hdr = oidcHeader?.trim();
  if (hdr) return { token: hdr, source: "oidc" };
  const envOidc = process.env.VERCEL_OIDC_TOKEN?.trim();
  if (envOidc) return { token: envOidc, source: "oidc" };
  return { token: "", source: "none" };
}

export async function getTeacherAiConfigStatus(
  db: DbClient,
  oidcHeader?: string | null
): Promise<OjAiConfigSummary> {
  const dbKeys = await readDbAiKeys(db);
  const providers: OjAiProviderStatus[] = OJ_AI_PROVIDERS.map((p) => {
    const envVal = process.env[p.envVar]?.trim() ?? "";
    const dbVal = dbKeys.get(p.metaKey) ?? "";
    if (envVal) {
      return {
        key: p.key,
        label: p.label,
        configured: true,
        source: "env",
        hint: maskKey(envVal),
        freeTierNote: p.freeTierNote,
        signupUrl: p.signupUrl,
      };
    }
    if (dbVal) {
      return {
        key: p.key,
        label: p.label,
        configured: true,
        source: "db",
        hint: maskKey(dbVal),
        freeTierNote: p.freeTierNote,
        signupUrl: p.signupUrl,
      };
    }
    return {
      key: p.key,
      label: p.label,
      configured: false,
      source: "none",
      hint: "",
      freeTierNote: p.freeTierNote,
      signupUrl: p.signupUrl,
    };
  });

  const cfEnvAcc = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
  const cfEnvTok = process.env.CLOUDFLARE_API_TOKEN?.trim() ?? "";
  const cfDbAcc = dbKeys.get(CF_ACCOUNT_META_KEY) ?? "";
  const cfDbTok = dbKeys.get(CF_TOKEN_META_KEY) ?? "";
  const cfAcc = cfEnvAcc || cfDbAcc;
  const cfTok = cfEnvTok || cfDbTok;
  const cfConfigured = Boolean(cfAcc && cfTok);
  const cfSource: "env" | "db" | "none" = cfConfigured
    ? cfEnvAcc && cfEnvTok
      ? "env"
      : "db"
    : "none";

  const cloudflare: OjAiCloudflareStatus = {
    configured: cfConfigured,
    source: cfSource,
    accountIdHint: cfAcc ? maskKey(cfAcc) : "",
    tokenHint: cfTok ? maskKey(cfTok) : "",
    signupUrl: "https://dash.cloudflare.com/?to=/:account/ai/workers-ai",
    freeTierNote:
      "每天 10,000 Neurons 免費（免綁卡），使用 qwen2.5-coder-32b-instruct 與 llama-3.3-70b-instruct。",
  };

  const gw = resolveGatewayToken(oidcHeader);
  const firstConfigured = providers.find((p) => p.configured);
  const activeProvider = firstConfigured
    ? firstConfigured.label
    : cfConfigured
      ? "Cloudflare Workers AI"
      : gw.source !== "none"
        ? gw.source === "oidc"
          ? "Vercel AI Gateway（自動 OIDC）"
          : "Vercel AI Gateway"
        : null;

  return {
    ready: Boolean(activeProvider),
    activeProvider,
    providers,
    cloudflare,
    gateway: {
      configured: gw.source !== "none",
      source: gw.source,
      hint: gw.source === "oidc" ? "OIDC 已啟用" : maskKey(gw.token),
    },
  };
}

export async function saveTeacherCloudflareConfig(
  db: DbClient,
  accountId: string,
  apiToken: string,
  clear = false
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (clear) {
    await db.execBatch([
      { sql: "DELETE FROM oj_runner_meta WHERE meta_key = ?", args: [CF_ACCOUNT_META_KEY] },
      { sql: "DELETE FROM oj_runner_meta WHERE meta_key = ?", args: [CF_TOKEN_META_KEY] },
    ]);
    return { ok: true };
  }

  const acc = accountId.trim();
  const tok = apiToken.trim();
  if (!acc || !tok) {
    return { ok: false, error: "請同時填入 Cloudflare Account ID 與 API Token。" };
  }
  if (acc.length < 16 || acc.length > 64 || /\s/.test(acc)) {
    return { ok: false, error: "Cloudflare Account ID 格式不正確（通常為 32 碼英數字）。" };
  }
  if (tok.length < 16 || tok.length > 256 || /\s/.test(tok)) {
    return { ok: false, error: "Cloudflare API Token 格式不正確（長度須為 16–256 字元，且不可含空白）。" };
  }

  await db.execBatch([
    { sql: "DELETE FROM oj_runner_meta WHERE meta_key = ?", args: [CF_ACCOUNT_META_KEY] },
    {
      sql: "INSERT INTO oj_runner_meta (meta_key, meta_value, updated_at) VALUES (?, ?, datetime('now'))",
      args: [CF_ACCOUNT_META_KEY, acc],
    },
    { sql: "DELETE FROM oj_runner_meta WHERE meta_key = ?", args: [CF_TOKEN_META_KEY] },
    {
      sql: "INSERT INTO oj_runner_meta (meta_key, meta_value, updated_at) VALUES (?, ?, datetime('now'))",
      args: [CF_TOKEN_META_KEY, tok],
    },
  ]);
  return { ok: true };
}

export async function saveTeacherAiKey(
  db: DbClient,
  provider: OjAiProviderKey,
  apiKey: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const meta = OJ_AI_PROVIDERS.find((p) => p.key === provider);
  if (!meta) return { ok: false, error: "不支援的 AI 服務商。" };
  const trimmed = apiKey.trim();

  if (!trimmed) {
    await db.run("DELETE FROM oj_runner_meta WHERE meta_key = ?", [meta.metaKey]);
    return { ok: true };
  }

  if (trimmed.length < 10 || trimmed.length > 256 || /\s/.test(trimmed)) {
    return {
      ok: false,
      error: "API Key 格式不正確（長度須為 10–256 字元，且不可含空白）。",
    };
  }

  await db.execBatch([
    {
      sql: "DELETE FROM oj_runner_meta WHERE meta_key = ?",
      args: [meta.metaKey],
    },
    {
      sql: "INSERT INTO oj_runner_meta (meta_key, meta_value, updated_at) VALUES (?, ?, datetime('now'))",
      args: [meta.metaKey, trimmed],
    },
  ]);
  return { ok: true };
}

export function buildOjDiagnosisMessages(ctx: OjDiagnosisContext): {
  system: string;
  user: string;
} {
  const isAc = ctx.verdict === "AC";
  const system = isAc
    ? [
        "你是一位擅長 APCS（大學程式設計先修檢測）的資訊教師助教。",
        "這份學生程式已經取得 AC（100 分）。請用**繁體中文**精簡給出程式碼品質回饋，嚴格使用以下 3 個小節：",
        "### 表現總結",
        "1–2 句肯定亮點。",
        "### 潛在邊界與可讀性建議",
        "列出 1–3 點（時間/空間複雜度、溢位、命名、可簡化寫法）。",
        "### 進階延伸練習",
        "給老師 1 句可在課堂追問的延伸問題。",
      ].join("\n")
    : [
        "你是一位擅長 APCS（大學程式設計先修檢測）的資訊教師助教，協助老師快速看懂學生程式碼錯在哪、以及學生距離 AC 還差哪些步驟。",
        "請用**繁體中文**、口吻務實且精準，嚴格依照以下 5 個小節輸出（不要客套、不要廢話）：",
        "### 錯誤總結",
        "用 1–2 句直指目前完成度與最核心的錯誤原因。",
        "### 具體錯誤與行號",
        "以條列逐一指出錯誤的**行號**、原本寫錯的邏輯/語法，以及它會在哪種測資或邊界條件失敗（有反例可直接舉出）。若學生已寫的部分沒有語法或邏輯錯誤只是尚未寫完，請明確寫「目前寫出的部分沒有語法錯誤，主要是尚未完成後續邏輯」。",
        "### 還需要完成哪些步驟才能 AC",
        "從學生「目前的程式碼」出發：先用 1 句肯定他**已經做對**的部分，再用編號步驟 `1. 2. 3.` 條列他還缺哪些功能、輸入處理、演算法邏輯或邊界條件處理，照著做就能拿到 100 分。",
        "### 課堂引導提示",
        "提供 1–2 句「不直接給完整程式碼答案」的引導問句，方便老師上課直接問學生。",
        "### 修正與補完關鍵程式碼",
        "提供精簡的修正或補完程式碼片段，清楚標註改了或補了什麼。",
      ].join("\n");

  const sampleText = ctx.samples
    .slice(0, 3)
    .map(
      (s, i) =>
        `範例 ${i + 1}：\n輸入：\n${truncate(s.input, 300)}\n輸出：\n${truncate(s.output, 200)}${
          s.explanation ? `\n說明：${truncate(s.explanation, 260)}` : ""
        }`
    )
    .join("\n\n");

  const caseLines = ctx.caseResults.map((c) => {
    const parts = [
      `測資 #${c.caseIndex}（子題 ${c.subtaskGroup} · ${c.isSample ? "公開範例" : "隱藏測資"}）：${c.verdict} (${c.runtimeMs}ms)`,
    ];
    if (c.isSample && c.verdict !== "AC" && c.actualPreview !== undefined) {
      parts.push(`  學生輸出: ${JSON.stringify(truncate(c.actualPreview, 180))}`);
      parts.push(`  預期輸出: ${JSON.stringify(truncate(c.expectedPreview ?? "", 180))}`);
    }
    if (c.stderrPreview) {
      parts.push(`  stderr: ${truncate(c.stderrPreview, 350)}`);
    }
    return parts.join("\n");
  });

  const hiddenFailBlock =
    ctx.failedHiddenCases.length > 0
      ? ctx.failedHiddenCases
          .slice(0, 3)
          .map(
            (hc) =>
              `失敗隱藏測資 #${hc.caseIndex}（子題 ${hc.subtaskGroup}：${hc.subtaskName}，${hc.verdict}）：\n輸入：\n${hc.stdinPreview}\n預期輸出：\n${hc.expectedPreview}`
          )
          .join("\n\n")
      : "";

  const user = [
    `## 題目資訊`,
    `- 題號：${ctx.problemCode}${ctx.examYm ? `（${ctx.examYm}）` : ""} ${ctx.problemTitle}`,
    `- 題目敘述：\n${truncate(ctx.statementMd, 1600)}`,
    ctx.inputFormat ? `- 輸入格式：\n${truncate(ctx.inputFormat, 800)}` : "",
    ctx.outputFormat ? `- 輸出格式：\n${truncate(ctx.outputFormat, 400)}` : "",
    ctx.constraintsText ? `- 限制：\n${truncate(ctx.constraintsText, 400)}` : "",
    sampleText ? `### 範例測資\n${sampleText}` : "",
    ctx.editorialMd ? `### 官方解法參考（勿整段照抄）\n${truncate(ctx.editorialMd, 700)}` : "",
    "",
    `## 學生提交資訊`,
    `- 學生：${ctx.studentName || "學生"}`,
    `- 語言：${ctx.language === "cpp" ? "C++ 17" : "Python 3"}`,
    `- 判題結果：${ctx.verdict}（得分 ${ctx.score} / 100，通過 ${ctx.passedCases} / ${ctx.totalCases} 筆）`,
    ctx.compileOutput ? `### 編譯 / 系統訊息\n${truncate(ctx.compileOutput, 1000)}` : "",
    caseLines.length > 0 ? `### 各測資結果\n${caseLines.join("\n")}` : "",
    hiddenFailBlock ? `### 部分失敗的隱藏測資（僅供老師後台分析，請勿鼓勵直接背測資）\n${hiddenFailBlock}` : "",
    "",
    `### 學生繳交程式碼（含行號）`,
    "```" + (ctx.language === "cpp" ? "cpp" : "python"),
    numberLines(truncate(ctx.code, 12000)),
    "```",
  ]
    .filter(Boolean)
    .join("\n");

  return { system, user };
}

type ProviderCallResult =
  | { ok: true; text: string; provider: string; model: string }
  | { ok: false; status: number; message: string };

async function callGemini(
  apiKey: string,
  model: string,
  system: string,
  messages: OjAiChatMessage[]
): Promise<ProviderCallResult> {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(35_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: { temperature: 0.2, maxOutputTokens: 2000 },
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        status: res.status,
        message: `Gemini HTTP ${res.status}: ${errText.slice(0, 160)}`,
      };
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";
    if (!text) {
      return { ok: false, status: 502, message: "Gemini 回傳空白內容" };
    }
    return { ok: true, text, provider: "Google Gemini", model };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      message: `Gemini 連線失敗：${err instanceof Error ? err.message : "unknown"}`,
    };
  }
}

async function callOpenAiCompat(opts: {
  url: string;
  token: string;
  providerLabel: string;
  model: string;
  system: string;
  messages: OjAiChatMessage[];
  extraHeaders?: Record<string, string>;
}): Promise<ProviderCallResult> {
  try {
    const res = await fetch(opts.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${opts.token}`,
        ...(opts.extraHeaders ?? {}),
      },
      signal: AbortSignal.timeout(35_000),
      body: JSON.stringify({
        model: opts.model,
        temperature: 0.2,
        max_tokens: 2000,
        messages: [{ role: "system", content: opts.system }, ...opts.messages],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        status: res.status,
        message: `${opts.providerLabel} HTTP ${res.status}: ${errText.slice(0, 160)}`,
      };
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) {
      return { ok: false, status: 502, message: `${opts.providerLabel} 回傳空白內容` };
    }
    return { ok: true, text, provider: opts.providerLabel, model: opts.model };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      message: `${opts.providerLabel} 連線失敗：${err instanceof Error ? err.message : "unknown"}`,
    };
  }
}

async function callConfiguredAiProviders(
  db: DbClient,
  oidcHeader: string | null | undefined,
  system: string,
  messages: OjAiChatMessage[]
): Promise<
  | { ok: true; text: string; provider: string; model: string }
  | { ok: false; error: string; needsSetup: boolean }
> {
  const dbKeys = await readDbAiKeys(db);

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || dbKeys.get("ai_key_gemini") || "";
  const groqKey = process.env.GROQ_API_KEY?.trim() || dbKeys.get("ai_key_groq") || "";
  const openRouterKey =
    process.env.OPENROUTER_API_KEY?.trim() || dbKeys.get("ai_key_openrouter") || "";
  const cfAccountId =
    process.env.CLOUDFLARE_ACCOUNT_ID?.trim() || dbKeys.get(CF_ACCOUNT_META_KEY) || "";
  const cfApiToken =
    process.env.CLOUDFLARE_API_TOKEN?.trim() || dbKeys.get(CF_TOKEN_META_KEY) || "";
  const gw = resolveGatewayToken(oidcHeader);

  const attempts: string[] = [];

  if (geminiKey) {
    for (const model of ["gemini-2.5-flash", "gemini-2.5-flash-lite"]) {
      const res = await callGemini(geminiKey, model, system, messages);
      if (res.ok) return res;
      attempts.push(res.message);
      if (res.status !== 429 && res.status !== 503 && res.status !== 404) break;
    }
  }

  if (groqKey) {
    const res = await callOpenAiCompat({
      url: "https://api.groq.com/openai/v1/chat/completions",
      token: groqKey,
      providerLabel: "Groq",
      model: "llama-3.3-70b-versatile",
      system,
      messages,
    });
    if (res.ok) return res;
    attempts.push(res.message);
  }

  if (openRouterKey) {
    const res = await callOpenAiCompat({
      url: "https://openrouter.ai/api/v1/chat/completions",
      token: openRouterKey,
      providerLabel: "OpenRouter Free",
      model: "openrouter/free",
      system,
      messages,
      extraHeaders: { "X-Title": "APCS TraceLab OJ Teacher Assistant" },
    });
    if (res.ok) return res;
    attempts.push(res.message);
  }

  if (cfAccountId && cfApiToken) {
    const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      cfAccountId
    )}/ai/v1/chat/completions`;
    for (const model of [
      "@cf/qwen/qwen2.5-coder-32b-instruct",
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    ]) {
      const res = await callOpenAiCompat({
        url: cfUrl,
        token: cfApiToken,
        providerLabel: "Cloudflare Workers AI",
        model,
        system,
        messages,
      });
      if (res.ok) return res;
      attempts.push(res.message);
      if (res.status !== 400 && res.status !== 404 && res.status !== 429 && res.status !== 503) {
        break;
      }
    }
  }

  if (gw.token) {
    const primary = process.env.AI_GATEWAY_MODEL?.trim() || "google/gemini-2.5-flash";
    const fallbackModels =
      primary === "nvidia/nemotron-3.5-lightning-free"
        ? [primary]
        : [primary, "nvidia/nemotron-3.5-lightning-free"];
    for (const model of fallbackModels) {
      const res = await callOpenAiCompat({
        url: "https://ai-gateway.vercel.sh/v1/chat/completions",
        token: gw.token,
        providerLabel: "Vercel AI Gateway",
        model,
        system,
        messages,
      });
      if (res.ok) return res;
      attempts.push(res.message);
      if (res.status !== 402 && res.status !== 429 && res.status !== 503 && res.status !== 404) {
        break;
      }
    }
  }

  if (attempts.length === 0) {
    return {
      ok: false,
      needsSetup: true,
      error: "尚未設定免費 AI API Key。請點擊「設定免費 AI Key」填入 Google Gemini 或 Groq 的免綁卡免費金鑰即可立即啟用。",
    };
  }

  const hint = attempts.join(" | ");
  const isBillingOrAuth = /401|402|403|customer_verification|insufficient_funds|API_KEY_INVALID/i.test(
    hint
  );
  return {
    ok: false,
    needsSetup: isBillingOrAuth,
    error: isBillingOrAuth
      ? "目前的 AI 服務憑證無法使用（可能未驗證免費額度或金鑰無效）。建議點擊「設定免費 AI Key」填入免綁卡的 Google Gemini（AI Studio）或 Groq 免費金鑰。"
      : `AI 分析暫時失敗，請稍後再試。（${truncate(hint, 220)}）`,
  };
}

export async function runOjAiDiagnosis(
  db: DbClient,
  oidcHeader: string | null | undefined,
  ctx: OjDiagnosisContext
): Promise<
  | { ok: true; text: string; provider: string; model: string }
  | { ok: false; error: string; needsSetup: boolean }
> {
  const { system, user } = buildOjDiagnosisMessages(ctx);
  return callConfiguredAiProviders(db, oidcHeader, system, [{ role: "user", content: user }]);
}

export async function runOjAiFollowup(
  db: DbClient,
  oidcHeader: string | null | undefined,
  ctx: OjDiagnosisContext,
  initialDiagnosisMd: string,
  history: OjAiChatMessage[],
  teacherQuestion: string
): Promise<
  | { ok: true; text: string; provider: string; model: string }
  | { ok: false; error: string; needsSetup: boolean }
> {
  const { user: initialUserContext } = buildOjDiagnosisMessages(ctx);
  const system = [
    "你是一位擅長 APCS（大學程式設計先修檢測）的資訊教師助教，正在跟老師一對一討論同一份學生提交的程式碼。",
    "前文已提供完整題目敘述、測試結果、失敗測資、含行號的學生程式碼，以及第一輪診斷報告。",
    "請用**繁體中文**、口吻務實精準，直接回答老師的追問（不要重複整份第一輪報告、不要客套）。",
    "視問題需要直接給出：明確的行號、能戳破錯誤的最小反例測資、口語化課堂引導問句，或精簡可執行的修改程式碼片段。",
  ].join("\n");

  const messages: OjAiChatMessage[] = [{ role: "user", content: initialUserContext }];
  if (initialDiagnosisMd.trim()) {
    messages.push({ role: "assistant", content: truncate(initialDiagnosisMd, 4500) });
  }
  for (const m of history.slice(-10)) {
    const content = m.content.trim();
    if (!content) continue;
    messages.push({ role: m.role, content: truncate(content, 2000) });
  }
  messages.push({ role: "user", content: teacherQuestion.trim() });

  return callConfiguredAiProviders(db, oidcHeader, system, messages);
}
