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
    freeTierNote: "支援 AI Studio（AIza…）與 Vertex Express（AQ.…）金鑰，繁體中文與 APCS 程式碼分析品質最佳（gemini-2.5-flash）。",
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
      "每天 10,000 Neurons 免費（免綁卡），優先使用 qwen3-30b-a3b / deepseek-r1-distill-qwen-32b / llama-3.3-70b。",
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
        "你是一位擅長 APCS（大學程式設計先修檢測）的資訊教師助教，協助老師精準診斷學生程式碼到底錯在哪、以及學生距離 AC 還差哪些步驟。",
        "請先完整讀完題目敘述、輸入/輸出格式、範例說明，再從**第 1 行到最後一行**逐行檢查學生程式碼，最後才下結論。",
        "強制檢查清單（每個都要實際核對過）：",
        "1. **變數遮蔽 / 覆寫**：內層迴圈是否用了和外層參數同名的變數（例如外層讀了扣分 `b`，內層又寫 `b = c[3*d+2]` 把原本的 `b` 蓋掉）。",
        "2. **遺漏條件 / 多餘條件**：例如只寫 `if move[f] > 0:` 漏掉負數情況，或 `<` / `<=` / `>` / `>=` 寫反。",
        "3. **縮排與迴圈位置錯誤**：是否把應在整個迴圈結束後才執行的加分、扣分、找最大/最小值、或 `ans = 0` 誤放進迴圈內，導致重複執行或被重置。",
        "4. **索引越界、型別溢位（C++ `int` vs `long long`）、輸入輸出格式、語法/縮排錯誤**。",
        "語言鐵律（切勿混淆）：",
        "- Python 的 `x % n`（當 `n > 0`）結果**永遠在 `0` 到 `n-1` 之間**，絕對不會是負數！且 `s[-0:] + s[:-0] == s` 不會出錯，不要建議多此一舉的 `(x % n + n) % n`。",
        "- C++ 的 `%` 會保留被除數正負號（負數取餘可能為負）。",
        "驗證鐵律：**嚴禁捏造假的執行輸出**。請拿第一筆失敗的範例輸入，照著學生程式碼實際手算追蹤一遍，確認你指出的 bug 真的能解釋「學生輸出」為何不同於「預期輸出」，並確認你的修正程式碼照跑後會得到預期輸出。",
        "請用**繁體中文**、口吻務實且精準，嚴格依照以下 5 個小節輸出（不要客套、不要廢話）：",
        "### 錯誤總結",
        "用 1–2 句直指目前完成度與**所有**核心錯誤原因。",
        "### 具體錯誤與行號",
        "以條列逐一指出每個錯誤的**行號**、原本寫錯的程式碼與邏輯，以及它會在哪筆範例或哪種邊界條件出錯。",
        "### 還需要完成哪些步驟才能 AC",
        "從學生「目前的程式碼」出發：先用 1 句肯定他**已經做對**的部分，再用編號步驟 `1. 2. 3.` 條列他還需要修改或補完的所有地方。",
        "### 課堂引導提示",
        "提供 1–2 句「不直接給完整程式碼答案」的口語引導問句，方便老師上課直接問學生。",
        "### 修正與補完關鍵程式碼",
        "提供可直接複製執行的精簡修正程式碼。**絕對不要在程式碼區塊裡加行號前綴（例如不要寫 `12: `）**，改用簡短註解說明修改處即可。",
      ].join("\n");

  const sampleText = ctx.samples
    .slice(0, 4)
    .map(
      (s, i) =>
        `範例 ${i + 1}：\n輸入：\n${truncate(s.input, 500)}\n輸出：\n${truncate(s.output, 300)}${
          s.explanation ? `\n說明：${truncate(s.explanation, 1200)}` : ""
        }`
    )
    .join("\n\n");

  const caseLines = ctx.caseResults.map((c) => {
    const parts = [
      `測資 #${c.caseIndex}（子題 ${c.subtaskGroup} · ${c.isSample ? "公開範例" : "隱藏測資"}）：${c.verdict} (${c.runtimeMs}ms)`,
    ];
    if (c.isSample && c.verdict !== "AC" && c.actualPreview !== undefined) {
      if (c.stdinPreview) {
        parts.push(`  輸入: ${JSON.stringify(truncate(c.stdinPreview, 300))}`);
      }
      parts.push(`  學生輸出: ${JSON.stringify(truncate(c.actualPreview, 240))}`);
      parts.push(`  預期輸出: ${JSON.stringify(truncate(c.expectedPreview ?? "", 240))}`);
    }
    if (c.stderrPreview) {
      parts.push(`  stderr: ${truncate(c.stderrPreview, 400)}`);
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
    `- 題目敘述：\n${truncate(ctx.statementMd, 3600)}`,
    ctx.inputFormat ? `- 輸入格式：\n${truncate(ctx.inputFormat, 1200)}` : "",
    ctx.outputFormat ? `- 輸出格式：\n${truncate(ctx.outputFormat, 800)}` : "",
    ctx.constraintsText ? `- 限制：\n${truncate(ctx.constraintsText, 800)}` : "",
    sampleText ? `### 範例測資\n${sampleText}` : "",
    ctx.editorialMd ? `### 官方解法參考（勿整段照抄）\n${truncate(ctx.editorialMd, 1600)}` : "",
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

function stripReasoningTags(raw: string): string {
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

async function callGemini(
  apiKey: string,
  model: string,
  system: string,
  messages: OjAiChatMessage[],
  opts?: { maxOutputTokens?: number; disableThinking?: boolean }
): Promise<ProviderCallResult> {
  try {
    const isVertexExpress = apiKey.startsWith("AQ.");
    const url = isVertexExpress
      ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(
          model
        )}:generateContent`
      : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent`;

    const generationConfig: Record<string, unknown> = {
      temperature: 0.15,
      maxOutputTokens: opts?.maxOutputTokens ?? 4096,
    };
    if (!opts?.disableThinking && model === "gemini-2.5-flash") {
      generationConfig.thinkingConfig = { thinkingBudget: 2048 };
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(35_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        status: res.status,
        message: `${isVertexExpress ? "Gemini(Vertex)" : "Gemini"} HTTP ${res.status}: ${errText.slice(0, 180)}`,
      };
    }
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = stripReasoningTags(
      parts
        .filter((p) => !p.thought)
        .map((p) => p.text ?? "")
        .join("")
    );
    if (!text) {
      return { ok: false, status: 502, message: "Gemini 回傳空白內容" };
    }
    return {
      ok: true,
      text,
      provider: isVertexExpress ? "Google Gemini (Vertex Express)" : "Google Gemini",
      model,
    };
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
  maxTokens?: number;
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
        temperature: 0.15,
        max_tokens: opts.maxTokens ?? 3000,
        messages: [{ role: "system", content: opts.system }, ...opts.messages],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        status: res.status,
        message: `${opts.providerLabel} (${opts.model}) HTTP ${res.status}: ${errText.slice(0, 160)}`,
      };
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = stripReasoningTags(data.choices?.[0]?.message?.content ?? "");
    if (!text) {
      return { ok: false, status: 502, message: `${opts.providerLabel} (${opts.model}) 回傳空白內容` };
    }
    return { ok: true, text, provider: opts.providerLabel, model: opts.model };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      message: `${opts.providerLabel} (${opts.model}) 連線失敗：${err instanceof Error ? err.message : "unknown"}`,
    };
  }
}

async function callConfiguredAiProviders(
  db: DbClient,
  oidcHeader: string | null | undefined,
  system: string,
  messages: OjAiChatMessage[],
  opts?: { maxTokens?: number; disableThinking?: boolean }
): Promise<
  | { ok: true; text: string; provider: string; model: string; failedAttempts: string[] }
  | { ok: false; error: string; needsSetup: boolean; failedAttempts: string[] }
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
      const res = await callGemini(geminiKey, model, system, messages, {
        maxOutputTokens: opts?.maxTokens,
        disableThinking: opts?.disableThinking,
      });
      if (res.ok) return { ...res, failedAttempts: attempts };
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
      maxTokens: opts?.maxTokens,
    });
    if (res.ok) return { ...res, failedAttempts: attempts };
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
      maxTokens: opts?.maxTokens,
      extraHeaders: { "X-Title": "APCS TraceLab OJ Teacher Assistant" },
    });
    if (res.ok) return { ...res, failedAttempts: attempts };
    attempts.push(res.message);
  }

  if (cfAccountId && cfApiToken) {
    const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      cfAccountId
    )}/ai/v1/chat/completions`;
    for (const model of [
      "@cf/qwen/qwen3-30b-a3b-fp8",
      "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      "@cf/qwen/qwen2.5-coder-32b-instruct",
    ]) {
      const res = await callOpenAiCompat({
        url: cfUrl,
        token: cfApiToken,
        providerLabel: "Cloudflare Workers AI",
        model,
        system,
        messages,
        maxTokens: opts?.maxTokens,
      });
      if (res.ok) return { ...res, failedAttempts: attempts };
      attempts.push(res.message);
      if (res.status !== 400 && res.status !== 404 && res.status !== 429 && res.status !== 503 && res.status !== 502) {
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
        maxTokens: opts?.maxTokens,
      });
      if (res.ok) return { ...res, failedAttempts: attempts };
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
      failedAttempts: [],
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
    failedAttempts: attempts,
    error: isBillingOrAuth
      ? "目前的 AI 服務憑證無法使用（可能未驗證免費額度或金鑰無效）。建議點擊「設定免費 AI Key」填入免綁卡的 Google Gemini（AI Studio）或 Groq 免費金鑰。"
      : `AI 分析暫時失敗，請稍後再試。（${truncate(hint, 220)}）`,
  };
}

export async function testTeacherAiConnection(
  db: DbClient,
  oidcHeader: string | null | undefined
): Promise<
  | { ok: true; provider: string; model: string; latencyMs: number; warnings: string[] }
  | { ok: false; error: string; needsSetup: boolean; warnings: string[] }
> {
  const t0 = Date.now();
  const res = await callConfiguredAiProviders(
    db,
    oidcHeader,
    "請只回覆 OK，不要加任何說明。",
    [{ role: "user", content: "1+1=?" }],
    { maxTokens: 64, disableThinking: true }
  );
  if (!res.ok) {
    return {
      ok: false,
      error: res.error,
      needsSetup: res.needsSetup,
      warnings: res.failedAttempts,
    };
  }
  return {
    ok: true,
    provider: res.provider,
    model: res.model,
    latencyMs: Date.now() - t0,
    warnings: res.failedAttempts,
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
    "如果老師質疑先前的分析錯了，請立刻回到**原始學生程式碼（含行號）與範例輸入**重新逐行手算驗證，絕不護短、也絕不捏造假的執行輸出。",
    "語言鐵律：Python `x % n`（`n > 0`）永遠在 `0..n-1`，不會是負數；C++ `%` 才會保留被除數正負號。",
    "檢查重點：變數遮蔽（內層同名變數蓋掉外層參數）、遺漏負數/邊界條件、縮排與迴圈位置錯誤。",
    "若提供程式碼修正，**絕對不要在程式碼區塊內加行號前綴（例如不要寫 `12: `）**，確保老師可直接複製測試。",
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
