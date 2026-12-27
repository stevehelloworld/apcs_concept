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

/* Scene 1: Opening guess — binary search on 1,000,000 */
function Scene1BinGuess() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-film-serif text-2xl sm:text-4xl font-black text-[#1C1917] text-center">
        1,000,000 筆排序資料，二分搜尋最多猜幾次？
      </div>

      <svg viewBox="0 0 800 230" className="w-full max-w-[820px] h-auto" role="img" aria-label="二分搜尋每次對半切">
        {!revealed ? (
          <g>
            <rect x="60" y="75" width="680" height="72" rx="8" fill={P.paperSub} stroke={P.ink} strokeWidth="3" />
            <text x="400" y="121" textAnchor="middle" fill={P.muted} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              1,000,000 格
            </text>
          </g>
        ) : (
          <g className="film-pop">
            {[1, 0.5, 0.25, 0.125, 0.0625, 0.03125].map((ratio, i) => (
              <rect
                key={i}
                x="60"
                y={22 + i * 32}
                width={Math.max(12, 680 * ratio)}
                height="24"
                rx="4"
                fill={i === 5 ? P.brick : P.forest}
                opacity={1 - i * 0.1}
              />
            ))}
            <text x="740" y="42" textAnchor="end" fill={P.ink} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="800">
              第 1 刀 → 500,000
            </text>
            <text x="740" y="106" textAnchor="end" fill={P.ink} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="800">
              第 3 刀 → 125,000
            </text>
            <text x="740" y="198" textAnchor="end" fill={P.brick} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              第 20 刀 → 只剩 1 格！（2²⁰ = 1,048,576）
            </text>
          </g>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "500k", label: "500,000 次", isCorrect: false },
          { id: "1k", label: "1,000 次", isCorrect: false },
          { id: "20", label: "20 次", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "20"
            ? "對，每次砍一半，20 刀就把一百萬砍剩一格。"
            : "不用幾十萬次，每猜一次砍掉一半，只要 20 次。"}
        </p>
      )}
    </div>
  );
}

/* Scene 2: Linear vs Binary growth scrubber */
function Scene2Growth() {
  const [exp, setExp] = useState(12);
  const n = Math.pow(2, exp);
  const lin = n;
  const bin = exp;
  const maxN = Math.pow(2, 20);
  const linW = Math.max(8, (lin / maxN) * 560);
  const binW = Math.max(8, (bin / 20) * 560);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 245" className="w-full max-w-[820px] h-auto" role="img" aria-label="線性與二分搜尋次數對照">
        <text x="400" y="42" textAnchor="middle" fill={P.ink} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          資料量 N = {n.toLocaleString()}（2^{exp}）
        </text>

        <text x="60" y="102" fill={P.brick} fontSize="19" fontWeight="900">線性搜尋 O(N)</text>
        <rect x="60" y="114" width={linW} height="34" rx="5" fill={P.brick} />
        <text x={Math.min(730, 74 + linW)} y="138" fill={P.brick} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {lin.toLocaleString()} 次
        </text>

        <text x="60" y="182" fill={P.forest} fontSize="19" fontWeight="900">二分搜尋 O(log N)</text>
        <rect x="60" y="194" width={Math.min(binW, 38)} height="34" rx="5" fill={P.forest} />
        <text x="114" y="218" fill={P.forest} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          最多 {bin} 次
        </text>
      </svg>

      <FilmScrubber
        label="資料規模 2^k"
        value={exp}
        min={4}
        max={20}
        displayValue={`2^${exp}`}
        onChange={setExp}
      />
    </div>
  );
}

/* Scene 3: Binary search infinite loop bug */
function Scene3BinBug() {
  const arr = [2, 5, 8, 12, 16];
  const [buggy, setBuggy] = useState(true);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  useAutoStep(playing, step, 3, 950, setStep, setPlaying);

  const states = buggy
    ? [
        { l: 0, r: 4, m: 2, msg: "找 7：M=2 (8 > 7)，往左縮" },
        { l: 0, r: 1, m: 0, msg: "L=0, R=1 → M=0 (2 < 7)，錯寫 L = M" },
        { l: 0, r: 1, m: 0, msg: "又變 L=0, R=1 → M=0，卡在原地！" },
        { l: 0, r: 1, m: 0, msg: "無窮迴圈（TLE）！" },
      ]
    : [
        { l: 0, r: 4, m: 2, msg: "找 7：M=2 (8 > 7)，R = M - 1 = 1" },
        { l: 0, r: 1, m: 0, msg: "L=0, R=1 → M=0 (2 < 7)，L = M + 1 = 1" },
        { l: 1, r: 1, m: 1, msg: "L=1, R=1 → M=1 (5 < 7)，L = 2" },
        { l: 2, r: 1, m: -1, msg: "L > R，安全結束：找不到 7！" },
      ];
  const st = states[step];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setBuggy(true);
            setStep(0);
            setPlaying(true);
          }}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            buggy ? "border-[#B43B2B] bg-[#B43B2B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          漏寫 +1（L = M）
        </button>
        <button
          type="button"
          onClick={() => {
            setBuggy(false);
            setStep(0);
            setPlaying(true);
          }}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            !buggy ? "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          正確寫法（L = M + 1）
        </button>
      </div>

      <svg viewBox="0 0 800 225" className="w-full max-w-[820px] h-auto" role="img" aria-label="二分搜尋無窮迴圈對照">
        {arr.map((v, i) => {
          const x = 145 + i * 110;
          const inWin = i >= st.l && i <= st.r;
          const isM = i === st.m;
          return (
            <g key={i} opacity={inWin ? 1 : 0.25}>
              <rect
                x={x}
                y="70"
                width="82"
                height="68"
                rx="8"
                fill={isM ? (buggy && step >= 2 ? P.brick : P.forest) : P.paperSub}
                stroke={isM ? (buggy && step >= 2 ? P.brick : P.forest) : P.ink}
                strokeWidth="3"
              />
              <text x={x + 41} y="114" textAnchor="middle" fill={isM ? P.paper : P.ink} fontSize="28" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                {v}
              </text>
              <text x={x + 41} y="164" textAnchor="middle" fill={P.muted} fontSize="14" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                {i === st.l ? "L" : ""} {i === st.r ? "R" : ""} {isM ? "M" : ""}
              </text>
            </g>
          );
        })}
        <text x="400" y="205" textAnchor="middle" fill={buggy && step >= 2 ? P.brick : P.forest} fontSize="21" fontWeight="900">
          {st.msg}
        </text>
      </svg>

      <FilmPlayBar
        playing={playing}
        onTogglePlay={() => {
          if (step >= 3) {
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
        maxStep={3}
        onChangeStep={(n) => {
          setPlaying(false);
          setStep(n);
        }}
        label="回合"
      />
    </div>
  );
}

/* Scene 4: Stack LIFO vs Queue FIFO */
function Scene4StackQueue() {
  const items = ["A", "B", "C", "D"];
  const [step, setStep] = useState(4);
  const loaded = items.slice(0, Math.min(4, step));
  const popped = step > 4 ? step - 4 : 0;
  const stackNow = loaded.slice(0, Math.max(0, loaded.length - popped));
  const stackOut = [...loaded].reverse().slice(0, popped);
  const queueNow = loaded.slice(popped);
  const queueOut = loaded.slice(0, popped);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 265" className="w-full max-w-[820px] h-auto" role="img" aria-label="堆疊與佇列進出順序">
        {/* Stack (left) */}
        <text x="200" y="34" textAnchor="middle" fill={P.brick} fontSize="22" fontWeight="900">堆疊 Stack（後進先出）</text>
        <path d="M 135 55 L 135 205 L 265 205 L 265 55" fill="none" stroke={P.ink} strokeWidth="4" />
        {stackNow.map((ch, i) => (
          <g key={ch}>
            <rect x="148" y={166 - i * 35} width="104" height="30" rx="5" fill={P.brickSoft} stroke={P.brick} strokeWidth="2.5" />
            <text x="200" y={187 - i * 35} textAnchor="middle" fill={P.brick} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="900">{ch}</text>
          </g>
        ))}
        <text x="200" y="242" textAnchor="middle" fill={P.muted} fontSize="17" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          取出：{stackOut.join(" ") || "—"}
        </text>

        {/* Queue (right) */}
        <text x="580" y="34" textAnchor="middle" fill={P.forest} fontSize="22" fontWeight="900">佇列 Queue（先進先出）</text>
        <line x1="420" y1="100" x2="740" y2="100" stroke={P.ink} strokeWidth="4" />
        <line x1="420" y1="168" x2="740" y2="168" stroke={P.ink} strokeWidth="4" />
        {queueNow.map((ch, i) => (
          <g key={ch}>
            <rect x={440 + i * 72} y="110" width="60" height="48" rx="6" fill={P.forestSoft} stroke={P.forest} strokeWidth="2.5" />
            <text x={470 + i * 72} y="142" textAnchor="middle" fill={P.forest} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">{ch}</text>
          </g>
        ))}
        <text x="580" y="242" textAnchor="middle" fill={P.muted} fontSize="17" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          取出：{queueOut.join(" ") || "—"}
        </text>
      </svg>

      <FilmScrubber
        label="進出進度"
        value={step}
        min={0}
        max={8}
        displayValue={step <= 4 ? `放進 ${step}` : `取出 ${step - 4}`}
        onChange={setStep}
      />
    </div>
  );
}

/* Scene 5: Insertion vs Selection comparisons */
function Scene5SortCompare() {
  const [sorted, setSorted] = useState(true);
  const insCmp = sorted ? 7 : 28;
  const selCmp = 28;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setSorted(true)}
          className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ${
            sorted ? "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          8 筆已排序資料
        </button>
        <button
          type="button"
          onClick={() => setSorted(false)}
          className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ${
            !sorted ? "border-[#B43B2B] bg-[#B43B2B] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          8 筆反序資料（最壞）
        </button>
      </div>

      <svg viewBox="0 0 800 240" className="w-full max-w-[820px] h-auto" role="img" aria-label="插入排序與選擇排序比較次數">
        <text x="110" y="92" fill={P.forest} fontSize="21" fontWeight="900">插入排序</text>
        <rect x="235" y="64" width={(insCmp / 28) * 420} height="42" rx="6" fill={P.forest} />
        <text x={250 + (insCmp / 28) * 420} y="93" fill={P.forest} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {insCmp} 次
        </text>

        <text x="110" y="172" fill={P.brick} fontSize="21" fontWeight="900">選擇排序</text>
        <rect x="235" y="144" width={(selCmp / 28) * 420} height="42" rx="6" fill={P.brick} />
        <text x={250 + (selCmp / 28) * 420} y="173" fill={P.brick} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {selCmp} 次
        </text>

        <text x="400" y="220" textAnchor="middle" fill={P.muted} fontSize="17" fontWeight="700">
          {sorted ? "已排好時插入排序瞄一眼就過；選擇排序還是乖乖掃完 28 次。" : "反序時兩邊都要比較 28 次。"}
        </text>
      </svg>
    </div>
  );
}

/* Scene 6: Loop count area modeling (Q28) */
function Scene6LoopArea() {
  const [n, setN] = useState(6);
  const tri = (n * (n + 1)) / 2;
  const cube = n * n * n;
  const cell = Math.min(26, 200 / n);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 265" className="w-full max-w-[820px] h-auto" role="img" aria-label="雙層迴圈面積建模">
        <text x="205" y="34" textAnchor="middle" fill={P.forest} fontSize="20" fontWeight="900">
          三角形面積 = {tri} 格（O(n²)）
        </text>
        {Array.from({ length: n }, (_, r) =>
          Array.from({ length: r + 1 }, (_, c) => (
            <rect
              key={`${r}-${c}`}
              x={105 + c * cell}
              y={52 + r * cell}
              width={cell - 2}
              height={cell - 2}
              rx="2"
              fill={P.forest}
              opacity={0.78}
            />
          ))
        )}

        <rect x="440" y="58" width="300" height="170" rx="10" fill={P.brickSoft} stroke={P.brick} strokeWidth="3" />
        <text x="590" y="102" textAnchor="middle" fill={P.brick} fontSize="19" fontWeight="800">
          如果再多包一層迴圈
        </text>
        <text x="590" y="158" textAnchor="middle" fill={P.brick} fontSize="42" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          n³ = {cube.toLocaleString()}
        </text>
        <text x="590" y="200" textAnchor="middle" fill={P.muted} fontSize="15" fontWeight="700">
          多一層不是多一點，是再乘一次 n
        </text>
      </svg>

      <FilmScrubber label="迴圈上限 n" value={n} min={2} max={12} onChange={setN} />
    </div>
  );
}

/* Scene 7: Greedy counterexample quiz */
function Scene7GreedyQuiz() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-film-serif text-2xl sm:text-3xl font-black text-[#1C1917] text-center">
        硬幣 [1, 3, 4] 湊 6 元，貪心每次拿最大會用幾枚？
      </div>

      <svg viewBox="0 0 800 225" className="w-full max-w-[820px] h-auto" role="img" aria-label="貪心找零反例">
        <rect x="70" y="42" width="300" height="150" rx="10" fill={revealed ? P.brickSoft : P.paperSub} stroke={revealed ? P.brick : P.line} strokeWidth="3" />
        <text x="220" y="78" textAnchor="middle" fill={P.brick} fontSize="20" fontWeight="900">貪心法</text>
        {revealed ? (
          <>
            <text x="220" y="128" textAnchor="middle" fill={P.brick} fontSize="30" fontFamily="JetBrains Mono, monospace" fontWeight="900">4 + 1 + 1</text>
            <text x="220" y="168" textAnchor="middle" fill={P.brick} fontSize="20" fontWeight="800">用了 3 枚（輸了！）</text>
          </>
        ) : (
          <text x="220" y="132" textAnchor="middle" fill={P.muted} fontSize="30" fontWeight="900">?</text>
        )}

        <rect x="430" y="42" width="300" height="150" rx="10" fill={revealed ? P.forestSoft : P.paperSub} stroke={revealed ? P.forest : P.line} strokeWidth="3" />
        <text x="580" y="78" textAnchor="middle" fill={P.forest} fontSize="20" fontWeight="900">真正的最少</text>
        {revealed ? (
          <>
            <text x="580" y="128" textAnchor="middle" fill={P.forest} fontSize="30" fontFamily="JetBrains Mono, monospace" fontWeight="900">3 + 3</text>
            <text x="580" y="168" textAnchor="middle" fill={P.forest} fontSize="20" fontWeight="800">只要 2 枚 ✓</text>
          </>
        ) : (
          <text x="580" y="132" textAnchor="middle" fill={P.muted} fontSize="30" fontWeight="900">?</text>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "2", label: "2 枚", isCorrect: false },
          { id: "3", label: "3 枚", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "3"
            ? "對，貪心拿了 4，後面只能補兩個 1，反而多一枚。"
            : "答案是 3 枚（4+1+1）；貪心眼裡只有眼前最大。"}
        </p>
      )}
    </div>
  );
}

export function buildAlgorithmsScenes(): FilmSceneDef[] {
  return [
    {
      id: "al-1",
      label: "開場猜題",
      subtitle: "一百萬筆排好的資料，二分搜尋最多猜幾次？",
      render: () => <Scene1BinGuess />,
    },
    {
      id: "al-2",
      label: "成長差距",
      subtitle: "把資料拉大到一百萬，紅條衝破天際，綠條還貼在地上。",
      render: () => <Scene2Growth />,
    },
    {
      id: "al-3",
      label: "死循環反例",
      subtitle: "二分搜尋漏寫那個 +1，找不到的時候會永遠卡死。",
      render: () => <Scene3BinBug />,
    },
    {
      id: "al-4",
      label: "堆疊與佇列",
      subtitle: "同一排 ABCD，進筒子倒出來變 DCBA，進管子還是 ABCD。",
      render: () => <Scene4StackQueue />,
    },
    {
      id: "al-5",
      label: "排序對照",
      subtitle: "資料本來就整齊的時候，插入排序快得像散步。",
      render: () => <Scene5SortCompare />,
    },
    {
      id: "al-6",
      label: "迴圈面積",
      subtitle: "每多包一層迴圈，運算次數就再乘上一個 n。",
      render: () => <Scene6LoopArea />,
    },
    {
      id: "al-7",
      label: "停頓練習",
      subtitle: "貪心法每次挑最大，這組硬幣湊 6 元會中招嗎？",
      render: () => <Scene7GreedyQuiz />,
    },
    {
      id: "al-8",
      label: "收尾",
      subtitle: "挑對演算法，比買一台更快的電腦有用一百倍。",
      render: () => (
        <FilmTakeawayCard
          line="資料一變大，演算法的差距不是幾倍，是幾個世代。"
          sub="經典演算法、資料結構與複雜度 · 完"
        />
      ),
    },
  ];
}
