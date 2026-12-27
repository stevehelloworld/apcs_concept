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

/* Scene 1: Opening guess — swap full range(n) */
function Scene1GuessSwap() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;
  const arr = [1, 2, 3, 4, 5];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-code text-lg sm:text-2xl font-extrabold text-[#1C1917] text-center">
        for i in range(5): a[i], a[4-i] = a[4-i], a[i]
      </div>

      <svg viewBox="0 0 800 240" className="w-full max-w-[820px] h-auto" role="img" aria-label="跑滿整排互換結果">
        {arr.map((v, i) => {
          const x = 145 + i * 110;
          return (
            <g key={i}>
              <rect
                x={x}
                y="95"
                width="80"
                height="72"
                rx="8"
                fill={revealed ? P.brickSoft : P.paperSub}
                stroke={revealed ? P.brick : P.ink}
                strokeWidth="3"
              />
              <text x={x + 40} y="142" textAnchor="middle" fill={P.ink} fontSize="30" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                {v}
              </text>
              <text x={x + 40} y="192" textAnchor="middle" fill={P.muted} fontSize="15" fontFamily="JetBrains Mono, monospace">
                [{i}]
              </text>
            </g>
          );
        })}

        {revealed && (
          <g className="film-pop">
            <path d="M 185 88 Q 400 20 625 88" fill="none" stroke={P.forest} strokeWidth="3.5" />
            <path d="M 625 182 Q 400 232 185 182" fill="none" stroke={P.brick} strokeWidth="3.5" strokeDasharray="8 6" />
            <text x="405" y="42" textAnchor="middle" fill={P.forest} fontSize="17" fontWeight="800">
              前半段翻過去
            </text>
            <text x="405" y="226" textAnchor="middle" fill={P.brick} fontSize="17" fontWeight="800">
              後半段又翻回原位！
            </text>
          </g>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "rev", label: "[5, 4, 3, 2, 1]", isCorrect: false },
          { id: "same", label: "[1, 2, 3, 4, 5]", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "same"
            ? "對，翻過去又翻回來，白忙一場。"
            : "跑滿整排會在後半段再換一次，最後一格都沒變。"}
        </p>
      )}
    </div>
  );
}

/* Scene 2: Swap half vs full step-by-step (Q15) */
function Scene2SwapSteps() {
  const init = [1, 3, 5, 7, 9, 8, 6, 4, 2];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  useAutoStep(playing, step, 9, 650, setStep, setPlaying);

  const cur = [...init];
  for (let i = 0; i < step; i += 1) {
    const j = init.length - 1 - i;
    const tmp = cur[i];
    cur[i] = cur[j];
    cur[j] = tmp;
  }
  const activeI = step > 0 ? step - 1 : -1;
  const activeJ = step > 0 ? init.length - 1 - (step - 1) : -1;
  const undoing = step > 4;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 250" className="w-full max-w-[820px] h-auto" role="img" aria-label="長度 9 陣列交換追蹤">
        <text x="400" y="38" textAnchor="middle" fill={undoing ? P.brick : P.forest} fontSize="22" fontWeight="900">
          {step === 0
            ? "初始狀態"
            : step <= 4
              ? `第 ${step} 步：正在反轉（前半段）`
              : `第 ${step} 步：開始翻回原位！（超過一半）`}
        </text>
        {cur.map((v, idx) => {
          const x = 68 + idx * 75;
          const hot = idx === activeI || idx === activeJ;
          return (
            <g key={idx}>
              <rect
                x={x}
                y="98"
                width="62"
                height="62"
                rx="8"
                fill={hot ? (undoing ? P.brick : P.forest) : P.paperSub}
                stroke={hot ? (undoing ? P.brick : P.forest) : P.line}
                strokeWidth="3"
              />
              <text x={x + 31} y="138" textAnchor="middle" fill={hot ? P.paper : P.ink} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                {v}
              </text>
              <text x={x + 31} y="185" textAnchor="middle" fill={P.muted} fontSize="14" fontFamily="JetBrains Mono, monospace">
                {idx}
              </text>
            </g>
          );
        })}
        {activeI >= 0 && activeI !== activeJ && (
          <path
            d={`M ${99 + activeI * 75} 92 Q ${(99 + activeI * 75 + 99 + activeJ * 75) / 2} 42 ${99 + activeJ * 75} 92`}
            fill="none"
            stroke={undoing ? P.brick : P.forest}
            strokeWidth="3.5"
            strokeDasharray={undoing ? "7 5" : undefined}
          />
        )}
        <text x="400" y="226" textAnchor="middle" fill={P.muted} fontSize="17" fontWeight="700">
          正確做法：只跑 range(n // 2)，停在 index 3
        </text>
      </svg>

      <FilmPlayBar
        playing={playing}
        onTogglePlay={() => {
          if (step >= 9) {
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
        maxStep={9}
        onChangeStep={(n) => {
          setPlaying(false);
          setStep(n);
        }}
        label="交換步"
      />
    </div>
  );
}

/* Scene 3: Ring buffer mod dial */
function Scene3Ring() {
  const [k, setK] = useState(2);
  const n = 6;
  const idx = k % n;
  const cx = 400;
  const cy = 140;
  const r = 92;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="環狀取餘索引轉盤">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={P.line} strokeWidth="4" />
        {Array.from({ length: n }, (_, i) => {
          const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
          const x = cx + Math.cos(ang) * r;
          const y = cy + Math.sin(ang) * r;
          const active = i === idx;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={active ? 26 : 20} fill={active ? P.brick : P.paper} stroke={active ? P.brick : P.ink} strokeWidth="3" />
              <text x={x} y={y + 8} textAnchor="middle" fill={active ? P.paper : P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                {i}
              </text>
            </g>
          );
        })}
        <text x={cx} y={cy + 8} textAnchor="middle" fill={P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {k} % 6 = {idx}
        </text>
        <text x={cx} y="268" textAnchor="middle" fill={P.muted} fontSize="17" fontWeight="700">
          繞了 {Math.floor(k / n)} 圈，指針永遠落回 0～5
        </text>
      </svg>

      <FilmScrubber label="位移步數 k" value={k} min={0} max={14} onChange={setK} />
    </div>
  );
}

/* Scene 4: 2D Grid direction vectors */
function Scene4GridDir() {
  const walls = new Set(["1,2", "2,1", "2,2"]);
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [msg, setMsg] = useState("點方向鍵移動");

  function move(dr: number, dc: number, name: string) {
    const nr = pos[0] + dr;
    const nc = pos[1] + dc;
    if (nr < 0 || nr >= 4 || nc < 0 || nc >= 4) {
      setMsg(`${name}：超出邊界，擋回原地`);
      return;
    }
    if (walls.has(`${nr},${nc}`)) {
      setMsg(`${name}：撞到牆壁，留在 (${pos[0]}, ${pos[1]})`);
      return;
    }
    setPos([nr, nc]);
    setMsg(`${name} → 來到 (${nr}, ${nc})`);
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="二維迷宮方向向量">
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const x = 140 + c * 62;
            const y = 26 + r * 62;
            const isWall = walls.has(`${r},${c}`);
            const isHere = pos[0] === r && pos[1] === c;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width="56"
                  height="56"
                  rx="6"
                  fill={isWall ? P.ink : isHere ? P.brick : P.paperSub}
                  stroke={P.line}
                  strokeWidth="2"
                />
                <text
                  x={x + 28}
                  y={y + 34}
                  textAnchor="middle"
                  fill={isWall ? P.paper : isHere ? P.paper : P.muted}
                  fontSize="14"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="800"
                >
                  {isWall ? "#" : isHere ? "●" : `${r},${c}`}
                </text>
              </g>
            );
          })
        )}

        <text x="560" y="96" textAnchor="middle" fill={P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          目前 (r, c) = ({pos[0]}, {pos[1]})
        </text>
        <text x="560" y="142" textAnchor="middle" fill={P.forest} fontSize="18" fontWeight="800">
          {msg}
        </text>
        <text x="560" y="186" textAnchor="middle" fill={P.muted} fontSize="15" fontFamily="JetBrains Mono, monospace" fontWeight="700">
          上(-1,0)  下(+1,0)  左(0,-1)  右(0,+1)
        </text>
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={() => move(-1, 0, "上")} className="rounded border-2 border-[#1C1917]/30 bg-[#FAF7F2] px-4 py-1.5 text-sm font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2]">↑ 上</button>
        <button type="button" onClick={() => move(1, 0, "下")} className="rounded border-2 border-[#1C1917]/30 bg-[#FAF7F2] px-4 py-1.5 text-sm font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2]">↓ 下</button>
        <button type="button" onClick={() => move(0, -1, "左")} className="rounded border-2 border-[#1C1917]/30 bg-[#FAF7F2] px-4 py-1.5 text-sm font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2]">← 左</button>
        <button type="button" onClick={() => move(0, 1, "右")} className="rounded border-2 border-[#1C1917]/30 bg-[#FAF7F2] px-4 py-1.5 text-sm font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2]">→ 右</button>
      </div>
    </div>
  );
}

/* Scene 5: Prefix sum subtraction */
function Scene5Prefix() {
  const arr = [3, 1, 4, 2, 5, 2, 6];
  const pref = [0];
  for (const v of arr) pref.push(pref[pref.length - 1] + v);

  const [l, setL] = useState(2);
  const [r, setR] = useState(5);
  const left = Math.min(l, r);
  const right = Math.max(l, r);
  const ans = pref[right] - pref[left - 1];

  return (
    <div className="w-full flex flex-col items-center gap-3.5">
      <svg viewBox="0 0 820 245" className="w-full max-w-[820px] h-auto" role="img" aria-label="前綴和區間相減">
        <text x="90" y="72" textAnchor="end" fill={P.muted} fontSize="16" fontWeight="800">原陣列</text>
        {arr.map((v, i) => {
          const inRange = i + 1 >= left && i + 1 <= right;
          const x = 190 + i * 84;
          return (
            <g key={i}>
              <rect x={x} y="40" width="72" height="52" rx="6" fill={inRange ? P.forestSoft : P.paperSub} stroke={inRange ? P.forest : P.line} strokeWidth="2.5" />
              <text x={x + 36} y="74" textAnchor="middle" fill={inRange ? P.forest : P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">{v}</text>
              <text x={x + 36} y="32" textAnchor="middle" fill={P.muted} fontSize="13" fontFamily="JetBrains Mono, monospace">#{i + 1}</text>
            </g>
          );
        })}

        <text x="90" y="156" textAnchor="end" fill={P.muted} fontSize="16" fontWeight="800">前綴和 P</text>
        {pref.map((v, i) => {
          const x = 106 + i * 84;
          const isR = i === right;
          const isL1 = i === left - 1;
          return (
            <g key={i}>
              <rect
                x={x}
                y="124"
                width="72"
                height="52"
                rx="6"
                fill={isR ? P.forest : isL1 ? P.brick : P.paperSub}
                stroke={isR ? P.forest : isL1 ? P.brick : P.line}
                strokeWidth="2.5"
              />
              <text x={x + 36} y="158" textAnchor="middle" fill={isR || isL1 ? P.paper : P.ink} fontSize="21" fontFamily="JetBrains Mono, monospace" fontWeight="900">{v}</text>
              <text x={x + 36} y="196" textAnchor="middle" fill={P.muted} fontSize="12" fontFamily="JetBrains Mono, monospace">P[{i}]</text>
            </g>
          );
        })}

        <text x="410" y="232" textAnchor="middle" fill={P.ink} fontSize="21" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          區間 [{left}..{right}] = P[{right}] - P[{left - 1}] = {pref[right]} - {pref[left - 1]} = {ans}
        </text>
      </svg>

      <FilmScrubber label="左端點 L" value={left} min={1} max={7} onChange={(v) => setL(Math.min(v, right))} />
      <FilmScrubber label="右端點 R" value={right} min={1} max={7} onChange={(v) => setR(Math.max(v, left))} />
    </div>
  );
}

/* Scene 6: Aliasing quiz */
function Scene6AliasQuiz() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 245" className="w-full max-w-[820px] h-auto" role="img" aria-label="list 別名共用同一份記憶體">
        <text x="150" y="58" textAnchor="middle" fill={P.ink} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">a</text>
        <text x="150" y="168" textAnchor="middle" fill={P.brick} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">b = a</text>

        <line x1="190" y1="50" x2="340" y2="104" stroke={P.ink} strokeWidth="4" />
        <line x1="190" y1="160" x2="340" y2="118" stroke={P.brick} strokeWidth="4" />

        {[revealed ? 99 : 1, 2, 3].map((v, i) => (
          <g key={i}>
            <rect
              x={350 + i * 110}
              y="72"
              width="94"
              height="80"
              rx="10"
              fill={i === 0 && revealed ? P.brickSoft : P.paperSub}
              stroke={i === 0 && revealed ? P.brick : P.ink}
              strokeWidth="3.5"
            />
            <text x={397 + i * 110} y="124" textAnchor="middle" fill={i === 0 && revealed ? P.brick : P.ink} fontSize="32" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              {v}
            </text>
          </g>
        ))}

        <text x="505" y="198" textAnchor="middle" fill={P.muted} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="700">
          {revealed ? "改 b[0] = 99，a 和 b 都指到同一排格子！" : "執行 b[0] = 99 後，a[0] 是多少？"}
        </text>
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "1", label: "還是 1", isCorrect: false },
          { id: "99", label: "變成 99", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "99"
            ? "對，b = a 只是多貼一個標籤，要複製得寫 a.copy() 或 a[:]。"
            : "a 和 b 指到同一排盒子，改 b 就是改 a。"}
        </p>
      )}
    </div>
  );
}

export function buildListsGridScenes(): FilmSceneDef[] {
  return [
    {
      id: "lg-1",
      label: "開場猜題",
      subtitle: "對 [1, 2, 3, 4, 5] 跑滿 5 次頭尾互換，最後變什麼？",
      render: () => <Scene1GuessSwap />,
    },
    {
      id: "lg-2",
      label: "交換追蹤",
      subtitle: "過了一半還繼續換，就會把自己剛翻好的全翻回來。",
      render: () => <Scene2SwapSteps />,
    },
    {
      id: "lg-3",
      label: "環狀取餘",
      subtitle: "索引撞到底沒關係，取餘數就會繞回頭。",
      render: () => <Scene3Ring />,
    },
    {
      id: "lg-4",
      label: "二維方向",
      subtitle: "先算下一格 (nr, nc)，確認沒出界、沒撞牆才搬過去。",
      render: () => <Scene4GridDir />,
    },
    {
      id: "lg-5",
      label: "前綴和",
      subtitle: "先算一次累積和，之後算任何一段都只要減一次。",
      render: () => <Scene5Prefix />,
    },
    {
      id: "lg-6",
      label: "停頓練習",
      subtitle: "b = a 之後改 b[0] = 99，a[0] 會跟著變嗎？",
      render: () => <Scene6AliasQuiz />,
    },
    {
      id: "lg-7",
      label: "收尾",
      subtitle: "每次操作 list 前，都先在腦中看這一眼。",
      render: () => (
        <FilmTakeawayCard
          line="改陣列之前，先盯住索引停在哪、有沒有指到同一格。"
          sub="列表、二維陣列與索引操作 · 完"
        />
      ),
    },
  ];
}
