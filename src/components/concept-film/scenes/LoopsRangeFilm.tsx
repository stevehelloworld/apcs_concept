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

function calcRange(start: number, stop: number, step: number): number[] {
  const out: number[] = [];
  if (step === 0) return out;
  if (step > 0) {
    for (let x = start; x < stop && out.length < 30; x += step) out.push(x);
  } else {
    for (let x = start; x > stop && out.length < 30; x += step) out.push(x);
  }
  return out;
}

/* Scene 1: range(0, 101, 5) count guess */
function Scene1GuessRange() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;
  const nums = Array.from({ length: 21 }, (_, i) => i * 5);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-code text-xl sm:text-3xl font-extrabold text-[#1C1917]">
        for i in range(0, 101, 5): print(&quot;Hi&quot;)
      </div>

      <svg viewBox="0 0 800 220" className="w-full max-w-[820px] h-auto" role="img" aria-label="range(0, 101, 5) 點陣">
        <line x1="40" y1="115" x2="760" y2="115" stroke={P.ink} strokeWidth="2.5" />
        {nums.map((n, i) => {
          const x = 55 + (i / 20) * 690;
          const isEnd = i === 0 || i === 20;
          return (
            <g key={n} opacity={revealed ? 1 : i < 3 || i === 19 ? 0.45 : 0.14}>
              <circle
                cx={x}
                cy="115"
                r={isEnd && revealed ? 11 : 7}
                fill={isEnd && revealed ? P.brick : P.forest}
              />
              {(i % 4 === 0 || i === 20) && (
                <text x={x} y="152" textAnchor="middle" fill={isEnd && revealed ? P.brick : P.ink} fontSize="16" fontFamily="JetBrains Mono, monospace" fontWeight="800">
                  {n}
                </text>
              )}
              {revealed && (
                <text x={x} y="92" textAnchor="middle" fill={P.muted} fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                  {i + 1}
                </text>
              )}
            </g>
          );
        })}

        {revealed && (
          <g className="film-pop">
            <text x="400" y="50" textAnchor="middle" fill={P.brick} fontSize="28" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              頭尾都算進去了：一共 21 顆
            </text>
            <text x="400" y="192" textAnchor="middle" fill={P.muted} fontSize="17" fontWeight="700">
              想剛好印 20 次？用 range(0, 100, 5) 停在 95
            </text>
          </g>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "20", label: "20 次", isCorrect: false },
          { id: "21", label: "21 次", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "21"
            ? "對，0 到 100 每隔 5 步，多了頭上的 0。"
            : "差一顆！因為 0 和 100 兩端都被 101 包進去了。"}
        </p>
      )}
    </div>
  );
}

/* Scene 2: Half-open ruler */
function Scene2Ruler() {
  const [start, setStart] = useState(0);
  const [stop, setStop] = useState(10);
  const [step, setStep] = useState(2);

  const seq = calcRange(start, stop, step);
  const xFor = (v: number) => 50 + (v / 12) * 700;

  return (
    <div className="w-full flex flex-col items-center gap-3.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[1, 2, -1].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStep(s);
              if (s < 0 && start <= stop) {
                setStart(10);
                setStop(0);
              } else if (s > 0 && start >= stop) {
                setStart(0);
                setStop(10);
              }
            }}
            className={`rounded border-2 px-3.5 py-1 font-code text-sm font-extrabold ${
              step === s ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
            }`}
          >
            step = {s > 0 ? `+${s}` : s}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 800 220" className="w-full max-w-[820px] h-auto" role="img" aria-label="range 左閉右開尺">
        <line x1="40" y1="120" x2="760" y2="120" stroke={P.ink} strokeWidth="2.5" />
        {Array.from({ length: 13 }, (_, v) => {
          const hit = seq.includes(v);
          const isStop = v === stop;
          return (
            <g key={v}>
              <line x1={xFor(v)} y1="112" x2={xFor(v)} y2="128" stroke={P.ink} strokeWidth="2" />
              {hit && <circle cx={xFor(v)} cy="120" r="12" fill={P.forest} />}
              {isStop && <circle cx={xFor(v)} cy="120" r="12" fill={P.paper} stroke={P.brick} strokeWidth="4" />}
              <text
                x={xFor(v)}
                y="158"
                textAnchor="middle"
                fill={hit ? P.forest : isStop ? P.brick : P.muted}
                fontSize="18"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="800"
              >
                {v}
              </text>
            </g>
          );
        })}

        <text x="400" y="54" textAnchor="middle" fill={P.ink} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          range({start}, {stop}, {step}) → 共 {seq.length} 次
        </text>
        <text x="400" y="196" textAnchor="middle" fill={P.brick} fontSize="17" fontWeight="700">
          實心點會印出 · 空心圈 {stop} 永遠不印
        </text>
      </svg>

      <FilmScrubber label="起點 start" value={start} min={0} max={12} onChange={setStart} />
      <FilmScrubber label="終點 stop" value={stop} min={0} max={12} onChange={setStop} />
    </div>
  );
}

/* Scene 3: Pyramid Q5 */
function Scene3Pyramid() {
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(true);
  useAutoStep(playing, step, 5, 900, setStep, setPlaying);

  const renderTri = (xCenter: number, add: number, title: string, color: string) => (
    <g>
      <text x={xCenter} y="42" textAnchor="middle" fill={color} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
        {title}
      </text>
      {Array.from({ length: step }, (_, row) => {
        const stars = 1 + row * add;
        const y = 78 + row * 38;
        const startX = xCenter - ((stars - 1) * 24) / 2;
        return (
          <g key={row}>
            {Array.from({ length: stars }, (_, s) => (
              <circle key={s} cx={startX + s * 24} cy={y} r="8" fill={color} />
            ))}
            <text x={xCenter + 135} y={y + 6} textAnchor="end" fill={P.muted} fontSize="15" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              {stars}
            </text>
          </g>
        );
      })}
    </g>
  );

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="星號金字塔增幅比較">
        <rect x="35" y="16" width="340" height="248" rx="10" fill={P.brickSoft} stroke={P.brick} strokeWidth="2.5" />
        <rect x="425" y="16" width="340" height="248" rx="10" fill={P.forestSoft} stroke={P.forest} strokeWidth="2.5" />
        {renderTri(205, 1, "m = m + 1（歪了）", P.brick)}
        {renderTri(595, 2, "m = m + 2（對稱）", P.forest)}
      </svg>
      <FilmPlayBar
        playing={playing}
        onTogglePlay={() => {
          if (step >= 5) {
            setStep(1);
            setPlaying(true);
          } else {
            setPlaying((p) => !p);
          }
        }}
        onReset={() => {
          setPlaying(false);
          setStep(1);
        }}
        step={step}
        maxStep={5}
        onChangeStep={(n) => {
          setPlaying(false);
          setStep(n);
        }}
        label="第幾列"
      />
    </div>
  );
}

/* Scene 4: Nested loop grid Q2 */
function Scene4Nested() {
  const hits: Array<{ i: number; j: number; text: string }> = [
    { i: 1, j: 0, text: "[1]" },
    { i: 2, j: 0, text: "[2]" },
    { i: 3, j: 0, text: "[3]" },
    { i: 3, j: 2, text: "[5]" },
    { i: 4, j: 0, text: "[4]" },
    { i: 4, j: 2, text: "[6]" },
  ];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  useAutoStep(playing, step, hits.length, 750, setStep, setPlaying);

  const visibleHits = hits.slice(0, step);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 300" className="w-full max-w-[820px] h-auto" role="img" aria-label="巢狀迴圈二維格子">
        <text x="150" y="34" fill={P.muted} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="700">
          while j &lt; i : 印 [i + j]，j += 2
        </text>
        {/* Headers */}
        {[0, 2].map((j, col) => (
          <text key={j} x={230 + col * 110} y="74" textAnchor="middle" fill={P.muted} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            j={j}
          </text>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <text x="135" y={114 + i * 36} textAnchor="end" fill={P.ink} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="800">
              i={i}
            </text>
            {[0, 2].map((j, col) => {
              const found = visibleHits.find((h) => h.i === i && h.j === j);
              const isLast = step > 0 && hits[step - 1].i === i && hits[step - 1].j === j;
              const possible = j < i;
              return (
                <g key={j}>
                  <rect
                    x={180 + col * 110}
                    y={88 + i * 36}
                    width="100"
                    height="30"
                    rx="5"
                    fill={isLast ? P.brick : found ? P.forestSoft : possible ? P.paperSub : P.paper}
                    stroke={isLast ? P.brick : found ? P.forest : P.line}
                    strokeWidth="2"
                  />
                  <text
                    x={230 + col * 110}
                    y={109 + i * 36}
                    textAnchor="middle"
                    fill={isLast ? P.paper : found ? P.forest : P.muted}
                    fontSize="16"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="800"
                  >
                    {found ? found.text : possible ? "·" : "跳過"}
                  </text>
                </g>
              );
            })}
          </g>
        ))}

        {/* Output strip on right */}
        <rect x="440" y="96" width="320" height="148" rx="10" fill={P.paperSub} stroke={P.ink} strokeWidth="2.5" />
        <text x="600" y="132" textAnchor="middle" fill={P.muted} fontSize="17" fontWeight="700">
          目前輸出（共 {visibleHits.length} 個）
        </text>
        <text x="600" y="190" textAnchor="middle" fill={P.ink} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {visibleHits.map((h) => h.text).join("") || "(空)"}
        </text>
      </svg>
      <FilmPlayBar
        playing={playing}
        onTogglePlay={() => {
          if (step >= hits.length) {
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
        maxStep={hits.length}
        onChangeStep={(n) => {
          setPlaying(false);
          setStep(n);
        }}
        label="輸出第"
      />
    </div>
  );
}

/* Scene 5: Greedy change pipeline Q20 */
function Scene5Change() {
  const [amount, setAmount] = useState(137);
  const c50 = Math.floor(amount / 50);
  const r50 = amount % 50;
  const c10 = Math.floor(r50 / 10);
  const r10 = r50 % 10;
  const c5 = Math.floor(r10 / 5);
  const r5 = r10 % 5;
  const c1 = r5;
  const stages = [
    { coin: "50 元", cnt: c50, rem: r50, dead: false },
    { coin: "10 元", cnt: c10, rem: r10, dead: false },
    { coin: "5 元", cnt: c5, rem: r5, dead: false },
    { coin: "1 元", cnt: c1, rem: 0, dead: true },
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 250" className="w-full max-w-[820px] h-auto" role="img" aria-label="找零管線與冗餘取餘">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={P.ink} />
          </marker>
        </defs>
        {stages.map((st, idx) => {
          const x = 40 + idx * 190;
          return (
            <g key={st.coin}>
              <rect
                x={x}
                y="62"
                width="150"
                height="128"
                rx="10"
                fill={st.dead ? P.paperSub : P.forestSoft}
                stroke={st.dead ? P.brick : P.forest}
                strokeWidth="3"
                strokeDasharray={st.dead ? "6 4" : undefined}
              />
              <text x={x + 75} y="96" textAnchor="middle" fill={P.ink} fontSize="20" fontWeight="800">
                {st.coin}
              </text>
              <text x={x + 75} y="140" textAnchor="middle" fill={st.dead ? P.muted : P.forest} fontSize="34" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                {st.cnt} 枚
              </text>
              <text x={x + 75} y="174" textAnchor="middle" fill={st.dead ? P.brick : P.muted} fontSize="14" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                {st.dead ? "x % 1 永遠 = 0" : `剩下 ${st.rem}`}
              </text>
              {idx < 3 && (
                <path d={`M ${x + 152} 126 L ${x + 186} 126`} stroke={P.ink} strokeWidth="3.5" markerEnd="url(#arr)" />
              )}
            </g>
          );
        })}
        <text x="400" y="34" textAnchor="middle" fill={P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          總找零：{amount} 元
        </text>
        <text x="685" y="220" textAnchor="middle" fill={P.brick} fontSize="16" fontWeight="800">
          這行改寫後面沒人讀（冗餘）
        </text>
      </svg>

      <FilmScrubber label="找零金額" value={amount} min={0} max={199} displayValue={`${amount} 元`} onChange={setAmount} />
    </div>
  );
}

/* Scene 6: Reverse range quiz */
function Scene6Quiz() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;
  const nums = [6, 5, 4, 3, 2, 1, 0];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-code text-xl sm:text-3xl font-extrabold text-[#1C1917]">
        range(6, <span className={revealed ? "text-[#1E5F4B]" : "text-[#B43B2B]"}>{revealed ? "0" : "?"}</span>, -1)
      </div>

      <svg viewBox="0 0 800 200" className="w-full max-w-[820px] h-auto" role="img" aria-label="倒數 range 邊界">
        <line x1="60" y1="100" x2="740" y2="100" stroke={P.ink} strokeWidth="3" />
        {nums.map((n, idx) => {
          const x = 90 + idx * 100;
          const isStop = n === 0;
          return (
            <g key={n}>
              <circle
                cx={x}
                cy="100"
                r="14"
                fill={isStop && revealed ? P.paper : P.forest}
                stroke={isStop && revealed ? P.brick : P.forest}
                strokeWidth="4"
              />
              <text x={x} y="144" textAnchor="middle" fill={isStop && revealed ? P.brick : P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="800">
                {n}
              </text>
            </g>
          );
        })}
        {revealed && (
          <text x="400" y="54" textAnchor="middle" fill={P.brick} fontSize="22" fontWeight="900">
            要停在 1，不含的終點 stop 就要填 0
          </text>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "0", label: "0", isCorrect: true },
          { id: "-1", label: "-1", isCorrect: false },
          { id: "1", label: "1", isCorrect: false },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "0"
            ? "對，空心終點 0 不會印出來，剛好停在 1。"
            : picked === "-1"
              ? "填 -1 會多印一個 0。"
              : "填 1 會少印 1。"}
        </p>
      )}
    </div>
  );
}

export function buildLoopsRangeScenes(): FilmSceneDef[] {
  return [
    {
      id: "lr-1",
      label: "開場猜題",
      subtitle: "range(0, 101, 5) 到底印了 20 次還是 21 次？",
      render: () => <Scene1GuessRange />,
    },
    {
      id: "lr-2",
      label: "左閉右開尺",
      subtitle: "起點含在裡面，終點永遠空心不算。",
      render: () => <Scene2Ruler />,
    },
    {
      id: "lr-3",
      label: "金字塔",
      subtitle: "每一列多兩顆星，金字塔才對稱長高。",
      render: () => <Scene3Pyramid />,
    },
    {
      id: "lr-4",
      label: "巢狀格子",
      subtitle: "外層 i 決定這列走多遠，內層 j 一格一格亮起。",
      render: () => <Scene4Nested />,
    },
    {
      id: "lr-5",
      label: "找零管線",
      subtitle: "硬幣一路往下篩，最後對 1 取餘數永遠都是 0。",
      render: () => <Scene5Change />,
    },
    {
      id: "lr-6",
      label: "停頓練習",
      subtitle: "從 6 倒數印到 1，stop 要填哪一個數字？",
      render: () => <Scene6Quiz />,
    },
    {
      id: "lr-7",
      label: "收尾",
      subtitle: "下次看到迴圈，先在紙上畫出這三件事。",
      render: () => (
        <FilmTakeawayCard
          line="數迴圈別猜，畫出起點、步長，停在終點前一格。"
          sub="迴圈、range 與基本運算 · 完"
        />
      ),
    },
  ];
}
