"use client";

import { useState } from "react";
import { FILM_PALETTE as P, type FilmSceneDef } from "../film-types";
import {
  FilmChoiceRow,
  FilmPlayBar,
  FilmScrubber,
  FilmTakeawayCard,
  useAutoStep,
} from "./film-ui";

function fibCalls(n: number): number {
  if (n <= 1) return 1;
  return 1 + fibCalls(n - 1) + fibCalls(n - 2);
}

/* Scene 1: Opening guess — fib(5) calls */
function Scene1FibGuess() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;

  // Exact binary recursion tree positions for fib(5) (15 nodes)
  const nodes: Array<{ id: number; n: number; x: number; y: number; dup: boolean }> = [
    { id: 0, n: 5, x: 400, y: 36, dup: false },
    { id: 1, n: 4, x: 225, y: 92, dup: false },
    { id: 2, n: 3, x: 575, y: 92, dup: true },
    { id: 3, n: 3, x: 140, y: 148, dup: true },
    { id: 4, n: 2, x: 310, y: 148, dup: true },
    { id: 5, n: 2, x: 515, y: 148, dup: true },
    { id: 6, n: 1, x: 635, y: 148, dup: false },
    { id: 7, n: 2, x: 95, y: 204, dup: true },
    { id: 8, n: 1, x: 185, y: 204, dup: false },
    { id: 9, n: 1, x: 275, y: 204, dup: false },
    { id: 10, n: 0, x: 345, y: 204, dup: false },
    { id: 11, n: 1, x: 480, y: 204, dup: false },
    { id: 12, n: 0, x: 550, y: 204, dup: false },
    { id: 13, n: 1, x: 65, y: 256, dup: false },
    { id: 14, n: 0, x: 125, y: 256, dup: false },
  ];
  const edges = [
    [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6],
    [3, 7], [3, 8], [4, 9], [4, 10], [5, 11], [5, 12], [7, 13], [7, 14],
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-code text-xl sm:text-3xl font-extrabold text-[#1C1917]">
        fib(5) 一共叫了自己 <span className={revealed ? "text-[#B43B2B]" : "text-[#57534E]"}>{revealed ? "15" : "?"}</span> 次
      </div>

      <svg viewBox="0 0 800 285" className="w-full max-w-[820px] h-auto" role="img" aria-label="fib(5) 遞迴呼叫樹">
        {edges.map(([a, b], i) => (
          <line
            key={i}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke={revealed ? P.line : "rgba(28,25,23,0.08)"}
            strokeWidth="2.5"
          />
        ))}
        {nodes.map((nd) => {
          const hide = !revealed && nd.id > 2;
          return (
            <g key={nd.id} opacity={hide ? 0.14 : 1}>
              <circle
                cx={nd.x}
                cy={nd.y}
                r={nd.n >= 4 ? 22 : 17}
                fill={revealed && nd.dup ? P.brickSoft : P.paperSub}
                stroke={revealed && nd.dup ? P.brick : P.ink}
                strokeWidth={revealed && nd.dup ? 3 : 2}
              />
              <text
                x={nd.x}
                y={nd.y + 6}
                textAnchor="middle"
                fill={revealed && nd.dup ? P.brick : P.ink}
                fontSize={nd.n >= 4 ? 16 : 14}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="900"
              >
                f({nd.n})
              </text>
            </g>
          );
        })}
        {revealed && (
          <text x="650" y="254" textAnchor="middle" fill={P.brick} fontSize="16" fontWeight="800">
            紅圈都在重複算一樣的數字
          </text>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "5", label: "5 次", isCorrect: false },
          { id: "9", label: "9 次", isCorrect: false },
          { id: "15", label: "15 次", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "15"
            ? "對，連 f(5) 本身也要算一次，整棵樹共 15 顆。"
            : "不只 5 次！每往下一層會拆成兩份，加起來整整 15 次。"}
        </p>
      )}
    </div>
  );
}

/* Scene 2: Local copy vs shared list */
function Scene2Scope() {
  const [mode, setMode] = useState<"int" | "list">("int");
  const [called, setCalled] = useState(true);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setMode("int")}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            mode === "int" ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          傳整數 x = 10
        </button>
        <button
          type="button"
          onClick={() => setMode("list")}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            mode === "list" ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          傳串列 arr = [10]
        </button>
        <button
          type="button"
          onClick={() => setCalled((v) => !v)}
          className="rounded border-2 border-[#B43B2B] bg-[#FAF7F2] px-4 py-1.5 text-sm font-extrabold text-[#B43B2B] hover:bg-[#B43B2B] hover:text-[#FAF7F2]"
        >
          {called ? "函式已執行（點我還原）" : "點我呼叫函式"}
        </button>
      </div>

      <svg viewBox="0 0 800 250" className="w-full max-w-[820px] h-auto" role="img" aria-label="函式區域作用域與 list 參考">
        {/* Outer box */}
        <rect x="65" y="45" width="280" height="165" rx="10" fill={P.paperSub} stroke={P.ink} strokeWidth="3" />
        <text x="205" y="78" textAnchor="middle" fill={P.muted} fontSize="18" fontWeight="800">外面的箱子</text>
        <text x="205" y="138" textAnchor="middle" fill={mode === "list" && called ? P.brick : P.ink} fontSize="34" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {mode === "int" ? "10" : called ? "[99]" : "[10]"}
        </text>
        <text x="205" y="182" textAnchor="middle" fill={mode === "list" && called ? P.brick : P.forest} fontSize="16" fontWeight="800">
          {mode === "int" ? "完全沒變" : called ? "跟著被改掉了！" : "還沒改"}
        </text>

        {/* Connection */}
        {mode === "list" ? (
          <line x1="345" y1="128" x2="455" y2="128" stroke={P.brick} strokeWidth="5" />
        ) : (
          <line x1="345" y1="128" x2="455" y2="128" stroke={P.line} strokeWidth="3" strokeDasharray="8 6" />
        )}
        <text x="400" y="112" textAnchor="middle" fill={mode === "list" ? P.brick : P.muted} fontSize="14" fontWeight="800">
          {mode === "list" ? "共用同一份" : "各拿各的"}
        </text>

        {/* Function box */}
        <rect x="455" y="45" width="280" height="165" rx="10" fill={called ? P.forestSoft : P.paperSub} stroke={P.forest} strokeWidth="3" />
        <text x="595" y="78" textAnchor="middle" fill={P.forest} fontSize="18" fontWeight="800">函式裡面的箱子</text>
        <text x="595" y="138" textAnchor="middle" fill={P.ink} fontSize="34" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {mode === "int" ? (called ? "99" : "10") : called ? "[99]" : "[10]"}
        </text>
        <text x="595" y="182" textAnchor="middle" fill={P.muted} fontSize="15" fontFamily="JetBrains Mono, monospace">
          {mode === "int" ? "n = 99" : "a[0] = 99"}
        </text>
      </svg>
    </div>
  );
}

/* Scene 3: Call stack height for fact(4) */
function Scene3Stack() {
  const frames = [
    { stack: [4], note: "呼叫 fact(4)" },
    { stack: [4, 3], note: "呼叫 fact(3)" },
    { stack: [4, 3, 2], note: "呼叫 fact(2)" },
    { stack: [4, 3, 2, 1], note: "呼叫 fact(1) → 回傳 1！" },
    { stack: [4, 3, 2], note: "fact(2) 收到 1 → 回傳 2×1 = 2" },
    { stack: [4, 3], note: "fact(3) 收到 2 → 回傳 3×2 = 6" },
    { stack: [4], note: "fact(4) 收到 6 → 回傳 4×6 = 24" },
    { stack: [], note: "全部收乾淨，答案 24" },
  ];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  useAutoStep(playing, step, frames.length - 1, 850, setStep, setPlaying);
  const cur = frames[step];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="fact(4) 呼叫堆疊">
        <line x1="210" y1="235" x2="590" y2="235" stroke={P.ink} strokeWidth="4" />
        {cur.stack.map((n, i) => {
          const y = 180 - i * 48;
          const isTop = i === cur.stack.length - 1;
          return (
            <g key={n}>
              <rect
                x="260"
                y={y}
                width="280"
                height="42"
                rx="6"
                fill={isTop ? P.brick : P.paperSub}
                stroke={isTop ? P.brick : P.ink}
                strokeWidth="3"
              />
              <text x="400" y={y + 28} textAnchor="middle" fill={isTop ? P.paper : P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                fact({n})
              </text>
            </g>
          );
        })}
        <text x="400" y="266" textAnchor="middle" fill={P.forest} fontSize="20" fontWeight="900">
          {cur.note}
        </text>
      </svg>

      <FilmPlayBar
        playing={playing}
        onTogglePlay={() => {
          if (step >= frames.length - 1) {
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
        step={step}
        maxStep={frames.length - 1}
        onChangeStep={(n) => {
          setPlaying(false);
          setStep(n);
        }}
        label="步驟"
      />
    </div>
  );
}

/* Scene 4: Print before vs after recursive call */
function Scene4PrintOrder() {
  const [pos, setPos] = useState<"before" | "after">("before");
  const out = pos === "before" ? [4, 3, 2, 1] : [1, 2, 3, 4];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setPos("before")}
          className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ${
            pos === "before" ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          print(n) 放遞迴「前面」
        </button>
        <button
          type="button"
          onClick={() => setPos("after")}
          className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ${
            pos === "after" ? "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          print(n) 放遞迴「後面」
        </button>
      </div>

      <svg viewBox="0 0 800 245" className="w-full max-w-[820px] h-auto" role="img" aria-label="遞迴前後印出順序">
        <text x="400" y="54" textAnchor="middle" fill={P.muted} fontSize="20" fontWeight="800">
          {pos === "before" ? "進門先報數：一路往裡走邊印" : "回來才報數：撞到底再倒退印"}
        </text>
        {out.map((n, i) => (
          <g key={`${pos}-${i}`}>
            <rect
              x={160 + i * 125}
              y="95"
              width="95"
              height="80"
              rx="10"
              fill={pos === "before" ? P.brickSoft : P.forestSoft}
              stroke={pos === "before" ? P.brick : P.forest}
              strokeWidth="3.5"
            />
            <text x={207 + i * 125} y="148" textAnchor="middle" fill={pos === "before" ? P.brick : P.forest} fontSize="36" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              {n}
            </text>
            {i < 3 && (
              <text x={282 + i * 125} y="145" textAnchor="middle" fill={P.muted} fontSize="24" fontWeight="900">
                →
              </text>
            )}
          </g>
        ))}
        <text x="400" y="218" textAnchor="middle" fill={P.ink} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          輸出結果：{out.join(" ")}
        </text>
      </svg>
    </div>
  );
}

/* Scene 5: Call count explosion slider */
function Scene5Explosion() {
  const [n, setN] = useState(5);
  const counts = [1, 2, 3, 4, 5, 6, 7].map((k) => ({ k, c: fibCalls(k) }));
  const maxC = 41;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 265" className="w-full max-w-[820px] h-auto" role="img" aria-label="fib(n) 呼叫次數暴增">
        <line x1="80" y1="215" x2="740" y2="215" stroke={P.ink} strokeWidth="3" />
        {counts.map((item, i) => {
          const active = item.k === n;
          const h = Math.max(8, (item.c / maxC) * 160);
          const x = 110 + i * 88;
          return (
            <g key={item.k} opacity={item.k <= n ? 1 : 0.2}>
              <rect
                x={x}
                y={215 - h}
                width="58"
                height={h}
                rx="4"
                fill={active ? P.brick : P.forest}
              />
              <text x={x + 29} y={206 - h} textAnchor="middle" fill={active ? P.brick : P.ink} fontSize="19" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                {item.c}
              </text>
              <text x={x + 29} y="242" textAnchor="middle" fill={P.muted} fontSize="16" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                n={item.k}
              </text>
            </g>
          );
        })}
        <text x="400" y="34" textAnchor="middle" fill={P.brick} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          fib({n}) 要呼叫 {fibCalls(n)} 次
        </text>
      </svg>

      <FilmScrubber label="輸入 n" value={n} min={1} max={7} onChange={setN} />
    </div>
  );
}

/* Scene 6: Backtracking pop() pollution */
function Scene6Backtrack() {
  const [withPop, setWithPop] = useState(false);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setWithPop(false)}
          className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ${
            !withPop ? "border-[#B43B2B] bg-[#B43B2B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          忘記 path.pop()
        </button>
        <button
          type="button"
          onClick={() => setWithPop(true)}
          className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ${
            withPop ? "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          加上 path.pop()
        </button>
      </div>

      <svg viewBox="0 0 800 240" className="w-full max-w-[820px] h-auto" role="img" aria-label="回溯忘記 pop 污染 path">
        <text x="400" y="48" textAnchor="middle" fill={withPop ? P.forest : P.brick} fontSize="22" fontWeight="900">
          {withPop ? "退回時收掉 2，第二條路乾淨！" : "沒收掉 2，第二條路把舊的 2 也黏進去！"}
        </text>

        <rect x="85" y="90" width="275" height="90" rx="10" fill={P.paperSub} stroke={P.ink} strokeWidth="3" />
        <text x="222" y="122" textAnchor="middle" fill={P.muted} fontSize="16" fontWeight="700">走第 1 條路紀錄</text>
        <text x="222" y="160" textAnchor="middle" fill={P.ink} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          [1, 2]
        </text>

        <text x="400" y="144" textAnchor="middle" fill={P.muted} fontSize="28" fontWeight="900">→</text>

        <rect x="440" y="90" width="275" height="90" rx="10" fill={withPop ? P.forestSoft : P.brickSoft} stroke={withPop ? P.forest : P.brick} strokeWidth="3.5" />
        <text x="577" y="122" textAnchor="middle" fill={withPop ? P.forest : P.brick} fontSize="16" fontWeight="800">走第 2 條路紀錄</text>
        <text x="577" y="160" textAnchor="middle" fill={withPop ? P.forest : P.brick} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {withPop ? "[1, 3]" : "[1, 2, 3]"}
        </text>
      </svg>
    </div>
  );
}

/* Scene 7: Missing base case quiz */
function Scene7BaseCaseQuiz() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 245" className="w-full max-w-[820px] h-auto" role="img" aria-label="忘記終止條件導致堆疊爆掉">
        <line x1="120" y1="62" x2="680" y2="62" stroke={P.brick} strokeWidth="3.5" strokeDasharray="8 6" />
        <text x="680" y="50" textAnchor="end" fill={P.brick} fontSize="17" fontWeight="900">
          堆疊上限（約 1000 層）
        </text>
        {(revealed ? [5, 4, 3, 2, 1, 0, -1] : [5, 4, 3]).map((n, i) => (
          <g key={n}>
            <rect
              x="290"
              y={195 - i * 28}
              width="220"
              height="24"
              rx="4"
              fill={n <= 0 ? P.brick : P.paperSub}
              stroke={n <= 0 ? P.brick : P.ink}
              strokeWidth="2"
            />
            <text x="400" y={212 - i * 28} textAnchor="middle" fill={n <= 0 ? P.paper : P.ink} fontSize="15" fontFamily="JetBrains Mono, monospace" fontWeight="800">
              f({n})
            </text>
          </g>
        ))}
        {revealed && (
          <text x="400" y="236" textAnchor="middle" fill={P.brick} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="900">
            RecursionError: 盒子疊破天花板！
          </text>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "0", label: "回傳 0", isCorrect: false },
          { id: "boom", label: "當掉 (RecursionError)", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "boom"
            ? "對，沒設煞車，呼叫盒子會一直疊到爆掉。"
            : "少了 if 終止條件，程式會往負數無限叫下去直到當掉。"}
        </p>
      )}
    </div>
  );
}

export function buildFunctionsRecursionScenes(): FilmSceneDef[] {
  return [
    {
      id: "fr-1",
      label: "開場猜題",
      subtitle: "算 fib(5)，這支函式總共被叫了幾次？",
      render: () => <Scene1FibGuess />,
    },
    {
      id: "fr-2",
      label: "作用域",
      subtitle: "傳整數各拿各的；傳 list 會共用同一排格子。",
      render: () => <Scene2Scope />,
    },
    {
      id: "fr-3",
      label: "呼叫堆疊",
      subtitle: "一層一層往上疊，撞到終止條件才開始往回算。",
      render: () => <Scene3Stack />,
    },
    {
      id: "fr-4",
      label: "印出順序",
      subtitle: "print 放前面是去程印，放後面是回程印。",
      render: () => <Scene4PrintOrder />,
    },
    {
      id: "fr-5",
      label: "次數爆炸",
      subtitle: "n 只加 1，樹枝就翻倍長出來。",
      render: () => <Scene5Explosion />,
    },
    {
      id: "fr-6",
      label: "回溯清理",
      subtitle: "離開這條分支前忘了 pop，上一條路的足跡會留著。",
      render: () => <Scene6Backtrack />,
    },
    {
      id: "fr-7",
      label: "停頓練習",
      subtitle: "如果忘記寫終止條件，電腦會怎麼收場？",
      render: () => <Scene7BaseCaseQuiz />,
    },
    {
      id: "fr-8",
      label: "收尾",
      subtitle: "想不通遞迴，就拿紙畫這疊盒子。",
      render: () => (
        <FilmTakeawayCard
          line="每次呼叫都開一個新盒子，寫完回傳才收掉。"
          sub="函式與遞迴思維 · 完"
        />
      ),
    },
  ];
}
