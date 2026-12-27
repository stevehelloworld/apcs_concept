"use client";

import { useEffect, useMemo, useState } from "react";
import { PrimmCodePane } from "./PrimmCodePane";
import { PrimmParsonsLab } from "./PrimmParsonsLab";
import { PrimmShell } from "./PrimmShell";
import {
  PrimmExamBridgeView,
  PrimmPredictView,
  PrimmSpotBugView,
} from "./PrimmStepBlocks";
import { PrimmTraceControls } from "./PrimmTraceControls";
import type {
  PrimmLang,
  PrimmModuleMeta,
  PrimmParsonsSpec,
  PrimmStepKey,
  PrimmTraceFrame,
} from "./primm-types";

const L1_MODULES: PrimmModuleMeta[] = [
  {
    id: "m1-div-short",
    number: 1,
    title: "負數除法與布林短路",
    focus: "Python 地板除法 vs C++ 向零截斷、and/or 短路防當機",
    examRefs: [
      { officialRef: "SIM-01", label: "負數地板除法與邏輯短路求值", tag: "基礎 · 追蹤" },
      { officialRef: "0915-Q10", label: "巢狀縮排與 0 的 Falsy 判斷", tag: "官方 · 追蹤" },
      { officialRef: "SIM-02", label: "運算子優先序與笛摩根等價條件分析", tag: "中階 · 靜態" },
    ],
    ojRefs: [
      {
        code: "P004",
        slug: "p004-logic-operators",
        title: "邏輯運算子",
        ym: "2017-10",
        why: "把非零當 True、判斷 AND / OR / XOR 多解共存",
      },
    ],
  },
  {
    id: "m2-masking",
    number: 2,
    title: "elif 遮蔽與邊界等號",
    focus: "條件順序吞掉區間、> vs >= 差一錯",
    examRefs: [
      { officialRef: "0915-Q17", label: "分數等第區間遮蔽錯誤數量計算", tag: "官方 · 除錯" },
      { officialRef: "SIM-03", label: "階梯折扣重複扣款的觸發金額區間", tag: "中階 · 除錯" },
      { officialRef: "SIM-04", label: "設計反例偵測三角形合法性與等腰順序誤置", tag: "進階 · 反例" },
      { officialRef: "SIM-27", label: "階梯運費區間遮蔽的錯誤金額數量", tag: "中階 · 除錯" },
    ],
    ojRefs: [
      {
        code: "P002",
        slug: "p002-triangle-type",
        title: "三角形辨別",
        ym: "2016-10",
        why: "先擋 a + b <= c，再判斷鈍角／直角／銳角",
      },
    ],
  },
  {
    id: "m3-elif-vs-if",
    number: 3,
    title: "if/if 對照 elif 與反例",
    focus: "互斥 vs 獨立條件、設計反例戳破程式漏洞",
    examRefs: [
      { officialRef: "0915-Q29", label: "以特定序列反例偵測 elif 最大最小值錯誤", tag: "官方 · 反例" },
      { officialRef: "SIM-31", label: "三數取中位數嚴格不等號邏輯缺陷反例", tag: "中階 · 反例" },
    ],
    ojRefs: [
      {
        code: "P005",
        slug: "p005-basketball-game",
        title: "籃球比賽",
        ym: "2019-06",
        why: "多回合獨立比較、勝負判定與平手輸出",
      },
      {
        code: "P064",
        slug: "p064-sports-points",
        title: "運動積分",
        ym: "2026-10",
        why: "真實課堂常錯：變數 b 被內層覆寫、最高最低分應獨立檢查",
      },
    ],
  },
  {
    id: "m4-invariant",
    number: 4,
    title: "後置條件與不可達死碼",
    focus: "從迴圈出口推導區間不變量、位元與優先序陷阱",
    examRefs: [
      { officialRef: "0915-Q27", label: "迴圈後置條件與靜態不可達死碼", tag: "官方 · 靜態" },
      { officialRef: "SIM-28", label: "while 迴圈後置條件與靜態不可達死碼", tag: "進階 · 靜態" },
      { officialRef: "SIM-29", label: "位元左移與加減運算子優先順序追蹤", tag: "基礎 · 追蹤" },
      { officialRef: "SIM-30", label: "n & (n - 1) 消除最低位元 1 的執行次數", tag: "中階 · 追蹤" },
    ],
    ojRefs: [
      {
        code: "P002",
        slug: "p002-triangle-type",
        title: "三角形辨別",
        ym: "2016-10",
        why: "排序後確保 a <= b <= c 不變量，後續條件才簡潔不漏",
      },
    ],
  },
];

function useAutoPlay(
  playing: boolean,
  step: number,
  maxStep: number,
  setStep: (n: number) => void,
  setPlaying: (v: boolean) => void
) {
  useEffect(() => {
    if (!playing) return;
    if (step >= maxStep) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep(step + 1), 900);
    return () => window.clearTimeout(timer);
  }, [playing, step, maxStep, setStep, setPlaying]);
}

/* =====================================================================
 * MODULE 1 — Negative Division & Short-Circuit Evaluation
 * ===================================================================== */

function Module1RunSandbox({ lang }: { lang: PrimmLang }) {
  const [a, setA] = useState(-7);
  const [b, setB] = useState(3);
  const [x, setX] = useState(0);
  const [safeOrder, setSafeOrder] = useState(true);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const pyQ = Math.floor(a / b);
  const pyR = ((a % b) + b) % b;
  const cppQRaw = Math.trunc(a / b);
  const cppQ = Object.is(cppQRaw, -0) ? 0 : cppQRaw;
  const cppRRaw = a % b;
  const cppR = Object.is(cppRRaw, -0) ? 0 : cppRRaw;

  const pythonLines = [
    `a, b, x = ${a}, ${b}, ${x}`,
    "q = a // b",
    "r = a % b",
    safeOrder ? "if x != 0 and 10 // x > 2:" : "if 10 // x > 2 and x != 0:",
    '    ans = "BIG"',
    "else:",
    '    ans = "SKIP"',
    "print(q, r, ans)",
  ];
  const cppLines = [
    `int a = ${a}, b = ${b}, x = ${x};`,
    "int q = a / b;",
    "int r = a % b;",
    safeOrder ? "if (x != 0 && 10 / x > 2) {" : "if (10 / x > 2 && x != 0) {",
    '    ans = "BIG";',
    "} else {",
    '    ans = "SKIP";',
    '} cout << q << " " << r << " " << ans;',
  ];

  const frames = useMemo<PrimmTraceFrame[]>(() => {
    const q = lang === "python" ? pyQ : cppQ;
    const r = lang === "python" ? pyR : cppR;
    const list: PrimmTraceFrame[] = [
      {
        linePython: 1,
        lineCpp: 1,
        vars: { a, b, x },
        changed: ["a", "b", "x"],
        annotation: "載入輸入",
        note: `先放進三個變數：a = ${a}、b = ${b}、x = ${x}。`,
      },
      {
        linePython: 2,
        lineCpp: 2,
        vars: { a, b, x, q },
        changed: ["q"],
        annotation: `${a} ÷ ${b} → ${q}`,
        tone: q === pyQ && pyQ !== cppQ ? "warn" : "neutral",
        note:
          lang === "python"
            ? `Python 的 // 永遠往數線左邊取整：${a} // ${b} = ${pyQ}（C++ 會截斷成 ${cppQ}）。`
            : `C++ 的整數除法向 0 截斷：${a} / ${b} = ${cppQ}（Python 會往左掉到 ${pyQ}）。`,
      },
      {
        linePython: 3,
        lineCpp: 3,
        vars: { a, b, x, q, r },
        changed: ["r"],
        annotation: `驗算 ${q}×${b}+(${r}) = ${q * b + r}`,
        tone: r < 0 ? "warn" : "ok",
        note:
          lang === "python"
            ? `Python 取餘結果永遠在 0..${b - 1}，不會是負數：${a} % ${b} = ${pyR}。`
            : `C++ 取餘跟著被除數正負號走：${a} % ${b} = ${cppR}。`,
      },
    ];

    if (!safeOrder && x === 0) {
      list.push({
        linePython: 4,
        lineCpp: 4,
        vars: { a, b, x, q, r },
        annotation: "除以 0 當機！",
        tone: "bad",
        crashed: true,
        note:
          lang === "python"
            ? "順序寫反了！先算 10 // 0 直接拋出 ZeroDivisionError（RE），根本還沒檢查 x != 0。"
            : "順序寫反了！先算 10 / 0 直接觸發除零執行錯誤（SIGFPE），根本還沒檢查 x != 0。",
      });
      return list;
    }

    const condLeft = safeOrder ? x !== 0 : Math.floor(10 / x) > 2;
    const finalTrue = x !== 0 && Math.floor(10 / x) > 2;
    list.push({
      linePython: 4,
      lineCpp: 4,
      vars: { a, b, x, q, r },
      annotation:
        safeOrder && x === 0
          ? "左邊 False → 短路跳過"
          : finalTrue
            ? "兩邊皆 True ✓"
            : "條件 False",
      tone: finalTrue ? "ok" : "warn",
      note:
        safeOrder && x === 0
          ? "and / && 左邊已經是 False，右邊的 10 // x 根本不會執行，安全躲過除零！"
          : `條件結果為 ${finalTrue ? "True" : "False"}（左邊 ${condLeft ? "True" : "False"}）。`,
    });

    const ans = finalTrue ? '"BIG"' : '"SKIP"';
    list.push({
      linePython: finalTrue ? 5 : 7,
      lineCpp: finalTrue ? 5 : 7,
      vars: { a, b, x, q, r, ans },
      changed: ["ans"],
      annotation: `ans = ${ans}`,
      tone: "ok",
      note: finalTrue ? '走進 if 分支，ans 設為 "BIG"。' : '走進 else 分支，ans 設為 "SKIP"。',
    });
    list.push({
      linePython: 8,
      lineCpp: 8,
      vars: { a, b, x, q, r, ans },
      annotation: "印出結果",
      tone: "ok",
      output: `${q} ${r} ${finalTrue ? "BIG" : "SKIP"}`,
      note: `最終輸出：${q} ${r} ${finalTrue ? "BIG" : "SKIP"}。`,
    });
    return list;
  }, [a, b, x, safeOrder, lang, pyQ, pyR, cppQ, cppR]);

  const maxStep = frames.length - 1;
  const safeStep = Math.min(step, maxStep);
  useAutoPlay(playing, safeStep, maxStep, setStep, setPlaying);
  const cur = frames[safeStep];

  const minTick = Math.min(-15, pyQ * b - 1, a - 1);
  const maxTick = Math.max(15, pyQ * b + b, a + 1);
  const xFor = (v: number) => 42 + ((v - minTick) / (maxTick - minTick)) * 416;

  return (
    <div className="space-y-4 min-w-0">
      {/* Live Teacher Sandbox Controls */}
      <div className="rail-well p-3 flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 font-code text-white">
          <span className="text-[#7E91B8]">a=</span>
          <input
            type="range"
            min={-15}
            max={15}
            value={a}
            onChange={(e) => {
              setA(Number(e.target.value));
              setPlaying(false);
              setStep(1);
            }}
            className="w-24 sm:w-28 accent-[#14B8C4]"
          />
          <span className="w-7 font-bold tabular-nums">{a}</span>
        </label>

        <label className="flex items-center gap-2 font-code text-white">
          <span className="text-[#7E91B8]">b=</span>
          <input
            type="range"
            min={2}
            max={7}
            value={b}
            onChange={(e) => {
              setB(Number(e.target.value));
              setPlaying(false);
              setStep(1);
            }}
            className="w-16 accent-[#14B8C4]"
          />
          <span className="w-4 font-bold tabular-nums">{b}</span>
        </label>

        <div className="flex items-center gap-1.5 font-code">
          <span className="text-[#7E91B8]">x=</span>
          {[0, 2, 5].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setX(val);
                setPlaying(false);
                setStep(3);
              }}
              className={`rounded border px-2 py-0.5 font-bold ${
                x === val
                  ? "border-[#14B8C4] bg-[#14B8C4]/20 text-white"
                  : "border-white/20 text-[#B8C5E0] hover:text-white"
              }`}
            >
              {val}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setSafeOrder((s) => !s);
            setPlaying(false);
            setStep(3);
          }}
          className={`rounded border px-2.5 py-1 font-code text-[11px] font-bold ${
            safeOrder
              ? "border-[#22B14C]/60 bg-[#22B14C]/18 text-[#4ADE80]"
              : "border-[#E21D2D]/60 bg-[#E21D2D]/18 text-[#FF7A85]"
          }`}
        >
          {safeOrder ? "✓ 安全順序：先擋 x != 0" : "✕ 危險順序：先除 10 // x"}
        </button>
      </div>

      {/* Code <-> State Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
        <PrimmCodePane
          title="live_div_and_guard"
          lang={lang}
          lines={lang === "python" ? pythonLines : cppLines}
          activeLine={lang === "python" ? cur.linePython : cur.lineCpp}
          annotations={
            cur.annotation
              ? {
                  [lang === "python" ? cur.linePython : cur.lineCpp]: {
                    text: cur.annotation,
                    tone: cur.tone,
                  },
                }
              : undefined
          }
        />

        <div className="space-y-3 min-w-0">
          {/* Synchronized Number Line Comparison */}
          <div className="rail-well p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">數線對照：Python vs C++</span>
              <span className="font-code text-[11px] text-[#7E91B8] tabular-nums">
                {a} ÷ {b} ≈ {(a / b).toFixed(2)}
              </span>
            </div>
            <svg viewBox="0 0 500 105" className="w-full h-auto" role="img" aria-label="Python 與 C++ 負數除法對照數線">
              <line x1="28" y1="54" x2="472" y2="54" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
              <line x1={xFor(0)} y1="42" x2={xFor(0)} y2="66" stroke="#FFFFFF" strokeWidth="2" />
              <text x={xFor(0)} y="82" textAnchor="middle" fill="#B8C5E0" fontSize="11" fontFamily="JetBrains Mono, monospace">0</text>
              {/* Python anchor q*b */}
              <circle cx={xFor(pyQ * b)} cy="54" r="6" fill="#22B14C" />
              <text x={xFor(pyQ * b)} y="26" textAnchor="middle" fill="#4ADE80" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                Py:{pyQ * b}
              </text>
              {/* C++ anchor cppQ*b */}
              {cppQ !== pyQ && (
                <>
                  <circle cx={xFor(cppQ * b)} cy="54" r="6" fill="#FFC20E" />
                  <text x={xFor(cppQ * b)} y="94" textAnchor="middle" fill="#FFD452" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                    C++:{cppQ * b}
                  </text>
                </>
              )}
              {/* Actual a */}
              <circle cx={xFor(a)} cy="54" r="5" fill="#E21D2D" stroke="#FFFFFF" strokeWidth="1.5" />
            </svg>
            <div className="grid grid-cols-2 gap-2 font-code text-[11px] tabular-nums">
              <div className="rounded border border-[#22B14C]/40 bg-[#22B14C]/10 px-2.5 py-1.5 text-[#4ADE80]">
                Python：{a} // {b} = {pyQ}，{a} % {b} = {pyR}
              </div>
              <div className="rounded border border-[#FFC20E]/40 bg-[#FFC20E]/10 px-2.5 py-1.5 text-[#FFD452]">
                C++：{a} / {b} = {cppQ}，{a} % {b} = {cppR}
              </div>
            </div>
          </div>

          <PrimmTraceControls
            frames={frames}
            step={safeStep}
            playing={playing}
            onChangeStep={(n) => {
              setPlaying(false);
              setStep(n);
            }}
            onTogglePlay={() => {
              if (safeStep >= maxStep) {
                setStep(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            onReset={() => {
              setPlaying(false);
              setStep(0);
            }}
          />
        </div>
      </div>
    </div>
  );
}

const M1_PARSONS: PrimmParsonsSpec = {
  title: "組裝 P004 邏輯運算子核心判斷",
  prompt: "輸入 a、b、result，把所有符合結果的運算子印出來（沒半個符合才印 IMPOSSIBLE）。",
  blocks: [
    { id: "p_xor", python: 'if (ba ^ bb) == target: print("XOR"); hit = True', cpp: 'if ((ba ^ bb) == target) { cout << "XOR\\n"; hit = true; }', indent: 0 },
    { id: "p_elif", python: 'elif (ba | bb) == target: print("OR"); hit = True', cpp: 'else if ((ba | bb) == target) { cout << "OR\\n"; hit = true; }', indent: 0, isDistractor: true },
    { id: "p_init", python: "ba, bb = bool(a), bool(b); hit = False", cpp: "bool ba = (a != 0), bb = (b != 0), hit = false;", indent: 0 },
    { id: "p_imp", python: 'if not hit: print("IMPOSSIBLE")', cpp: 'if (!hit) cout << "IMPOSSIBLE\\n";', indent: 0 },
    { id: "p_and", python: 'if (ba & bb) == target: print("AND"); hit = True', cpp: 'if ((ba & bb) == target) { cout << "AND\\n"; hit = true; }', indent: 0 },
    { id: "p_or", python: 'if (ba | bb) == target: print("OR"); hit = True', cpp: 'if ((ba | bb) == target) { cout << "OR\\n"; hit = true; }', indent: 0 },
  ],
  evaluate(ids) {
    const cases: Array<{ label: string; a: number; b: number; t: number; exp: string }> = [
      { label: "測資 1（全符合）", a: 0, b: 0, t: 0, exp: "AND OR XOR" },
      { label: "測資 2（雙符合）", a: 1, b: 1, t: 1, exp: "AND OR" },
      { label: "測資 3（非 0 轉 True）", a: 3, b: 0, t: 1, exp: "OR XOR" },
      { label: "測資 4（無解）", a: 0, b: 0, t: 1, exp: "IMPOSSIBLE" },
    ];
    const results = cases.map((c) => {
      let ba = false;
      let bb = false;
      let hit = false;
      const out: string[] = [];
      let prevIfMatched = false;
      for (const id of ids) {
        if (id === "p_init") {
          ba = c.a !== 0;
          bb = c.b !== 0;
          hit = false;
          prevIfMatched = false;
        } else if (id === "p_and") {
          const ok = (Number(ba) & Number(bb)) === c.t;
          if (ok) { out.push("AND"); hit = true; }
          prevIfMatched = ok;
        } else if (id === "p_or") {
          const ok = (Number(ba) | Number(bb)) === c.t;
          if (ok) { out.push("OR"); hit = true; }
          prevIfMatched = ok;
        } else if (id === "p_elif") {
          if (!prevIfMatched && (Number(ba) | Number(bb)) === c.t) {
            out.push("OR");
            hit = true;
            prevIfMatched = true;
          }
        } else if (id === "p_xor") {
          const ok = (Number(ba) ^ Number(bb)) === c.t;
          if (ok) { out.push("XOR"); hit = true; }
          prevIfMatched = ok;
        } else if (id === "p_imp") {
          if (!hit) out.push("IMPOSSIBLE");
          prevIfMatched = false;
        }
      }
      const actual = out.join(" ") || "(空輸出)";
      return {
        label: c.label,
        input: `${c.a} ${c.b} ${c.t}`,
        expected: c.exp,
        actual,
        passed: actual === c.exp,
      };
    });
    const allPassed = results.every((r) => r.passed);
    let hint = "";
    if (allPassed) {
      hint = "三個運算子各自獨立用 if 檢查，最後沒半個命中才印 IMPOSSIBLE，完全正確！";
    } else if (ids.includes("p_elif")) {
      hint = "你放進了 elif 的陷阱積木！只要前面 AND 成立，OR 就會被跳過，改用獨立的 if。";
    } else if (ids[0] !== "p_init") {
      hint = "必須先把 ba, bb, hit 初始化放在最前面，後面的判斷才有東西比。";
    } else if (ids[ids.length - 1] !== "p_imp") {
      hint = "IMPOSSIBLE 要等 AND / OR / XOR 全都檢查完才判斷。";
    } else {
      hint = "檢查一下輸出順序要固定為 AND → OR → XOR，最後才是 IMPOSSIBLE。";
    }
    return { allPassed, results, hint };
  },
};

/* =====================================================================
 * MODULE 2 — if / elif Masking & Boundary Equality
 * ===================================================================== */

function Module2RunSandbox({ lang }: { lang: PrimmLang }) {
  const [score, setScore] = useState(75);
  const [wrongOrder, setWrongOrder] = useState(true);
  const [strictGt, setStrictGt] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const trueGrade = (s: number) => (s >= 80 ? "A" : s >= 70 ? "C" : s >= 60 ? "D" : "F");
  const evalCode = (s: number) => {
    const cmp = (v: number, t: number) => (strictGt ? v > t : v >= t);
    if (wrongOrder) {
      if (cmp(s, 80)) return { g: "A", hitLine: 2 };
      if (cmp(s, 60)) return { g: "D", hitLine: 4 };
      if (cmp(s, 70)) return { g: "C", hitLine: 6 };
      return { g: "F", hitLine: 8 };
    }
    if (cmp(s, 80)) return { g: "A", hitLine: 2 };
    if (cmp(s, 70)) return { g: "C", hitLine: 4 };
    if (cmp(s, 60)) return { g: "D", hitLine: 6 };
    return { g: "F", hitLine: 8 };
  };

  const op = strictGt ? ">" : ">=";
  const wrongScores = useMemo(() => {
    const bad: number[] = [];
    for (let s = 0; s <= 100; s += 1) {
      if (evalCode(s).g !== trueGrade(s)) bad.push(s);
    }
    return bad;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrongOrder, strictGt]);

  const pythonLines = wrongOrder
    ? [
        `s = ${score}`,
        `if s ${op} 80:`,
        '    g = "A"',
        `elif s ${op} 60:`,
        '    g = "D"',
        `elif s ${op} 70:`,
        '    g = "C"',
        "else:",
        '    g = "F"',
      ]
    : [
        `s = ${score}`,
        `if s ${op} 80:`,
        '    g = "A"',
        `elif s ${op} 70:`,
        '    g = "C"',
        `elif s ${op} 60:`,
        '    g = "D"',
        "else:",
        '    g = "F"',
      ];
  const cppLines = wrongOrder
    ? [
        `int s = ${score};`,
        `if (s ${op} 80) {`,
        '    g = "A";',
        `} else if (s ${op} 60) {`,
        '    g = "D";',
        `} else if (s ${op} 70) {`,
        '    g = "C";',
        "} else {",
        '    g = "F"; }',
      ]
    : [
        `int s = ${score};`,
        `if (s ${op} 80) {`,
        '    g = "A";',
        `} else if (s ${op} 70) {`,
        '    g = "C";',
        `} else if (s ${op} 60) {`,
        '    g = "D";',
        "} else {",
        '    g = "F"; }',
      ];

  const frames = useMemo<PrimmTraceFrame[]>(() => {
    const cmp = (v: number, t: number) => (strictGt ? v > t : v >= t);
    const checks = wrongOrder
      ? [
          { line: 2, thresh: 80, g: "A" },
          { line: 4, thresh: 60, g: "D" },
          { line: 6, thresh: 70, g: "C" },
        ]
      : [
          { line: 2, thresh: 80, g: "A" },
          { line: 4, thresh: 70, g: "C" },
          { line: 6, thresh: 60, g: "D" },
        ];
    const list: PrimmTraceFrame[] = [
      {
        linePython: 1,
        lineCpp: 1,
        vars: { s: score },
        changed: ["s"],
        annotation: `s = ${score}`,
        note: `把分數 s = ${score} 丟進判斷門（正確等第應該是 ${trueGrade(score)}）。`,
      },
    ];
    for (const c of checks) {
      const ok = cmp(score, c.thresh);
      list.push({
        linePython: c.line,
        lineCpp: c.line,
        vars: { s: score },
        annotation: ok ? `${score} ${op} ${c.thresh} True ✓` : `${score} ${op} ${c.thresh} False ✗`,
        tone: ok ? (c.g === trueGrade(score) ? "ok" : "bad") : "neutral",
        note: ok
          ? c.g === trueGrade(score)
            ? `命中 s ${op} ${c.thresh}，進入並回傳正確等第 ${c.g}。`
            : `命中 s ${op} ${c.thresh}！直接被攔截成 ${c.g}，底下的門永遠走不到（應為 ${trueGrade(score)}）！`
          : `s ${op} ${c.thresh} 不成立，繼續往下看。`,
      });
      if (ok) {
        list.push({
          linePython: c.line + 1,
          lineCpp: c.line + 1,
          vars: { s: score, g: c.g },
          changed: ["g"],
          annotation: `g = "${c.g}"`,
          tone: c.g === trueGrade(score) ? "ok" : "bad",
          output: c.g,
          note:
            c.g === trueGrade(score)
              ? `輸出 ${c.g}，與標準答案一致。`
              : `錯誤輸出 ${c.g}（正確應為 ${trueGrade(score)}）！`,
        });
        return list;
      }
    }
    const fOk = trueGrade(score) === "F";
    list.push({
      linePython: 9,
      lineCpp: 9,
      vars: { s: score, g: "F" },
      changed: ["g"],
      annotation: 'g = "F"',
      tone: fOk ? "ok" : "bad",
      output: "F",
      note: fOk
        ? "全部條件都不符合，落入 else 輸出 F（正確）。"
        : `錯誤落入 else 輸出 F！因為 ${score} 卡在 > 邊界沒加等號（正確應為 ${trueGrade(score)}）。`,
    });
    return list;
  }, [score, wrongOrder, strictGt, op]);

  const maxStep = frames.length - 1;
  const safeStep = Math.min(step, maxStep);
  useAutoPlay(playing, safeStep, maxStep, setStep, setPlaying);
  const cur = frames[safeStep];

  return (
    <div className="space-y-4 min-w-0">
      <div className="rail-well p-3 flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 font-code text-white">
          <span className="text-[#7E91B8]">分數 s=</span>
          <input
            type="range"
            min={0}
            max={100}
            value={score}
            onChange={(e) => {
              setScore(Number(e.target.value));
              setPlaying(false);
              setStep(0);
            }}
            className="w-28 sm:w-36 accent-[#14B8C4]"
          />
          <span className="w-7 font-bold tabular-nums">{score}</span>
        </label>

        <button
          type="button"
          onClick={() => {
            setWrongOrder((w) => !w);
            setPlaying(false);
            setStep(0);
          }}
          className={`rounded border px-2.5 py-1 font-code text-[11px] font-bold ${
            wrongOrder
              ? "border-[#E21D2D]/60 bg-[#E21D2D]/18 text-[#FF7A85]"
              : "border-[#22B14C]/60 bg-[#22B14C]/18 text-[#4ADE80]"
          }`}
        >
          {wrongOrder ? "✕ 順序寫錯：80 → 60 → 70" : "✓ 正確順序：80 → 70 → 60"}
        </button>

        <button
          type="button"
          onClick={() => {
            setStrictGt((g) => !g);
            setPlaying(false);
            setStep(0);
          }}
          className={`rounded border px-2.5 py-1 font-code text-[11px] font-bold ${
            strictGt
              ? "border-[#FFC20E]/60 bg-[#FFC20E]/18 text-[#FFD452]"
              : "border-[#14B8C4]/50 bg-[#14B8C4]/15 text-[#5EEAD4]"
          }`}
        >
          {strictGt ? "邊界漏等號：>" : "標準邊界：>="}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
        <PrimmCodePane
          title="grade_branches"
          lang={lang}
          lines={lang === "python" ? pythonLines : cppLines}
          activeLine={lang === "python" ? cur.linePython : cur.lineCpp}
          annotations={
            cur.annotation
              ? {
                  [lang === "python" ? cur.linePython : cur.lineCpp]: {
                    text: cur.annotation,
                    tone: cur.tone,
                  },
                }
              : undefined
          }
        />

        <div className="space-y-3 min-w-0">
          {/* Live 0..100 error coverage strip */}
          <div className="rail-well p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">0–100 整數實測掃描</span>
              <span
                className={`font-code font-bold tabular-nums ${
                  wrongScores.length > 0 ? "text-[#FF7A85]" : "text-[#4ADE80]"
                }`}
              >
                答錯 {wrongScores.length} / 101 個整數
              </span>
            </div>
            <div className="flex h-7 w-full overflow-hidden rounded border border-white/15" aria-label="0到100分答對與答錯分布條">
              {Array.from({ length: 101 }, (_, i) => {
                const wrong = evalCode(i).g !== trueGrade(i);
                const isCur = i === score;
                return (
                  <button
                    key={i}
                    type="button"
                    title={`${i} 分：${evalCode(i).g}（正解 ${trueGrade(i)}）`}
                    onClick={() => {
                      setScore(i);
                      setPlaying(false);
                      setStep(1);
                    }}
                    className={`flex-1 h-full transition-colors ${
                      isCur
                        ? "bg-white"
                        : wrong
                          ? "bg-[#E21D2D]/85 hover:bg-[#E21D2D]"
                          : "bg-[#22B14C]/45 hover:bg-[#22B14C]/70"
                    }`}
                  />
                );
              })}
            </div>
            <div className="relative h-4 font-code text-[10px] text-[#7E91B8] tabular-nums">
              {[0, 60, 70, 80, 100].map((v) => (
                <span
                  key={v}
                  className="absolute top-0"
                  style={{
                    left: `${v}%`,
                    transform:
                      v === 0 ? "none" : v === 100 ? "translateX(-100%)" : "translateX(-50%)",
                  }}
                >
                  {v}
                </span>
              ))}
            </div>
            {wrongScores.length > 0 && (
              <p className="font-code text-[11px] text-[#FF7A85] break-all">
                出錯分數：{wrongScores.slice(0, 12).join(", ")}
                {wrongScores.length > 12 ? "…" : ""}
              </p>
            )}
          </div>

          <PrimmTraceControls
            frames={frames}
            step={safeStep}
            playing={playing}
            onChangeStep={(n) => {
              setPlaying(false);
              setStep(n);
            }}
            onTogglePlay={() => {
              if (safeStep >= maxStep) {
                setStep(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            onReset={() => {
              setPlaying(false);
              setStep(0);
            }}
          />
        </div>
      </div>
    </div>
  );
}

const M2_PARSONS: PrimmParsonsSpec = {
  title: "組裝 P002 三角形辨別（已排序 a ≤ b ≤ c）",
  prompt: "給三個排好序的邊長 a ≤ b ≤ c，先判斷能否圍成三角形，再分鈍角／直角／銳角。",
  blocks: [
    { id: "t_right", python: 'elif a*a + b*b == c*c: return "Right"', cpp: 'else if (a*a + b*b == c*c) return "Right";', indent: 0 },
    { id: "t_no_bad", python: 'if a + b < c: return "No"', cpp: 'if (a + b < c) return "No";', indent: 0, isDistractor: true },
    { id: "t_acute", python: 'else: return "Acute"', cpp: 'else return "Acute";', indent: 0 },
    { id: "t_obtuse", python: 'elif a*a + b*b < c*c: return "Obtuse"', cpp: 'else if (a*a + b*b < c*c) return "Obtuse";', indent: 0 },
    { id: "t_no_ok", python: 'if a + b <= c: return "No"', cpp: 'if (a + b <= c) return "No";', indent: 0 },
  ],
  evaluate(ids) {
    const cases = [
      { label: "測資 1（直角）", s: [3, 4, 5], exp: "Right" },
      { label: "測資 2（退化共線）", s: [1, 2, 3], exp: "No" },
      { label: "測資 3（不合法大鈍角假象）", s: [1, 2, 5], exp: "No" },
      { label: "測資 4（銳角）", s: [5, 6, 7], exp: "Acute" },
    ];
    const results = cases.map((c) => {
      const [a, b, d] = c.s;
      let actual = "(未命中)";
      for (const id of ids) {
        if (id === "t_no_ok" && a + b <= d) { actual = "No"; break; }
        if (id === "t_no_bad" && a + b < d) { actual = "No"; break; }
        if (id === "t_obtuse" && a * a + b * b < d * d) { actual = "Obtuse"; break; }
        if (id === "t_right" && a * a + b * b === d * d) { actual = "Right"; break; }
        if (id === "t_acute") { actual = "Acute"; break; }
      }
      return {
        label: c.label,
        input: c.s.join(" "),
        expected: c.exp,
        actual,
        passed: actual === c.exp,
      };
    });
    const allPassed = results.every((r) => r.passed);
    let hint = "";
    if (allPassed) {
      hint = "先用 a + b <= c 擋掉退化與不合法三角形，後面才分 Obtuse / Right / Acute，漂亮！";
    } else if (ids.includes("t_no_bad")) {
      hint = "你選到漏了等號的 a + b < c！遇到 (1, 2, 3) 兩短邊相加等於長邊，根本圍不成三角形。";
    } else if (ids.indexOf("t_no_ok") > 0) {
      hint = "一定要先把 if a + b <= c: return \"No\" 放在最前面，不然 (1, 2, 5) 會被誤判成 Obtuse。";
    } else {
      hint = "else: return \"Acute\" 要放最後一行，前面先判斷 Obtuse 與 Right。";
    }
    return { allPassed, results, hint };
  },
};

/* =====================================================================
 * MODULE 3 — if/if vs if/elif & Counterexample Design
 * ===================================================================== */

const M3_PRESETS = [
  { label: "遞增 [80, 90, 100]", csv: "80, 90, 100" },
  { label: "遞減 [100, 90, 80]", csv: "100, 90, 80" },
  { label: "先升後降 [80, 100, 70]", csv: "80, 100, 70" },
  { label: "單一元素 [60]", csv: "60" },
];

function Module3RunSandbox({ lang }: { lang: PrimmLang }) {
  const [csv, setCsv] = useState("80, 90, 100");
  const [useBugElif, setUseBugElif] = useState(true);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const nums = useMemo(() => {
    const parsed = csv
      .split(/[\s,]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= 0 && n <= 100)
      .slice(0, 8);
    return parsed.length > 0 ? parsed : [80, 90, 100];
  }, [csv]);

  const trueMax = Math.max(...nums);
  const trueMin = Math.min(...nums);

  const pythonLines = [
    `arr = [${nums.join(", ")}]`,
    "M, N = -1, 101",
    "for x in arr:",
    "    if x > M: M = x",
    useBugElif ? "    elif x < N: N = x" : "    if x < N: N = x",
    "print(M, N)",
  ];
  const cppLines = [
    `int arr[] = {${nums.join(", ")}};`,
    "int M = -1, N = 101;",
    `for (int i = 0; i < ${nums.length}; i++) {`,
    "    if (arr[i] > M) M = arr[i];",
    useBugElif ? "    else if (arr[i] < N) N = arr[i];" : "    if (arr[i] < N) N = arr[i];",
    '} cout << M << " " << N;',
  ];

  const { frames, traceRows, finalM, finalN } = useMemo(() => {
    let M = -1;
    let N = 101;
    const f: PrimmTraceFrame[] = [
      {
        linePython: 2,
        lineCpp: 2,
        vars: { M, N },
        changed: ["M", "N"],
        annotation: "初始化極值",
        note: "先設 M = -1（比所有分數小）、N = 101（比所有分數大）。",
      },
    ];
    const rows: Array<{ idx: number; x: number; m: number; n: number; verdict: string; skipped: boolean }> = [];
    nums.forEach((x, idx) => {
      const mHit = x > M;
      if (mHit) M = x;
      f.push({
        linePython: 4,
        lineCpp: 4,
        vars: { i: idx, x, M, N },
        changed: mHit ? ["i", "x", "M"] : ["i", "x"],
        annotation: mHit ? `${x} > oldM ✓` : `${x} ≤ M`,
        tone: mHit ? "ok" : "neutral",
        note: mHit ? `讀到 x = ${x}，更新最大值 M = ${M}。` : `讀到 x = ${x}，沒有大於 M（維持 ${M}）。`,
      });
      if (useBugElif && mHit) {
        f.push({
          linePython: 5,
          lineCpp: 5,
          vars: { i: idx, x, M, N },
          annotation: "elif 被跳過！",
          tone: "bad",
          note: `因為上面的 if 成立了，elif 直接被跳過，N 沒機會檢查 x = ${x}！`,
        });
        rows.push({ idx, x, m: M, n: N, verdict: "M 更新，N 跳過", skipped: true });
      } else {
        const nHit = x < N;
        if (nHit) N = x;
        f.push({
          linePython: 5,
          lineCpp: 5,
          vars: { i: idx, x, M, N },
          changed: nHit ? ["N"] : [],
          annotation: nHit ? `${x} < oldN ✓` : `${x} ≥ N`,
          tone: nHit ? "ok" : "neutral",
          note: nHit ? `檢查最小值：x = ${x} 更小，更新 N = ${N}。` : `檢查最小值：x = ${x} 沒更小，N 維持 ${N}。`,
        });
        rows.push({
          idx,
          x,
          m: M,
          n: N,
          verdict: `${mHit ? "M↑" : "M-"} ${nHit ? "N↓" : "N-"}`,
          skipped: false,
        });
      }
    });
    const ok = M === trueMax && N === trueMin;
    f.push({
      linePython: 6,
      lineCpp: 6,
      vars: { M, N },
      annotation: ok ? "結果正確 ✓" : `N 錯了（應為 ${trueMin}）`,
      tone: ok ? "ok" : "bad",
      output: `${M} ${N}`,
      note: ok
        ? `輸出 ${M} ${N}，與真正最大最小值一致。`
        : `錯誤！輸出 ${M} ${N}，但真正的最小值是 ${trueMin}。這組序列就是有效反例！`,
    });
    return { frames: f, traceRows: rows, finalM: M, finalN: N };
  }, [nums, useBugElif, trueMax, trueMin]);

  const maxStep = frames.length - 1;
  const safeStep = Math.min(step, maxStep);
  useAutoPlay(playing, safeStep, maxStep, setStep, setPlaying);
  const cur = frames[safeStep];
  const passed = finalM === trueMax && finalN === trueMin;

  return (
    <div className="space-y-4 min-w-0">
      <div className="rail-well p-3 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {M3_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setCsv(p.csv);
                setPlaying(false);
                setStep(0);
              }}
              className={`rounded border px-2.5 py-1 font-code font-bold ${
                csv.trim() === p.csv
                  ? "border-[#14B8C4] bg-[#14B8C4]/20 text-white"
                  : "border-white/20 text-[#B8C5E0] hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setUseBugElif((b) => !b);
              setPlaying(false);
              setStep(0);
            }}
            className={`rounded border px-2.5 py-1 font-code font-bold ${
              useBugElif
                ? "border-[#E21D2D]/60 bg-[#E21D2D]/18 text-[#FF7A85]"
                : "border-[#22B14C]/60 bg-[#22B14C]/18 text-[#4ADE80]"
            }`}
          >
            {useBugElif ? "✕ 錯誤寫法：elif" : "✓ 正確寫法：獨立 if"}
          </button>
        </div>
        <label className="flex flex-wrap items-center gap-2 font-code text-white">
          <span className="text-[#7E91B8]">現場自訂序列（0–100，逗號分隔）：</span>
          <input
            type="text"
            value={csv}
            onChange={(e) => {
              setCsv(e.target.value);
              setPlaying(false);
              setStep(0);
            }}
            className="rail-input px-2.5 py-1 text-xs w-56"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
        <PrimmCodePane
          title="max_min_trace"
          lang={lang}
          lines={lang === "python" ? pythonLines : cppLines}
          activeLine={lang === "python" ? cur.linePython : cur.lineCpp}
          annotations={
            cur.annotation
              ? {
                  [lang === "python" ? cur.linePython : cur.lineCpp]: {
                    text: cur.annotation,
                    tone: cur.tone,
                  },
                }
              : undefined
          }
        />

        <div className="space-y-3 min-w-0">
          {/* Trace Table */}
          <div className="rail-well overflow-x-auto">
            <div className="flex items-center justify-between gap-2 border-b border-white/15 px-3 py-2 text-xs">
              <span className="font-bold text-white">執行追蹤表</span>
              <span className={`font-code font-bold ${passed ? "text-[#4ADE80]" : "text-[#FF7A85]"}`}>
                {passed ? `PASS (${finalM}, ${finalN})` : `FAIL：得到 (${finalM}, ${finalN})，正解 (${trueMax}, ${trueMin})`}
              </span>
            </div>
            <table className="w-full text-left font-code text-[11px] tabular-nums">
              <thead className="border-b border-white/10 text-[#7E91B8]">
                <tr>
                  <th className="px-2.5 py-1.5">i</th>
                  <th className="px-2.5 py-1.5">x</th>
                  <th className="px-2.5 py-1.5">M</th>
                  <th className="px-2.5 py-1.5">N</th>
                  <th className="px-2.5 py-1.5">動作</th>
                </tr>
              </thead>
              <tbody>
                {traceRows.map((row) => (
                  <tr
                    key={row.idx}
                    className={`border-b border-white/5 ${
                      row.skipped ? "bg-[#E21D2D]/12 text-[#FF7A85]" : "text-white"
                    }`}
                  >
                    <td className="px-2.5 py-1.5 text-[#7E91B8]">{row.idx}</td>
                    <td className="px-2.5 py-1.5 font-bold">{row.x}</td>
                    <td className="px-2.5 py-1.5">{row.m}</td>
                    <td className="px-2.5 py-1.5 font-bold">{row.n}</td>
                    <td className="px-2.5 py-1.5">{row.verdict}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PrimmTraceControls
            frames={frames}
            step={safeStep}
            playing={playing}
            onChangeStep={(n) => {
              setPlaying(false);
              setStep(n);
            }}
            onTogglePlay={() => {
              if (safeStep >= maxStep) {
                setStep(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            onReset={() => {
              setPlaying(false);
              setStep(0);
            }}
          />
        </div>
      </div>
    </div>
  );
}

const M3_PARSONS: PrimmParsonsSpec = {
  title: "組裝安全的最大／最小值追蹤器",
  prompt: "略過負數無效資料，把其餘分數正確更新 M（最大值）與 N（最小值）。",
  blocks: [
    { id: "mm_skip", python: "if x < 0: continue", cpp: "if (x < 0) continue;", indent: 1 },
    { id: "mm_init", python: "M, N = -1, 101", cpp: "int M = -1, N = 101;", indent: 0 },
    { id: "mm_elif", python: "elif x < N: N = x", cpp: "else if (x < N) N = x;", indent: 1, isDistractor: true },
    { id: "mm_max", python: "if x > M: M = x", cpp: "if (x > M) M = x;", indent: 1 },
    { id: "mm_min", python: "if x < N: N = x", cpp: "if (x < N) N = x;", indent: 1 },
    { id: "mm_loop", python: "for x in scores:", cpp: "for (int x : scores) {", indent: 0 },
  ],
  evaluate(ids) {
    const cases = [
      { label: "測資 1（遞增）", arr: [80, 90, 100], exp: "100 80" },
      { label: "測資 2（遞減）", arr: [100, 90, 80], exp: "100 80" },
      { label: "測資 3（單一元素）", arr: [50], exp: "50 50" },
      { label: "測資 4（含負數無效值）", arr: [-5, 60, 70], exp: "70 60" },
    ];
    const results = cases.map((c) => {
      let M = -1;
      let N = 101;
      const loopIdx = ids.indexOf("mm_loop");
      const initIdx = ids.indexOf("mm_init");
      if (initIdx === -1 || loopIdx === -1 || initIdx > loopIdx) {
        return {
          label: c.label,
          input: JSON.stringify(c.arr),
          expected: c.exp,
          actual: "初始化或迴圈順序錯",
          passed: false,
        };
      }
      const body = ids.slice(loopIdx + 1);
      for (const x of c.arr) {
        let skipped = false;
        let maxMatched = false;
        for (const id of body) {
          if (id === "mm_skip" && x < 0) { skipped = true; break; }
          if (id === "mm_max") {
            maxMatched = x > M;
            if (maxMatched) M = x;
          }
          if (id === "mm_min" && x < N) N = x;
          if (id === "mm_elif" && !maxMatched && x < N) N = x;
        }
        if (skipped) continue;
      }
      const actual = `${M} ${N}`;
      return {
        label: c.label,
        input: JSON.stringify(c.arr),
        expected: c.exp,
        actual,
        passed: actual === c.exp,
      };
    });
    const allPassed = results.every((r) => r.passed);
    let hint = "";
    if (allPassed) {
      hint = "先濾掉負數，再用兩個獨立 if 同時更新 M 和 N，遞增與單一元素全都會過！";
    } else if (ids.includes("mm_elif")) {
      hint = "你放進了 elif 陷阱塊！遇到 [80, 90, 100] 或 [50]，N 會卡死在 101，要改用獨立的 if。";
    } else if (ids.indexOf("mm_skip") > ids.indexOf("mm_min") || ids.indexOf("mm_skip") > ids.indexOf("mm_max")) {
      hint = "過濾負數的 if x < 0: continue 必須放在更新 M 與 N 之前。";
    } else {
      hint = "順序應為：初始化 → for 迴圈 → 略過負數 → if 更新 M → if 更新 N。";
    }
    return { allPassed, results, hint };
  },
};

/* =====================================================================
 * MODULE 4 — Loop Postconditions & Unreachable Dead Code
 * ===================================================================== */

function Module4RunSandbox({ lang }: { lang: PrimmLang }) {
  const [startA, setStartA] = useState(2);
  const [stepVal, setStepVal] = useState<5 | 3>(5);
  const [threshold, setThreshold] = useState<11 | 13>(11);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const pythonLines = [
    `a = ${startA}`,
    "while a < 10:",
    `    a += ${stepVal}`,
    "if a < 12:",
    "    a += 2",
    `if a < ${threshold}:`,
    '    print("HIT")',
  ];
  const cppLines = [
    `int a = ${startA};`,
    "while (a < 10) {",
    `    a += ${stepVal};`,
    "}",
    "if (a < 12) a += 2;",
    `if (a < ${threshold})`,
    '    cout << "HIT";',
  ];

  const { frames, afterWhile, finalA, hit } = useMemo(() => {
    let a = startA;
    const f: PrimmTraceFrame[] = [
      {
        linePython: 1,
        lineCpp: 1,
        vars: { a },
        changed: ["a"],
        annotation: `起點 a = ${a}`,
        note: `從 a = ${a} 出發，我們看看能不能走到第 7 行。`,
      },
    ];
    let guard = 0;
    while (a < 10 && guard < 16) {
      f.push({
        linePython: 2,
        lineCpp: 2,
        vars: { a },
        annotation: `${a} < 10 True`,
        note: `符合 a < 10，進迴圈。`,
      });
      a += stepVal;
      guard += 1;
      f.push({
        linePython: 3,
        lineCpp: 3,
        vars: { a },
        changed: ["a"],
        annotation: `a → ${a}`,
        note: `加上 ${stepVal} 後，a 變成 ${a}。`,
      });
    }
    const aw = a;
    f.push({
      linePython: 2,
      lineCpp: 2,
      vars: { a: aw },
      annotation: `${aw} < 10 False（出口 ≥ 10）`,
      tone: "ok",
      note: `離開 while 迴圈！不管起點多少，這裡保證 a ≥ 10（現在是 ${aw}）。`,
    });
    const bumped = a < 12;
    if (bumped) a += 2;
    f.push({
      linePython: bumped ? 5 : 4,
      lineCpp: 5,
      vars: { a },
      changed: bumped ? ["a"] : [],
      annotation: bumped ? `${aw} < 12 → 推成 ${a}` : `${aw} ≥ 12 不變`,
      tone: "warn",
      note: bumped
        ? `原本的 ${aw} < 12，加上 2 被推到 ${a}（現在任何可能值都 ≥ 12）。`
        : `原本就 ≥ 12，維持 ${a}。`,
    });
    const isHit = a < threshold;
    f.push({
      linePython: 6,
      lineCpp: 6,
      vars: { a },
      annotation: isHit ? `${a} < ${threshold} True!` : `${a} < ${threshold} False`,
      tone: isHit ? "ok" : "bad",
      output: isHit ? "HIT" : undefined,
      note: isHit
        ? `命中！當 threshold = ${threshold} 時，a = ${a} 可以印出 HIT。`
        : `到不了！前面兩關已經把 a 鎖在 [12, +∞)，永遠進不去 a < ${threshold}。`,
    });
    return { frames: f, afterWhile: aw, finalA: a, hit: isHit };
  }, [startA, stepVal, threshold]);

  const maxStep = frames.length - 1;
  const safeStep = Math.min(step, maxStep);
  useAutoPlay(playing, safeStep, maxStep, setStep, setPlaying);
  const cur = frames[safeStep];

  const xFor = (v: number) => 30 + ((Math.max(-20, Math.min(25, v)) + 20) / 45) * 440;

  return (
    <div className="space-y-4 min-w-0">
      <div className="rail-well p-3 flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 font-code text-white">
          <span className="text-[#7E91B8]">起點 a=</span>
          <input
            type="range"
            min={-20}
            max={25}
            value={startA}
            onChange={(e) => {
              setStartA(Number(e.target.value));
              setPlaying(false);
              setStep(0);
            }}
            className="w-28 accent-[#14B8C4]"
          />
          <span className="w-7 font-bold tabular-nums">{startA}</span>
        </label>

        <button
          type="button"
          onClick={() => {
            setStepVal((v) => (v === 5 ? 3 : 5));
            setPlaying(false);
            setStep(0);
          }}
          className="rail-btn px-2.5 py-1 font-code text-[11px] font-bold"
        >
          迴圈步長：a += {stepVal}
        </button>

        <button
          type="button"
          onClick={() => {
            setThreshold((t) => (t === 11 ? 13 : 11));
            setPlaying(false);
            setStep(0);
          }}
          className={`rounded border px-2.5 py-1 font-code text-[11px] font-bold ${
            threshold === 11
              ? "border-[#E21D2D]/60 bg-[#E21D2D]/18 text-[#FF7A85]"
              : "border-[#22B14C]/60 bg-[#22B14C]/18 text-[#4ADE80]"
          }`}
        >
          {threshold === 11 ? "✕ 第 6 行：if a < 11（死碼）" : "✓ 第 6 行：if a < 13（可達）"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
        <PrimmCodePane
          title="postcondition_dead_code"
          lang={lang}
          lines={lang === "python" ? pythonLines : cppLines}
          activeLine={lang === "python" ? cur.linePython : cur.lineCpp}
          annotations={
            cur.annotation
              ? {
                  [lang === "python" ? cur.linePython : cur.lineCpp]: {
                    text: cur.annotation,
                    tone: cur.tone,
                  },
                }
              : undefined
          }
        />

        <div className="space-y-3 min-w-0">
          {/* Invariant Range Diagram */}
          <div className="rail-well p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">區間不變量推導</span>
              <span className={`font-code text-[11px] font-bold ${hit ? "text-[#4ADE80]" : "text-[#FF7A85]"}`}>
                {threshold === 11 ? "交集 = ∅（永遠不可達）" : "12 落入 [12, 13)（可達）"}
              </span>
            </div>
            <svg viewBox="0 0 500 110" className="w-full h-auto" role="img" aria-label="迴圈後置條件區間推導圖">
              {/* Target region < threshold */}
              <rect
                x={xFor(-20)}
                y="32"
                width={xFor(threshold) - xFor(-20)}
                height="26"
                fill="rgba(226,29,45,0.18)"
                stroke="#E21D2D"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x={xFor(-8)} y="24" textAnchor="middle" fill="#FF7A85" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                目標：a &lt; {threshold}
              </text>
              {/* Guaranteed after if1: >= 12 */}
              <rect
                x={xFor(12)}
                y="58"
                width={xFor(25) - xFor(12)}
                height="26"
                fill="rgba(34,177,76,0.22)"
                stroke="#22B14C"
                strokeWidth="1.5"
              />
              <text x={xFor(18.5)} y="99" textAnchor="middle" fill="#4ADE80" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                保證：a ≥ 12
              </text>
              <line x1="25" y1="58" x2="475" y2="58" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
              {/* Points */}
              <circle cx={xFor(startA)} cy="58" r="4.5" fill="#B8C5E0" />
              <circle cx={xFor(afterWhile)} cy="58" r="5" fill="#14B8C4" />
              <circle cx={xFor(finalA)} cy="58" r="6" fill={hit ? "#4ADE80" : "#FFC20E"} stroke="#0B1230" strokeWidth="1.5" />
            </svg>
            <div className="font-code text-[11px] text-[#B8C5E0] tabular-nums">
              起點 {startA} → while 後 {afterWhile} → 最終 {finalA}
            </div>
          </div>

          <PrimmTraceControls
            frames={frames}
            step={safeStep}
            playing={playing}
            onChangeStep={(n) => {
              setPlaying(false);
              setStep(n);
            }}
            onTogglePlay={() => {
              if (safeStep >= maxStep) {
                setStep(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            onReset={() => {
              setPlaying(false);
              setStep(0);
            }}
          />
        </div>
      </div>
    </div>
  );
}

const M4_PARSONS: PrimmParsonsSpec = {
  title: "組裝 SIM-30：n & (n - 1) 計算二進位 1 的個數",
  prompt: "每次消掉 n 最右邊的一個二進位 1，直到 n 變成 0，回傳執行次數 cnt。",
  blocks: [
    { id: "b_ret", python: "return cnt", cpp: "return cnt;", indent: 0 },
    { id: "b_bad", python: "n = n & (n + 1)", cpp: "n = n & (n + 1);", indent: 1, isDistractor: true },
    { id: "b_init", python: "cnt = 0", cpp: "int cnt = 0;", indent: 0 },
    { id: "b_ok", python: "n = n & (n - 1)", cpp: "n = n & (n - 1);", indent: 1 },
    { id: "b_inc", python: "cnt += 1", cpp: "cnt++;", indent: 1 },
    { id: "b_while", python: "while n > 0:", cpp: "while (n > 0) {", indent: 0 },
  ],
  evaluate(ids) {
    const cases = [
      { label: "測資 1（0）", n: 0, exp: "0" },
      { label: "測資 2（1）", n: 1, exp: "1" },
      { label: "測資 3（13 = 1101₂）", n: 13, exp: "3" },
      { label: "測資 4（1023 = 10 個 1）", n: 1023, exp: "10" },
    ];
    const results = cases.map((c) => {
      if (ids[0] !== "b_init" || ids[1] !== "b_while" || ids[ids.length - 1] !== "b_ret") {
        return {
          label: c.label,
          input: `n = ${c.n}`,
          expected: c.exp,
          actual: "結構順序錯",
          passed: false,
        };
      }
      const body = ids.slice(2, -1);
      if (body.length === 0) {
        return { label: c.label, input: `n = ${c.n}`, expected: c.exp, actual: "無窮迴圈", passed: false };
      }
      let n = c.n;
      let cnt = 0;
      let guard = 0;
      while (n > 0 && guard < 40) {
        for (const id of body) {
          if (id === "b_ok") n = n & (n - 1);
          if (id === "b_bad") n = n & (n + 1);
          if (id === "b_inc") cnt += 1;
        }
        guard += 1;
      }
      const actual = guard >= 40 ? "TLE / 無窮" : String(cnt);
      return {
        label: c.label,
        input: `n = ${c.n}`,
        expected: c.exp,
        actual,
        passed: actual === c.exp,
      };
    });
    const allPassed = results.every((r) => r.passed);
    let hint = "";
    if (allPassed) {
      hint = "n & (n - 1) 每次剛好拔掉最低位的 1，跑幾次就代表原本有幾個 1。";
    } else if (ids.includes("b_bad")) {
      hint = "你放到 n & (n + 1) 了！那是清掉末尾連續 1 的寫法，遇到 13 (1101₂) 會直接多消或算錯。";
    } else {
      hint = "順序應為：cnt = 0 → while n > 0: → n = n & (n - 1) 與 cnt += 1 → return cnt。";
    }
    return { allPassed, results, hint };
  },
};

/* =====================================================================
 * MAIN PILOT STUDIO
 * ===================================================================== */

interface ControlFlowPrimmStudioProps {
  questionCount: number;
  onOpenPractice: () => void;
  onJumpToRef: (officialRef: string) => void;
  nextTopicHref?: string | null;
  nextTopicTitle?: string | null;
}

export function ControlFlowPrimmStudio({
  questionCount,
  onOpenPractice,
  onJumpToRef,
  nextTopicHref = null,
  nextTopicTitle = null,
}: ControlFlowPrimmStudioProps) {
  const [moduleIdx, setModuleIdx] = useState(0);
  const [stepKey, setStepKey] = useState<PrimmStepKey>("predict");
  const [lang, setLang] = useState<PrimmLang>("python");
  const [completedModules, setCompletedModules] = useState<Set<string>>(() => new Set());

  const activeMeta = L1_MODULES[moduleIdx];

  function markModuleDone(id: string) {
    setCompletedModules((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  return (
    <PrimmShell
      topicCode="L1"
      topicTitle="條件判斷與控制流"
      topicAccent="#E21D2D"
      topicAccentText="#FFFFFF"
      modules={L1_MODULES}
      moduleIdx={moduleIdx}
      onSelectModule={(idx) => {
        setModuleIdx(idx);
        setStepKey("predict");
      }}
      stepKey={stepKey}
      onSelectStep={(next) => {
        setStepKey(next);
        if (next === "exam") markModuleDone(activeMeta.id);
      }}
      lang={lang}
      onChangeLang={setLang}
      questionCount={questionCount}
      completedModules={completedModules}
      onOpenPractice={onOpenPractice}
      nextTopicHref={nextTopicHref}
      nextTopicTitle={nextTopicTitle}
    >
      {/* MODULE 1 */}
      {moduleIdx === 0 && stepKey === "predict" && (
        <PrimmPredictView
          key={`${activeMeta.id}-predict`}
          title="這段程式在 Python 會印出什麼？"
          prompt="同時考兩個 APCS 高頻陷阱：負數整數除法與邏輯短路順序。"
          codeTitle="predict_m1"
          lang={lang}
          pythonLines={[
            "a, b, x = -7, 3, 0",
            "q = a // b",
            "r = a % b",
            "if x != 0 and 10 // x > 2:",
            '    print(q, r, "BIG")',
            "else:",
            '    print(q, r, "SKIP")',
          ]}
          cppLines={[
            "int a = -7, b = 3, x = 0;",
            "int q = a / b;",
            "int r = a % b;",
            "if (x != 0 && 10 / x > 2)",
            '    cout << q << " " << r << " BIG";',
            "else",
            '    cout << q << " " << r << " SKIP";',
          ]}
          highlightLinesPython={[2, 3, 4]}
          highlightLinesCpp={[2, 3, 4]}
          options={
            lang === "python"
              ? [
                  { id: "re", label: "ZeroDivisionError 當機", detail: "因為 10 // 0 不能算", isCorrect: false, feedback: "左邊 x != 0 已經是 False，Python 會短路停手，右邊 10 // x 根本不會跑。" },
                  { id: "-2-1", label: "-2 -1 SKIP", detail: "向零截斷的想法", isCorrect: false, feedback: "那是 C++ 的結果！Python 的 // 往數線左邊取整，-7 // 3 是 -3、餘數是 2。" },
                  { id: "-32", label: "-3 2 SKIP", detail: "往左取整 + 短路安全跳過", isCorrect: true, feedback: "完全正確！-7 // 3 = -3、-7 % 3 = 2，而且 x != 0 為 False 所以短路印 SKIP。" },
                  { id: "-3-1", label: "-3 -1 SKIP", isCorrect: false, feedback: "Python 餘數不會是負的（b > 0 時永遠在 0..b-1），(-3)*3 + 2 才等於 -7。" },
                ]
              : [
                  { id: "re", label: "SIGFPE 除以零錯誤", isCorrect: false, feedback: "C++ 的 && 一樣會短路，左邊 x != 0 為 false 時不會算 10 / x。" },
                  { id: "-2-1", label: "-2 -1 SKIP", detail: "向零截斷 + 短路安全跳過", isCorrect: true, feedback: "對！C++ 整數除法向 0 截斷，-7 / 3 = -2、-7 % 3 = -1，且 && 短路跳過除零。" },
                  { id: "-32", label: "-3 2 SKIP", isCorrect: false, feedback: "那是 Python 的結果；C++ 會向 0 截斷成 -2，餘數 -1。" },
                  { id: "-21", label: "-2 1 SKIP", isCorrect: false, feedback: "驗算看看：(-2)*3 + 1 = -5 ≠ -7；C++ 餘數跟著被除數正負號走。" },
                ]
          }
        />
      )}
      {moduleIdx === 0 && stepKey === "run" && <Module1RunSandbox lang={lang} />}
      {moduleIdx === 0 && stepKey === "bug" && (
        <PrimmSpotBugView
          key={`${activeMeta.id}-bug`}
          lang={lang}
          spec={{
            prompt: "這支程式想在 x > 0 且 10 除以 x 大於 2 時印 BIG，但丟入 x = 0 會當機。",
            counterexample: "x = 0",
            pythonLines: [
              "x = int(input())",
              "ans = 'SKIP'",
              "if 10 // x > 2 and x != 0:",
              "    ans = 'BIG'",
              "print(ans)",
            ],
            cppLines: [
              "int x; cin >> x;",
              'string ans = "SKIP";',
              "if (10 / x > 2 && x != 0) {",
              '    ans = "BIG";',
              "} cout << ans;",
            ],
            bugLinesPython: [3],
            bugLinesCpp: [3],
            bugReason: "第 3 行把 10 / x 放在 x != 0 左邊。程式由左往右執行，還沒確認 x 不是 0 就先拿 0 當除數，直接 RE。",
            fixNote: "把安全檢查移到左邊，靠短路擋掉 x = 0：",
            fixedSnippetPython: "if x != 0 and 10 // x > 2:\n    ans = 'BIG'",
            fixedSnippetCpp: 'if (x != 0 && 10 / x > 2) {\n    ans = "BIG";\n}',
          }}
        />
      )}
      {moduleIdx === 0 && stepKey === "parsons" && (
        <PrimmParsonsLab key={`${activeMeta.id}-parsons`} spec={M1_PARSONS} lang={lang} onPass={() => markModuleDone(activeMeta.id)} />
      )}
      {moduleIdx === 0 && stepKey === "exam" && (
        <PrimmExamBridgeView meta={activeMeta} onJumpToRef={onJumpToRef} />
      )}

      {/* MODULE 2 */}
      {moduleIdx === 1 && stepKey === "predict" && (
        <PrimmPredictView
          key={`${activeMeta.id}-predict`}
          title="0 到 100 的整數裡，這段程式會判錯幾個分數？"
          prompt="標準規則：≥80 為 A、≥70 為 C、≥60 為 D、其餘為 F。老師不小心把 60 寫在 70 前面了。"
          codeTitle="predict_m2_masking"
          lang={lang}
          pythonLines={[
            "if s >= 80:",
            '    g = "A"',
            "elif s >= 60:",
            '    g = "D"',
            "elif s >= 70:",
            '    g = "C"',
            "else:",
            '    g = "F"',
          ]}
          cppLines={[
            'if (s >= 80) g = "A";',
            'else if (s >= 60) g = "D";',
            'else if (s >= 70) g = "C";',
            'else g = "F";',
          ]}
          highlightLinesPython={[3, 4, 5, 6]}
          highlightLinesCpp={[2, 3]}
          options={[
            { id: "0", label: "0 個（一樣會對）", isCorrect: false, feedback: "elif 是由上往下找第一個 True，s = 75 會先撞進 s >= 60。" },
            { id: "10", label: "10 個（70～79 分）", isCorrect: true, feedback: "精準！70～79 這 10 個整數全被 >= 60 攔截成 D，第 5 行的 >= 70 永遠變死路。" },
            { id: "11", label: "11 個（70～80 分）", isCorrect: false, feedback: "80 分在最上面就命中 s >= 80 拿到 A 了，不會掉到 >= 60。" },
            { id: "20", label: "20 個（60～79 分）", isCorrect: false, feedback: "60～69 本來就該拿 D，真正錯的只有 70～79 這 10 個。" },
          ]}
        />
      )}
      {moduleIdx === 1 && stepKey === "run" && <Module2RunSandbox lang={lang} />}
      {moduleIdx === 1 && stepKey === "bug" && (
        <PrimmSpotBugView
          key={`${activeMeta.id}-bug`}
          lang={lang}
          spec={{
            prompt: "P002 三角形辨別（已知 a ≤ b ≤ c），但輸入 1 2 5 卻印出 Obtuse。",
            counterexample: "a = 1, b = 2, c = 5（應該印 No）",
            pythonLines: [
              "a, b, c = sorted(map(int, input().split()))",
              "if a*a + b*b < c*c:",
              '    print("Obtuse")',
              "elif a + b <= c:",
              '    print("No")',
              "elif a*a + b*b == c*c:",
              '    print("Right")',
              "else:",
              '    print("Acute")',
            ],
            cppLines: [
              "sort(s, s + 3); int a = s[0], b = s[1], c = s[2];",
              'if (a*a + b*b < c*c) cout << "Obtuse";',
              'else if (a + b <= c) cout << "No";',
              'else if (a*a + b*b == c*c) cout << "Right";',
              'else cout << "Acute";',
            ],
            bugLinesPython: [2],
            bugLinesCpp: [2],
            bugReason: "1² + 2² = 5 < 25 = 5² 成立，所以還沒檢查 a + b <= c 就提前印了 Obtuse。",
            fixNote: "先排除「圍不成三角形」的條件，再比平方和：",
            fixedSnippetPython: 'if a + b <= c:\n    print("No")\nelif a*a + b*b < c*c:\n    print("Obtuse")',
            fixedSnippetCpp: 'if (a + b <= c) cout << "No";\nelse if (a*a + b*b < c*c) cout << "Obtuse";',
          }}
        />
      )}
      {moduleIdx === 1 && stepKey === "parsons" && (
        <PrimmParsonsLab key={`${activeMeta.id}-parsons`} spec={M2_PARSONS} lang={lang} onPass={() => markModuleDone(activeMeta.id)} />
      )}
      {moduleIdx === 1 && stepKey === "exam" && (
        <PrimmExamBridgeView meta={activeMeta} onJumpToRef={onJumpToRef} />
      )}

      {/* MODULE 3 */}
      {moduleIdx === 2 && stepKey === "predict" && (
        <PrimmPredictView
          key={`${activeMeta.id}-predict`}
          title="哪一組輸入會讓最小值 N 卡死在 101？"
          prompt="這是官方 0915-Q29 原汁原味考法：用反例戳破誤用 elif 的最大最小值程式。"
          codeTitle="predict_m3_q29"
          lang={lang}
          pythonLines={[
            "M, N = -1, 101",
            "for x in arr:",
            "    if x > M:",
            "        M = x",
            "    elif x < N:",
            "        N = x",
            "print(M, N)",
          ]}
          cppLines={[
            "int M = -1, N = 101;",
            "for (int x : arr) {",
            "    if (x > M) M = x;",
            "    else if (x < N) N = x;",
            "}",
            'cout << M << " " << N;',
          ]}
          highlightLinesPython={[3, 5]}
          highlightLinesCpp={[3, 4]}
          options={[
            { id: "desc", label: "[100, 90, 80]", detail: "一路遞減", isCorrect: false, feedback: "100 更新 M，後面 90 與 80 都不大於 M，會掉進 elif 更新 N = 80（Bug 沒被抓到）。" },
            { id: "asc", label: "[80, 90, 100]", detail: "一路遞增", isCorrect: true, feedback: "命中反例！每一筆都大於當下的 M，elif 一次都沒走到，最後 N 還死在 101。" },
            { id: "dip", label: "[90, 80, 100]", detail: "先降後升", isCorrect: false, feedback: "80 比 90 小，會進到 elif 更新 N = 80，看不出這個 Bug。" },
          ]}
        />
      )}
      {moduleIdx === 2 && stepKey === "run" && <Module3RunSandbox lang={lang} />}
      {moduleIdx === 2 && stepKey === "bug" && (
        <PrimmSpotBugView
          key={`${activeMeta.id}-bug`}
          lang={lang}
          spec={{
            prompt: "真實課堂除錯（P064 運動積分）：第 2 行讀進最低分扣分 b，但最後扣的分數完全不對。",
            counterexample: "扣分 b = 2，但某選手當天騎自行車 19 分鐘",
            pythonLines: [
              "n, k = map(int, input().split())",
              "x, y, z, a, b, s = map(int, input().split())",
              "for i in range(n):",
              "    c = list(map(int, input().split()))",
              "    for d in range(k):",
              "        w, r, b = c[3*d], c[3*d+1], c[3*d+2]",
              "        day_score = w//10*x + r//10*y + b//10*z",
              "total[worst_i] -= b",
            ],
            cppLines: [
              "int n, k; cin >> n >> k;",
              "int x, y, z, a, b, s; cin >> x >> y >> z >> a >> b >> s;",
              "for (int i = 0; i < n; i++) {",
              "    for (int d = 0; d < k; d++) {",
              "        int w, r; cin >> w >> r >> b;",
              "        int day_score = w/10*x + r/10*y + b/10*z;",
              "    }",
              "} total[worst_i] -= b;",
            ],
            bugLinesPython: [6],
            bugLinesCpp: [5],
            bugReason: "內層迴圈直接把騎自行車分鐘數寫進同名變數 b，蓋掉了第 2 行讀進來的扣分參數 b！最後扣分時減的是「最後一筆自行車分鐘數」，不是原本的扣分。",
            fixNote: "內層改用 bike，不要跟外層參數 b 撞名：",
            fixedSnippetPython: "w, r, bike = c[3*d], c[3*d+1], c[3*d+2]\nday_score = w//10*x + r//10*y + bike//10*z",
            fixedSnippetCpp: "int w, r, bike; cin >> w >> r >> bike;\nint day_score = w/10*x + r/10*y + bike/10*z;",
          }}
        />
      )}
      {moduleIdx === 2 && stepKey === "parsons" && (
        <PrimmParsonsLab key={`${activeMeta.id}-parsons`} spec={M3_PARSONS} lang={lang} onPass={() => markModuleDone(activeMeta.id)} />
      )}
      {moduleIdx === 2 && stepKey === "exam" && (
        <PrimmExamBridgeView meta={activeMeta} onJumpToRef={onJumpToRef} />
      )}

      {/* MODULE 4 */}
      {moduleIdx === 3 && stepKey === "predict" && (
        <PrimmPredictView
          key={`${activeMeta.id}-predict`}
          title="輸入哪一個起始整數 a，第 7 行才會印出 HIT？"
          prompt="不用一個一個試，直接用區間不變量推出離開 while 後 a 一定落在哪。"
          codeTitle="predict_m4_deadcode"
          lang={lang}
          pythonLines={[
            "a = int(input())",
            "while a < 10:",
            "    a += 5",
            "if a < 12:",
            "    a += 2",
            "if a < 11:",
            '    print("HIT")',
          ]}
          cppLines={[
            "int a; cin >> a;",
            "while (a < 10) a += 5;",
            "if (a < 12) a += 2;",
            'if (a < 11) cout << "HIT";',
          ]}
          highlightLinesPython={[2, 4, 6]}
          highlightLinesCpp={[2, 3, 4]}
          options={[
            { id: "0", label: "a = 0", isCorrect: false, feedback: "0 → 5 → 10，離開 while 後 a = 10；接著 10 < 12 加 2 變成 12，過不去 a < 11。" },
            { id: "10", label: "a = 10", isCorrect: false, feedback: "10 不進 while，但還是符合 10 < 12，加 2 變成 12，一樣進不去 a < 11。" },
            { id: "11", label: "a = 11", isCorrect: false, feedback: "11 會符合 11 < 12，加 2 變成 13。" },
            { id: "none", label: "完全不存在（死碼）", isCorrect: true, feedback: "答對！while 結束保證 a ≥ 10；若 a 是 10 或 11 會被 +2 推到 12 或 13，所以第 6 行前保證 a ≥ 12。" },
          ]}
        />
      )}
      {moduleIdx === 3 && stepKey === "run" && <Module4RunSandbox lang={lang} />}
      {moduleIdx === 3 && stepKey === "bug" && (
        <PrimmSpotBugView
          key={`${activeMeta.id}-bug`}
          lang={lang}
          spec={{
            prompt: "想算 (1 << 2) + 1 = 5（SIM-29 優先序考點），但這段程式卻印出 8。",
            counterexample: "預期 5，實際印出 8",
            pythonLines: [
              "shift = 2",
              "res = 1 << shift + 1",
              "print(res)",
            ],
            cppLines: [
              "int shift = 2;",
              "int res = 1 << shift + 1;",
              "cout << res;",
            ],
            bugLinesPython: [2],
            bugLinesCpp: [2],
            bugReason: "在 Python 和 C++ 裡，加法 + 的優先權都比位元左移 << 高！所以它先算 shift + 1 = 3，再算 1 << 3 = 8。",
            fixNote: "位元運算混用加減時，一律加括號寫明優先順序：",
            fixedSnippetPython: "res = (1 << shift) + 1  # = 4 + 1 = 5",
            fixedSnippetCpp: "int res = (1 << shift) + 1; // = 4 + 1 = 5",
          }}
        />
      )}
      {moduleIdx === 3 && stepKey === "parsons" && (
        <PrimmParsonsLab key={`${activeMeta.id}-parsons`} spec={M4_PARSONS} lang={lang} onPass={() => markModuleDone(activeMeta.id)} />
      )}
      {moduleIdx === 3 && stepKey === "exam" && (
        <PrimmExamBridgeView meta={activeMeta} onJumpToRef={onJumpToRef} />
      )}
    </PrimmShell>
  );
}
