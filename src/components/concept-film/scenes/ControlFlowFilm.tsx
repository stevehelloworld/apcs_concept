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

function pyFloorDiv(a: number, b: number): number {
  return Math.floor(a / b);
}

function pyMod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

/* Scene 1: Opening guess — -7 // 3 */
function Scene1GuessFloor() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;
  const xFor = (v: number) => 90 + ((v + 4) / 5) * 620;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="font-code text-2xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight">
        -7 // 3 = <span className={revealed ? "text-[#1E5F4B]" : "text-[#B43B2B]"}>{revealed ? "-3" : "?"}</span>
      </div>

      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="負數地板除法數線圖">
        <line x1="50" y1="155" x2="750" y2="155" stroke={P.ink} strokeWidth="3" />
        {[-4, -3, -2, -1, 0, 1].map((t) => (
          <g key={t}>
            <line x1={xFor(t)} y1="143" x2={xFor(t)} y2="167" stroke={P.ink} strokeWidth="3" />
            <text x={xFor(t)} y="200" textAnchor="middle" fill={P.ink} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              {t}
            </text>
          </g>
        ))}

        {/* exact value -7/3 = -2.333 */}
        <circle cx={xFor(-7 / 3)} cy="155" r="11" fill={P.brick} stroke={P.paper} strokeWidth="3" />
        <text x={xFor(-7 / 3) + 18} y="128" textAnchor="start" fill={P.brick} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          -7 ÷ 3 ≈ -2.33
        </text>

        {!revealed && (
          <g opacity="0.6">
            <text x={xFor(-3)} y="78" textAnchor="middle" fill={P.muted} fontSize="20" fontWeight="700">往左？</text>
            <text x={xFor(-2)} y="78" textAnchor="middle" fill={P.muted} fontSize="20" fontWeight="700">往右？</text>
          </g>
        )}

        {revealed && (
          <g className="film-pop">
            {/* Arrow left to -3 */}
            <path
              d={`M ${xFor(-7 / 3) - 6} 140 Q ${(xFor(-7 / 3) + xFor(-3)) / 2} 66 ${xFor(-3) + 6} 138`}
              fill="none"
              stroke={P.forest}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <polygon points={`${xFor(-3)},147 ${xFor(-3) + 15},134 ${xFor(-3) - 1},130`} fill={P.forest} />
            <circle cx={xFor(-3)} cy="155" r="13" fill="none" stroke={P.forest} strokeWidth="4" />
            <text x={(xFor(-7 / 3) + xFor(-3)) / 2} y="62" textAnchor="middle" fill={P.forest} fontSize="22" fontWeight="900">
              往左掉到 -3
            </text>

            {/* Remainder check */}
            <rect x="210" y="220" width="380" height="44" rx="6" fill={P.paperSub} stroke={P.line} strokeWidth="2" />
            <text x="400" y="249" textAnchor="middle" fill={P.ink} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              (-3) × 3 + 2 = -7 → 餘數 2
            </text>
          </g>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "-2", label: "-2", isCorrect: false },
          { id: "-3", label: "-3", isCorrect: true },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "-3"
            ? "對，Python 永遠往數線左邊取整。"
            : "-2 是向零截斷，Python 會往左掉到 -3。"}
        </p>
      )}
    </div>
  );
}

/* Scene 2: Scrub floor division on number line */
function Scene2ScrubFloor() {
  const [a, setA] = useState(-7);
  const q = pyFloorDiv(a, 3);
  const r = pyMod(a, 3);
  const xFor = (v: number) => 70 + ((v + 12) / 24) * 660;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 300" className="w-full max-w-[820px] h-auto" role="img" aria-label="拖曳被除數觀察地板除法與餘數">
        <line x1="40" y1="165" x2="760" y2="165" stroke={P.ink} strokeWidth="3" />
        {/* Multiples of 3 */}
        {[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((m) => (
          <g key={m}>
            <line x1={xFor(m)} y1="148" x2={xFor(m)} y2="182" stroke={m === q * 3 ? P.forest : P.ink} strokeWidth={m === q * 3 ? 5 : 2.5} />
            <text
              x={xFor(m)}
              y="212"
              textAnchor="middle"
              fill={m === q * 3 ? P.forest : P.muted}
              fontSize="19"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {m}
            </text>
          </g>
        ))}

        {/* Remainder span */}
        <line x1={xFor(q * 3)} y1="165" x2={xFor(a)} y2="165" stroke={P.brick} strokeWidth="10" strokeLinecap="round" opacity="0.35" />
        <line x1={xFor(q * 3)} y1="125" x2={xFor(a)} y2="125" stroke={P.brick} strokeWidth="3" />
        {r > 0 && (
          <text
            x={(xFor(q * 3) + xFor(a)) / 2}
            y="112"
            textAnchor="middle"
            fill={P.brick}
            fontSize="19"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="800"
          >
            +{r}
          </text>
        )}

        {/* Anchor q*3 */}
        <circle cx={xFor(q * 3)} cy="165" r="9" fill={P.forest} />
        <text x={xFor(q * 3)} y="242" textAnchor="middle" fill={P.forest} fontSize="17" fontWeight="800">
          左邊倍數 {q * 3}
        </text>

        {/* Current a */}
        <circle cx={xFor(a)} cy="165" r="13" fill={P.brick} stroke={P.paper} strokeWidth="3" />
        <text x={xFor(a)} y="80" textAnchor="middle" fill={P.ink} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          a = {a}
        </text>

        {/* Live equation strip */}
        <rect x="90" y="254" width="620" height="40" rx="6" fill={P.paperSub} stroke={P.line} strokeWidth="1.5" />
        <text x="400" y="281" textAnchor="middle" fill={P.ink} fontSize="21" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          {a} // 3 = {q}    |    {a} % 3 = {r}    |    ({q})×3 + {r} = {q * 3 + r}
        </text>
      </svg>

      <FilmScrubber label="被除數 a" value={a} min={-12} max={12} onChange={setA} />
    </div>
  );
}

/* Scene 3: Short-circuit gates */
function Scene3ShortCircuit() {
  const [op, setOp] = useState<"and" | "or">("and");
  const [leftTrue, setLeftTrue] = useState(false);

  const stops = (op === "and" && !leftTrue) || (op === "or" && leftTrue);
  const result = op === "and" ? leftTrue : !leftTrue;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setOp("and")}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            op === "and" ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          and 閘門
        </button>
        <button
          type="button"
          onClick={() => setOp("or")}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            op === "or" ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]" : "border-[#1C1917]/25 bg-[#FAF7F2] text-[#1C1917]"
          }`}
        >
          or 閘門
        </button>
        <button
          type="button"
          onClick={() => setLeftTrue((v) => !v)}
          className={`rounded border-2 px-4 py-1.5 font-code text-sm font-extrabold ${
            leftTrue ? "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]" : "border-[#B43B2B] bg-[#B43B2B] text-[#FAF7F2]"
          }`}
        >
          左邊：{leftTrue ? "True" : "False"}（點我切）
        </button>
      </div>

      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="邏輯短路閘門圖">
        {/* Entry wire */}
        <line x1="40" y1="130" x2="150" y2="130" stroke={P.ink} strokeWidth="5" />
        {/* Left Gate */}
        <rect x="150" y="75" width="180" height="110" rx="10" fill={leftTrue ? P.forestSoft : P.brickSoft} stroke={leftTrue ? P.forest : P.brick} strokeWidth="4" />
        <text x="240" y="122" textAnchor="middle" fill={P.ink} fontSize="22" fontWeight="800">
          左邊條件
        </text>
        <text x="240" y="158" textAnchor="middle" fill={leftTrue ? P.forest : P.brick} fontSize="28" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {leftTrue ? "True" : "False"}
        </text>

        {/* Middle wire (active or cut!) */}
        {stops ? (
          <g>
            <line x1="330" y1="130" x2="400" y2="130" stroke={P.brick} strokeWidth="4" strokeDasharray="8 6" />
            <line x1="395" y1="100" x2="415" y2="160" stroke={P.brick} strokeWidth="5" />
            <line x1="415" y1="100" x2="395" y2="160" stroke={P.brick} strokeWidth="5" />
            <text x="405" y="82" textAnchor="middle" fill={P.brick} fontSize="22" fontWeight="900">
              立刻停手！
            </text>
          </g>
        ) : (
          <g>
            <line x1="330" y1="130" x2="460" y2="130" stroke={P.forest} strokeWidth="6" />
            <polygon points="468,130 450,118 450,142" fill={P.forest} />
            <text x="398" y="108" textAnchor="middle" fill={P.forest} fontSize="19" fontWeight="800">
              繼續往右
            </text>
          </g>
        )}

        {/* Right Gate bump() */}
        <rect
          x="470"
          y="75"
          width="190"
          height="110"
          rx="10"
          fill={stops ? P.paperSub : P.forestSoft}
          stroke={stops ? P.line : P.forest}
          strokeWidth="4"
          strokeDasharray={stops ? "8 6" : undefined}
        />
        <text x="565" y="122" textAnchor="middle" fill={stops ? P.muted : P.ink} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          bump()
        </text>
        <text x="565" y="158" textAnchor="middle" fill={stops ? P.muted : P.forest} fontSize="22" fontWeight="800">
          {stops ? "被跳過" : "有執行"}
        </text>

        {/* Result counter */}
        <rect x="680" y="92" width="90" height="76" rx="8" fill={P.paperSub} stroke={P.ink} strokeWidth="3" />
        <text x="725" y="120" textAnchor="middle" fill={P.muted} fontSize="15" fontWeight="700">calls</text>
        <text x="725" y="154" textAnchor="middle" fill={stops ? P.brick : P.forest} fontSize="34" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          {stops ? "0" : "1"}
        </text>

        {/* Expression label */}
        <text x="400" y="242" textAnchor="middle" fill={P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          {String(leftTrue)} {op} bump()  →  {stops ? "不用算右邊就決定結果" : `結果靠右邊 (${result ? "等 True" : "等 False"})`}
        </text>
      </svg>
    </div>
  );
}

/* Scene 4: Score masking Q17 */
function Scene4Masking() {
  const [score, setScore] = useState(75);
  const [fixed, setFixed] = useState(false);

  // Wrong order: >80 A, >60 D (masks 70..79), >70 C, else F
  // Fixed order: >=80 A, >=70 C, >=60 D, else F
  const wrongLabel = score > 80 ? "A" : score > 60 ? "D（攔截！）" : score > 70 ? "C" : "F";
  const rightLabel = score >= 80 ? "A" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const isBug = score === 60 || (score >= 70 && score <= 80);

  const xFor = (v: number) => 60 + (v / 100) * 680;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => setFixed((f) => !f)}
        className={`rounded border-2 px-4 py-1.5 text-sm font-extrabold ui-transition ${
          fixed
            ? "border-[#1E5F4B] bg-[#1E5F4B] text-[#FAF7F2]"
            : "border-[#B43B2B] bg-[#FAF7F2] text-[#B43B2B] hover:bg-[#B43B2B] hover:text-[#FAF7F2]"
        }`}
      >
        {fixed ? "目前：正確順序（≥80 → ≥70 → ≥60）" : "點我對調順序看看"}
      </button>

      <svg viewBox="0 0 800 280" className="w-full max-w-[820px] h-auto" role="img" aria-label="elif 區間遮蔽數線圖">
        {/* Background bar 0..100 */}
        <rect x={xFor(0)} y="110" width={xFor(100) - xFor(0)} height="64" rx="6" fill={P.paperSub} stroke={P.ink} strokeWidth="2.5" />

        {!fixed ? (
          <>
            {/* Wrong: F [0..60] */}
            <rect x={xFor(0)} y="110" width={xFor(60) - xFor(0)} height="64" fill="rgba(28,25,23,0.06)" />
            <text x={xFor(30)} y="150" textAnchor="middle" fill={P.muted} fontSize="24" fontWeight="900">F</text>
            {/* Wrong: >60 swallows 61..80 */}
            <rect x={xFor(60)} y="110" width={xFor(80) - xFor(60)} height="64" fill={P.brickSoft} stroke={P.brick} strokeWidth="3" />
            <text x={xFor(70)} y="148" textAnchor="middle" fill={P.brick} fontSize="16" fontWeight="900">D 吞掉 61–80</text>
            {/* Ghost C underneath */}
            <rect x={xFor(75) - 74} y="186" width="148" height="28" rx="5" fill={P.paper} stroke={P.muted} strokeWidth="1.8" strokeDasharray="5 4" />
            <text x={xFor(75)} y="205" textAnchor="middle" fill={P.muted} fontSize="13.5" fontWeight="700">elif s&gt;70 被擋死</text>
            {/* A */}
            <rect x={xFor(80)} y="110" width={xFor(100) - xFor(80)} height="64" fill={P.forestSoft} />
            <text x={xFor(90)} y="150" textAnchor="middle" fill={P.forest} fontSize="24" fontWeight="900">A</text>
          </>
        ) : (
          <>
            <rect x={xFor(0)} y="110" width={xFor(60) - xFor(0)} height="64" fill="rgba(28,25,23,0.06)" />
            <text x={xFor(30)} y="150" textAnchor="middle" fill={P.muted} fontSize="24" fontWeight="900">F</text>
            <rect x={xFor(60)} y="110" width={xFor(70) - xFor(60)} height="64" fill="rgba(180,59,43,0.08)" stroke={P.line} strokeWidth="2" />
            <text x={xFor(65)} y="150" textAnchor="middle" fill={P.ink} fontSize="24" fontWeight="900">D</text>
            <rect x={xFor(70)} y="110" width={xFor(80) - xFor(70)} height="64" fill={P.forestSoft} stroke={P.forest} strokeWidth="2.5" />
            <text x={xFor(75)} y="150" textAnchor="middle" fill={P.forest} fontSize="24" fontWeight="900">C</text>
            <rect x={xFor(80)} y="110" width={xFor(100) - xFor(80)} height="64" fill="rgba(30,95,75,0.22)" />
            <text x={xFor(90)} y="150" textAnchor="middle" fill={P.forest} fontSize="24" fontWeight="900">A</text>
          </>
        )}

        {/* Ticks */}
        {[0, 60, 70, 80, 100].map((v) => (
          <text key={v} x={xFor(v)} y="96" textAnchor="middle" fill={P.muted} fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            {v}
          </text>
        ))}

        {/* Score pin */}
        <line x1={xFor(score)} y1="100" x2={xFor(score)} y2="182" stroke={P.ink} strokeWidth="4" />
        <circle cx={xFor(score)} cy="100" r="8" fill={isBug && !fixed ? P.brick : P.forest} />

        {/* Result readout */}
        <text x="400" y="254" textAnchor="middle" fill={!fixed && isBug ? P.brick : P.forest} fontSize="24" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          s = {score} → {!fixed ? wrongLabel : `${rightLabel}（正確分層）`}
        </text>
      </svg>

      <FilmScrubber label="分數 s" value={score} min={0} max={100} onChange={setScore} />
    </div>
  );
}

/* Scene 5: if/if vs if/elif on [80, 90, 100] */
function Scene5ElifBug() {
  const arr = [80, 90, 100];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  useAutoStep(playing, step, 3, 1100, setStep, setPlaying);

  // Wrong (elif): M=-1, N=101
  let wM = -1;
  let wN = 101;
  // Right (if/if):
  let rM = -1;
  let rN = 101;
  for (let i = 0; i < step; i += 1) {
    const x = arr[i];
    if (x > wM) wM = x;
    else if (x < wN) wN = x;
    if (x > rM) rM = x;
    if (x < rN) rN = x;
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 300" className="w-full max-w-[820px] h-auto" role="img" aria-label="if-elif 漏掉最小值更新對照">
        {/* Sequence strip */}
        <text x="400" y="38" textAnchor="middle" fill={P.muted} fontSize="18" fontWeight="700">
          依序讀入陣列 [80, 90, 100]
        </text>
        {arr.map((v, i) => {
          const active = i === step - 1;
          const seen = i < step;
          return (
            <g key={v}>
              <rect
                x={220 + i * 130}
                y="55"
                width="100"
                height="58"
                rx="8"
                fill={active ? P.ink : seen ? P.paperSub : P.paper}
                stroke={active ? P.ink : P.line}
                strokeWidth="3"
              />
              <text
                x={270 + i * 130}
                y="93"
                textAnchor="middle"
                fill={active ? P.paper : P.ink}
                fontSize="26"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="900"
              >
                {v}
              </text>
            </g>
          );
        })}

        {/* Wrong box: if / elif */}
        <rect x="60" y="148" width="320" height="130" rx="10" fill={P.brickSoft} stroke={P.brick} strokeWidth="3.5" />
        <text x="220" y="182" textAnchor="middle" fill={P.brick} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          if ... elif ...
        </text>
        <text x="145" y="232" textAnchor="middle" fill={P.ink} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          M={wM}
        </text>
        <text x="295" y="232" textAnchor="middle" fill={P.brick} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          N={wN}
        </text>
        <text x="220" y="264" textAnchor="middle" fill={P.brick} fontSize="16" fontWeight="700">
          {step >= 1 ? "M 更新了，N 被直接跳過！" : "準備開始"}
        </text>

        {/* Right box: if / if */}
        <rect x="420" y="148" width="320" height="130" rx="10" fill={P.forestSoft} stroke={P.forest} strokeWidth="3.5" />
        <text x="580" y="182" textAnchor="middle" fill={P.forest} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          if ... if ...
        </text>
        <text x="505" y="232" textAnchor="middle" fill={P.ink} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          M={rM}
        </text>
        <text x="655" y="232" textAnchor="middle" fill={P.forest} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          N={rN}
        </text>
        <text x="580" y="264" textAnchor="middle" fill={P.forest} fontSize="16" fontWeight="700">
          {step >= 1 ? "兩道門都檢查，N 拿到 80" : "準備開始"}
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
        label="讀入第"
      />
    </div>
  );
}

/* Scene 6: Dead code after while (Q27) */
function Scene6DeadCode() {
  const [startA, setStartA] = useState(2);
  let afterWhile = startA;
  let loops = 0;
  while (afterWhile < 10) {
    afterWhile += 5;
    loops += 1;
  }
  const afterIf1 = afterWhile < 12 ? afterWhile + 2 : afterWhile;
  const xFor = (v: number) => 60 + ((v + 10) / 30) * 680;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 290" className="w-full max-w-[820px] h-auto" role="img" aria-label="while 迴圈後區間推進與死碼">
        {/* Dead zone band < 11 */}
        <rect x={xFor(-10)} y="76" width={xFor(11) - xFor(-10)} height="130" fill="rgba(180,59,43,0.08)" />
        <line x1={xFor(11)} y1="70" x2={xFor(11)} y2="215" stroke={P.brick} strokeWidth="3" strokeDasharray="6 5" />
        <text x={xFor(11) - 10} y="62" textAnchor="end" fill={P.brick} fontSize="17" fontWeight="900">
          if a &lt; 11（死碼門）
        </text>

        {/* Main line */}
        <line x1={xFor(-10)} y1="150" x2={xFor(20)} y2="150" stroke={P.ink} strokeWidth="3" />
        {[-10, 0, 10, 11, 12, 15, 20].map((v) => (
          <g key={v}>
            <line x1={xFor(v)} y1="142" x2={xFor(v)} y2="158" stroke={P.ink} strokeWidth="2" />
            <text x={xFor(v)} y="232" textAnchor="middle" fill={P.muted} fontSize="15" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              {v}
            </text>
          </g>
        ))}

        {/* Jump from start -> afterWhile */}
        {loops > 0 && (
          <path
            d={`M ${xFor(startA)} 140 Q ${(xFor(startA) + xFor(afterWhile)) / 2} 85 ${xFor(afterWhile)} 140`}
            fill="none"
            stroke={P.forest}
            strokeWidth="3.5"
          />
        )}
        {/* Jump from afterWhile -> afterIf1 */}
        {afterIf1 !== afterWhile && (
          <path
            d={`M ${xFor(afterWhile)} 158 Q ${(xFor(afterWhile) + xFor(afterIf1)) / 2} 205 ${xFor(afterIf1)} 158`}
            fill="none"
            stroke={P.ink}
            strokeWidth="3.5"
          />
        )}

        <circle cx={xFor(startA)} cy="150" r="8" fill={P.muted} />
        <circle cx={xFor(afterWhile)} cy="150" r="9" fill={P.forest} />
        <circle cx={xFor(afterIf1)} cy="150" r="12" fill={P.ink} stroke={P.paper} strokeWidth="3" />

        <text x="400" y="272" textAnchor="middle" fill={P.ink} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="800">
          出發 {startA} → while 後 {afterWhile} → 加完變 {afterIf1}（一定 ≥ 12）
        </text>
      </svg>

      <FilmScrubber label="起始 a" value={startA} min={-10} max={20} onChange={setStartA} />
    </div>
  );
}

/* Scene 7: Pause quiz */
function Scene7Quiz() {
  const [picked, setPicked] = useState<string | null>(null);
  const revealed = picked !== null;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <svg viewBox="0 0 800 250" className="w-full max-w-[820px] h-auto" role="img" aria-label="停頓練習：if-elif 最大最小值">
        <rect x="110" y="28" width="580" height="128" rx="10" fill={P.paperSub} stroke={P.line} strokeWidth="2.5" />
        <text x="150" y="68" fill={P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="700">
          M, N = -1, 101   # 資料 [50, 60, 70]
        </text>
        <text x="150" y="102" fill={P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="700">
          if x &gt; M: M = x
        </text>
        <text x="150" y="136" fill={revealed ? P.brick : P.ink} fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="900">
          elif x &lt; N: N = x
        </text>

        {revealed && (
          <g className="film-pop">
            <rect x="175" y="176" width="210" height="58" rx="8" fill={P.forestSoft} stroke={P.forest} strokeWidth="3" />
            <text x="280" y="213" textAnchor="middle" fill={P.forest} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              M = 70 ✓
            </text>
            <rect x="415" y="176" width="210" height="58" rx="8" fill={P.brickSoft} stroke={P.brick} strokeWidth="3" />
            <text x="520" y="213" textAnchor="middle" fill={P.brick} fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="900">
              N = 101 ✗
            </text>
          </g>
        )}
      </svg>

      <FilmChoiceRow
        picked={picked}
        onPick={setPicked}
        options={[
          { id: "M", label: "只有 M 錯", isCorrect: false },
          { id: "N", label: "只有 N 錯", isCorrect: true },
          { id: "both", label: "兩個都錯", isCorrect: false },
        ]}
      />
      {revealed && (
        <p className="text-sm font-bold text-[#1E5F4B]">
          {picked === "N"
            ? "對，每一筆都先進了 if，elif 一次都沒走到。"
            : "M 順利更新成 70；卡死在 101 的是 N。"}
        </p>
      )}
    </div>
  );
}

export function buildControlFlowScenes(): FilmSceneDef[] {
  return [
    {
      id: "cf-1",
      label: "開場猜題",
      subtitle: "猜一下，-7 // 3 會掉到 -2 還是 -3？",
      render: () => <Scene1GuessFloor />,
    },
    {
      id: "cf-2",
      label: "地板除法",
      subtitle: "拖曳 a，看商數怎麼永遠貼向左邊最近的 3 倍數。",
      render: () => <Scene2ScrubFloor />,
    },
    {
      id: "cf-3",
      label: "邏輯短路",
      subtitle: "只要左邊已經決定勝負，右邊的函式根本不會跑。",
      render: () => <Scene3ShortCircuit />,
    },
    {
      id: "cf-4",
      label: "區間遮蔽",
      subtitle: "寬條件寫在上面，底下的 elif 就整排變死路。",
      render: () => <Scene4Masking />,
    },
    {
      id: "cf-5",
      label: "elif 陷阱",
      subtitle: "兩件事可能同時成立，就別把它們塞進 if-elif。",
      render: () => <Scene5ElifBug />,
    },
    {
      id: "cf-6",
      label: "死碼區間",
      subtitle: "不管從哪個數字出發，離開迴圈後再加 2，一定進不去 a < 11。",
      render: () => <Scene6DeadCode />,
    },
    {
      id: "cf-7",
      label: "停頓練習",
      subtitle: "換一組 [50, 60, 70]，哪個變數最後會出錯？",
      render: () => <Scene7Quiz />,
    },
    {
      id: "cf-8",
      label: "收尾",
      subtitle: "記住這一句，做完後面的題目就穩了。",
      render: () => (
        <FilmTakeawayCard
          line="電腦由上往下看，撞進第一個對的門就不再回頭。"
          sub="條件判斷與控制流 · 完"
        />
      ),
    },
  ];
}
