export type RecursionScenarioId = "fib" | "order" | "binary" | "mutual";

export type OrderVariant = "pre" | "post" | "both";

export type TreeNodeStatus =
  | "active"
  | "waiting"
  | "done"
  | "base"
  | "cache_hit";

export interface RecursionTreeNode {
  id: string;
  parentId: string | null;
  label: string;
  depth: number;
  x: number; // normalized 0..1 computed across full tree
  status: TreeNodeStatus;
  returnVal?: string | number;
  isDuplicate?: boolean;
}

export interface CallFrame {
  nodeId: string;
  label: string;
  phase: "去程" | "觸底" | "回程" | "命中快取";
  localInfo: string;
}

export interface RecursionStep {
  line: number;
  activeNodeId: string | null;
  nodes: RecursionTreeNode[];
  stack: CallFrame[];
  output: string[];
  memo?: Record<string, number>;
  callCount: number;
  maxDepth: number;
  cacheHits: number;
  vars: Record<string, string | number>;
  note: string;
}

export interface RecursionCompareCard {
  heading: string;
  badge: string;
  tone: "good" | "bad" | "accent" | "neutral";
  lines: string[];
}

export interface RecursionScenarioMeta {
  id: RecursionScenarioId;
  name: string;
  enName: string;
  accentHex: string;
  badgeTextColor: string;
  bigIdea: string;
  plainPoints: string[];
  compareTitle: string;
  compareCards: [RecursionCompareCard, RecursionCompareCard];
  memoryRule: string;
  defaultN: number;
  nChoices: number[];
  getCode: (opts: { memo?: boolean; orderVariant?: OrderVariant }) => string;
}

export interface RecursionQuiz {
  id: string;
  prompt: string;
  code: string;
  options: Array<{ key: "A" | "B" | "C" | "D"; text: string }>;
  answer: "A" | "B" | "C" | "D";
  explanation: string;
  targetScenario: RecursionScenarioId;
}

export const RECURSION_SCENARIOS: RecursionScenarioMeta[] = [
  {
    id: "fib",
    name: "費氏呼叫樹",
    enName: "Fibonacci Call Tree",
    accentHex: "#E21D2D",
    badgeTextColor: "#FFFFFF",
    bigIdea:
      "每呼叫一次 fib(n) 就會拆出左、右兩個分支，樹狀圖會隨 n 指數膨脹；加上記憶化 memo 就能把重複算過的子問題一秒撈回來！",
    plainPoints: [
      "**沒有記憶化時**：算出 `fib(5)` 共需要呼叫 **15 次**函式，其中 `fib(3)` 重算 2 次、`fib(2)` 重算 3 次。",
      "**呼叫次數遞迴式**：`C(n) = C(n-1) + C(n-2) + 1`（別忘記加自己這次呼叫的 `+ 1`！）。",
      "**加上記憶化 `memo`**：第一次算出結果就存進字典，下次再遇到直接 `命中快取 (HIT)` 回傳，`fib(5)` 降為只需 **9 次**。",
    ],
    compareTitle: "一般遞迴 vs 記憶化快取（以 fib(5) 為例）",
    compareCards: [
      {
        heading: "一般遞迴：子樹重複長滿",
        badge: "共 15 次呼叫・O(2^n)",
        tone: "bad",
        lines: [
          "fib(5) → fib(4) + fib(3)",
          "左邊算完 fib(3) 後沒有存檔",
          "右邊遇到 fib(3) 只好重頭整棵再展開一次",
          "重複呼叫次數隨 n 呈指數爆炸",
        ],
      },
      {
        heading: "記憶化 Memo：查表瞬間剪枝",
        badge: "共 9 次呼叫・2 次 HIT",
        tone: "good",
        lines: [
          "算出 memo[2]=1, memo[3]=2 立刻存表",
          "右分支遇到 fib(3) → if 3 in memo: 成立",
          "不往下展開子樹，直接回傳快取結果",
          "每個子問題最多只展開一次 → O(n)",
        ],
      },
    ],
    memoryRule:
      "求費氏遞迴共呼叫幾次，口訣是「左邊次數 + 右邊次數 + 自己這 1 次」；記住 fib(5) 共 15 次、fib(4) 共 9 次。",
    defaultN: 5,
    nChoices: [3, 4, 5, 6],
    getCode: ({ memo }) =>
      memo
        ? [
            "memo = {}",
            "def fib(n):",
            "    if n in memo:",
            "        return memo[n]",
            "    if n <= 1:",
            "        return n",
            "    memo[n] = fib(n - 1) + fib(n - 2)",
            "    return memo[n]",
          ].join("\n")
        : [
            "def fib(n):",
            "    if n <= 1:",
            "        return n",
            "    a = fib(n - 1)",
            "    b = fib(n - 2)",
            "    return a + b",
          ].join("\n"),
  },
  {
    id: "order",
    name: "前序 vs 後序",
    enName: "Pre-order vs Post-order",
    accentHex: "#1E5BFF",
    badgeTextColor: "#FFFFFF",
    bigIdea:
      "遞迴其實分成兩段旅程：「去程」往底部鑽、「回程」從堆疊彈回。print 放在呼叫前就在去程印出，放在呼叫後就在回程倒著印出！",
    plainPoints: [
      "**去程印出（前序 Pre-order）**：`print(n)` 寫在 `show(n - 1)` 前面，進函式立刻印，結果由大到小（`4 3 2 1`）。",
      "**回程印出（後序 Post-order）**：`print(n)` 寫在 `show(n - 1)` 後面，先全部壓進 Call Stack 等觸底才依 LIFO 印出（`1 2 3 4`）。",
      "**前後都放（鏡像）**：會在去程印一次、回程再印一次，變成對稱序列（`4 3 2 1 1 2 3 4`）。",
    ],
    compareTitle: "同一棵直線呼叫鏈：print 位置對調，輸出完全顛倒",
    compareCards: [
      {
        heading: "去程先印（呼叫前 print）",
        badge: "輸出 4 3 2 1",
        tone: "accent",
        lines: [
          "print(n)      # 先印再鑽下去",
          "show(n - 1)",
          "去程依序印 4 → 3 → 2 → 1",
          "回程什麼都不做直接結束",
        ],
      },
      {
        heading: "回程才印（呼叫後 print）",
        badge: "輸出 1 2 3 4",
        tone: "good",
        lines: [
          "show(n - 1)   # 先壓進 Stack 等待",
          "print(n)      # 等下一層回傳才印",
          "觸底 n=0 回傳後開始彈堆疊",
          "最晚壓入的 n=1 最先印：1 → 2 → 3 → 4",
        ],
      },
    ],
    memoryRule:
      "看到遞迴配 print 題先畫一條分界線：遞迴呼叫之前的程式碼屬「去程」，呼叫之後全部塞進堆疊等「回程」執行！",
    defaultN: 4,
    nChoices: [3, 4, 5],
    getCode: ({ orderVariant = "post" }) => {
      if (orderVariant === "pre") {
        return [
          "def show(n):",
          "    if n == 0:",
          "        return",
          '    print(n, end=" ")',
          "    show(n - 1)",
        ].join("\n");
      }
      if (orderVariant === "both") {
        return [
          "def show(n):",
          "    if n == 0:",
          "        return",
          '    print(n, end=" ")',
          "    show(n - 1)",
          '    print(n, end=" ")',
        ].join("\n");
      }
      return [
        "def show(n):",
        "    if n == 0:",
        "        return",
        "    show(n - 1)",
        '    print(n, end=" ")',
      ].join("\n");
    },
  },
  {
    id: "binary",
    name: "十進位轉二進位",
    enName: "Decimal to Binary",
    accentHex: "#22B14C",
    badgeTextColor: "#FFFFFF",
    bigIdea:
      "手算短除法由下往上寫餘數，遞迴正是用 Call Stack 幫你暫存每次的餘數 `n % 2`，等 `n // 2` 觸底回傳時由高位到低位依序印出！",
    plainPoints: [
      "去程不斷把 `n` 除以 2（`conv(n // 2)`），把暫停的 `print(n % 2)` 一層層壓在堆疊裡。",
      "當 `n == 0` 觸底回傳後，**最深層（最高位）最先解凍印出**。",
      "以 `13` 為例：去程算出的餘數是 `1, 0, 1, 1`，經堆疊反轉回程印出正是 `1101`。",
    ],
    compareTitle: "短除法順序 vs Call Stack 解凍順序",
    compareCards: [
      {
        heading: "去程壓入堆疊（由低位算起）",
        badge: "Push 次序",
        tone: "neutral",
        lines: [
          "conv(13) 等 13%2=1 → 呼叫 conv(6)",
          "conv(6)  等  6%2=0 → 呼叫 conv(3)",
          "conv(3)  等  3%2=1 → 呼叫 conv(1)",
          "conv(1)  等  1%2=1 → 呼叫 conv(0) 觸底",
        ],
      },
      {
        heading: "回程彈出印出（最高位先印）",
        badge: "輸出 1101",
        tone: "good",
        lines: [
          "conv(0) return → 醒來 conv(1) 印 '1'",
          "conv(1) return → 醒來 conv(3) 印 '1'",
          "conv(3) return → 醒來 conv(6) 印 '0'",
          "conv(6) return → 醒來 conv(13) 印 '1'",
        ],
      },
    ],
    memoryRule:
      "只要「先遞迴 `n // 2`、後 `print(n % 2)`」，就是利用系統堆疊自動把短除法餘數反轉成標準二進位！",
    defaultN: 13,
    nChoices: [6, 10, 13, 19, 25],
    getCode: () =>
      [
        "def conv(n):",
        "    if n == 0:",
        "        return",
        "    conv(n // 2)",
        '    print(n % 2, end="")',
      ].join("\n"),
  },
  {
    id: "mutual",
    name: "互遞迴 Q8",
    enName: "Mutual Recursion (0915-Q8)",
    accentHex: "#FFC20E",
    badgeTextColor: "#0B1230",
    bigIdea:
      "APCS `0915-Q8` 經典題：`f1` 與 `f2` 互相呼叫，而且呼叫前後各印一次 `n`——就像搭電梯下去每層報一次門牌，觸底折返每層再報一次！",
    plainPoints: [
      "`f1(n)` 先印 `n` → 呼叫 `f2(n + 2)` → 等回來後**再印一次 `n`**。",
      "`f2(n)` 先印 `n` → 若 `n <= 3` 才繼續叫 `f1(n - 1)` 並於回來後再印 `n`；若 `n > 3` 立刻觸底折返！",
      "呼叫 `f1(1)` 會一路疊到 `f1(1) → f2(3) → f1(2) → f2(4)`（觸底不再第二印），總輸出 **7 個數字**：`1 3 2 4 2 3 1`。",
    ],
    compareTitle: "去程 4 次呼叫＋觸底只印一次＝對稱 7 個數字",
    compareCards: [
      {
        heading: "容易漏掉：回程補印的 2, 3, 1",
        badge: "常見誤選 1 3 2 4",
        tone: "bad",
        lines: [
          "很多同學算到 f2(4) 觸底就停筆",
          "忘記 f1(2)、f2(3)、f1(1) 都還有最後一行",
          "f2(4) > 3 不進 if，所以 4 只會印 1 次！",
        ],
      },
      {
        heading: "Call Stack 完整折返流程",
        badge: "正解 1 3 2 4 2 3 1",
        tone: "good",
        lines: [
          "去程：1 → 3 → 2 → 4（f2(4) 觸底回傳）",
          "回 f1(2) 補印 2",
          "回 f2(3) 補印 3",
          "回 f1(1) 補印 1 → 合計 7 個數字",
        ],
      },
    ],
    memoryRule:
      "互遞迴題務必在草稿紙寫出「去程」與「回程」兩行，特別注意觸底那層沒進 `if` 就只印 1 次，其餘每層對稱補印！",
    defaultN: 1,
    nChoices: [1, 2, 3],
    getCode: () =>
      [
        "def f1(n):",
        '    print(n, end=" ")',
        "    f2(n + 2)",
        '    print(n, end=" ")',
        "",
        "def f2(n):",
        '    print(n, end=" ")',
        "    if n <= 3:",
        "        f1(n - 1)",
        '        print(n, end=" ")',
      ].join("\n"),
  },
];

export const RECURSION_SCENARIO_MAP: Record<
  RecursionScenarioId,
  RecursionScenarioMeta
> = {
  fib: RECURSION_SCENARIOS[0],
  order: RECURSION_SCENARIOS[1],
  binary: RECURSION_SCENARIOS[2],
  mutual: RECURSION_SCENARIOS[3],
};

export const RECURSION_QUIZZES: RecursionQuiz[] = [
  {
    id: "rq-fib-calls",
    prompt: "執行右側未加記憶化的 fib(5)（含最外層首次呼叫），總共會呼叫幾次 fib 函式？",
    code: [
      "def fib(n):",
      "    if n <= 1:",
      "        return n",
      "    return fib(n - 1) + fib(n - 2)",
      "print(fib(5))",
    ].join("\n"),
    options: [
      { key: "A", text: "5 次" },
      { key: "B", text: "9 次" },
      { key: "C", text: "15 次" },
      { key: "D", text: "31 次" },
    ],
    answer: "C",
    explanation:
      "套用呼叫次數公式 C(n) = C(n-1) + C(n-2) + 1（基底 C(0)=1, C(1)=1）：C(2)=3、C(3)=5、C(4)=9、C(5)=9 + 5 + 1 = 15 次！",
    targetScenario: "fib",
  },
  {
    id: "rq-postorder",
    prompt: "執行右側函式呼叫 show(4)，螢幕依序會印出什麼？",
    code: [
      "def show(n):",
      "    if n == 0:",
      "        return",
      "    show(n - 1)",
      '    print(n, end=" ")',
      "show(4)",
    ].join("\n"),
    options: [
      { key: "A", text: "4 3 2 1" },
      { key: "B", text: "1 2 3 4" },
      { key: "C", text: "0 1 2 3 4" },
      { key: "D", text: "4 3 2 1 0" },
    ],
    answer: "B",
    explanation:
      "print 寫在 show(n - 1) 之後，所以 n=4, 3, 2, 1 會先陸續壓進 Call Stack，直到 n==0 直接 return 後才於回程解凍印出：1 2 3 4。",
    targetScenario: "order",
  },
  {
    id: "rq-binary",
    prompt: "執行右側函式呼叫 conv(13)，螢幕會印出什麼結果？",
    code: [
      "def conv(n):",
      "    if n == 0:",
      "        return",
      "    conv(n // 2)",
      '    print(n % 2, end="")',
      "conv(13)",
    ].join("\n"),
    options: [
      { key: "A", text: "1011" },
      { key: "B", text: "1101" },
      { key: "C", text: "01101" },
      { key: "D", text: "1110" },
    ],
    answer: "B",
    explanation:
      "13 依序壓棧得到餘數 1(13%2), 0(6%2), 1(3%2), 1(1%2)；回程由最深層 conv(1) 開始印出，因此印出標準二進位 1101。",
    targetScenario: "binary",
  },
  {
    id: "rq-q11-zero",
    prompt: "（改編自 APCS 0915-Q11）同學誤把基底條件的回傳值寫成 return 0，執行 print(fun(4)) 會印出什麼？",
    code: [
      "def fun(n):",
      "    if n <= 1:",
      "        return 0   # 誤寫成 0",
      "    return n * fun(n - 1)",
      "print(fun(4))",
    ].join("\n"),
    options: [
      { key: "A", text: "24" },
      { key: "B", text: "10" },
      { key: "C", text: "0" },
      { key: "D", text: "發生 RecursionError" },
    ],
    answer: "C",
    explanation:
      "因為是乘法連乘 4 * 3 * 2 * fun(1)，只要觸底的 fun(1) 回傳 0，整條回程算式就會變成 4 * 3 * 2 * 0 = 0！階乘基底必須 return 1。",
    targetScenario: "mutual",
  },
];

interface RawTraceBuilderNode {
  id: string;
  parentId: string | null;
  children: string[];
  label: string;
  depth: number;
}

export function generateRecursionSteps(
  scenarioId: RecursionScenarioId,
  opts: { n?: number; memo?: boolean; orderVariant?: OrderVariant } = {}
): RecursionStep[] {
  const meta = RECURSION_SCENARIO_MAP[scenarioId];
  const n = opts.n ?? meta.defaultN;
  const useMemo = Boolean(opts.memo);
  const orderVariant: OrderVariant = opts.orderVariant ?? "post";

  const treeRegistry = new Map<string, RawTraceBuilderNode>();
  const rawSteps: Array<
    Omit<RecursionStep, "nodes"> & {
      nodeStates: Map<
        string,
        {
          id: string;
          parentId: string | null;
          label: string;
          depth: number;
          status: TreeNodeStatus;
          returnVal?: string | number;
          isDuplicate?: boolean;
        }
      >;
    }
  > = [];

  const liveStates = new Map<
    string,
    {
      id: string;
      parentId: string | null;
      label: string;
      depth: number;
      status: TreeNodeStatus;
      returnVal?: string | number;
      isDuplicate?: boolean;
    }
  >();

  let nextId = 1;
  let callCount = 0;
  let maxDepth = 0;
  let cacheHits = 0;
  const stack: CallFrame[] = [];
  const output: string[] = [];

  function cloneStates() {
    const m = new Map<
      string,
      {
        id: string;
        parentId: string | null;
        label: string;
        depth: number;
        status: TreeNodeStatus;
        returnVal?: string | number;
        isDuplicate?: boolean;
      }
    >();
    for (const [k, v] of liveStates.entries()) {
      m.set(k, { ...v });
    }
    return m;
  }

  function snapshot(
    line: number,
    activeNodeId: string | null,
    vars: Record<string, string | number>,
    note: string,
    memoMap?: Record<string, number>
  ) {
    rawSteps.push({
      line,
      activeNodeId,
      nodeStates: cloneStates(),
      stack: stack.map((f) => ({ ...f })),
      output: [...output],
      memo: memoMap ? { ...memoMap } : undefined,
      callCount,
      maxDepth,
      cacheHits,
      vars,
      note,
    });
  }

  function createNode(
    parentId: string | null,
    label: string,
    depth: number,
    isDuplicate?: boolean
  ): string {
    const id = `n${nextId++}`;
    treeRegistry.set(id, { id, parentId, children: [], label, depth });
    if (parentId && treeRegistry.has(parentId)) {
      treeRegistry.get(parentId)!.children.push(id);
    }
    liveStates.set(id, {
      id,
      parentId,
      label,
      depth,
      status: "active",
      isDuplicate,
    });
    callCount += 1;
    maxDepth = Math.max(maxDepth, depth + 1);
    return id;
  }

  // Scenario 1: Fibonacci
  if (scenarioId === "fib") {
    const clampedN = Math.max(2, Math.min(6, Math.trunc(n)));
    const seenArgs = new Set<number>();
    const memoTable: Record<string, number> = {};

    function runFib(val: number, parentId: string | null, depth: number): number {
      const isDup = !useMemo && seenArgs.has(val);
      const id = createNode(parentId, `fib(${val})`, depth, isDup);
      stack.push({
        nodeId: id,
        label: `fib(${val})`,
        phase: "去程",
        localInfo: `n = ${val}`,
      });

      if (useMemo) {
        snapshot(
          2,
          id,
          { n: val, 呼叫次: callCount },
          isDup
            ? `呼叫 fib(${val})。`
            : `進入 fib(${val})，先檢查 memo 快取是否已算過。`,
          memoTable
        );
        if (val in memoTable) {
          cacheHits += 1;
          const cached = memoTable[val];
          liveStates.get(id)!.status = "cache_hit";
          liveStates.get(id)!.returnVal = cached;
          stack[stack.length - 1].phase = "命中快取";
          stack[stack.length - 1].localInfo = `HIT memo[${val}]=${cached}`;
          snapshot(
            4,
            id,
            { n: val, cache_hit: cached, hits: cacheHits },
            `快取命中！memo[${val}] = ${cached} 直接回傳，整棵子樹免再重算。`,
            memoTable
          );
          stack.pop();
          return cached;
        }
        if (val <= 1) {
          liveStates.get(id)!.status = "base";
          liveStates.get(id)!.returnVal = val;
          stack[stack.length - 1].phase = "觸底";
          stack[stack.length - 1].localInfo = `return ${val}`;
          snapshot(
            6,
            id,
            { n: val, ret: val },
            `n = ${val} <= 1 觸底，直接回傳 ${val}。`,
            memoTable
          );
          stack.pop();
          return val;
        }
        liveStates.get(id)!.status = "waiting";
        stack[stack.length - 1].localInfo = `等 fib(${val - 1}) + fib(${val - 2})`;
        snapshot(
          7,
          id,
          { n: val },
          `fib(${val}) 尚未快取，暫停等待計算 fib(${val - 1}) + fib(${val - 2})。`,
          memoTable
        );
        const left = runFib(val - 1, id, depth + 1);
        const right = runFib(val - 2, id, depth + 1);
        const total = left + right;
        memoTable[val] = total;
        liveStates.get(id)!.status = "done";
        liveStates.get(id)!.returnVal = total;
        stack[stack.length - 1].phase = "回程";
        stack[stack.length - 1].localInfo = `memo[${val}] = ${total}`;
        snapshot(
          8,
          id,
          { n: val, left, right, saved: total },
          `算出 fib(${val}) = ${left} + ${right} = ${total}，存入 memo[${val}] 並回傳。`,
          memoTable
        );
        stack.pop();
        return total;
      }

      // Non-memoized fib
      snapshot(
        2,
        id,
        { n: val, 呼叫次: callCount },
        isDup
          ? `再次呼叫 fib(${val})（子問題重複展開！）。`
          : `進入 fib(${val})，檢查 n <= 1。`
      );
      if (val <= 1) {
        seenArgs.add(val);
        liveStates.get(id)!.status = "base";
        liveStates.get(id)!.returnVal = val;
        stack[stack.length - 1].phase = "觸底";
        stack[stack.length - 1].localInfo = `return ${val}`;
        snapshot(
          3,
          id,
          { n: val, ret: val },
          `n = ${val} 觸底（Base Case），回傳 ${val}。`
        );
        stack.pop();
        return val;
      }

      liveStates.get(id)!.status = "waiting";
      stack[stack.length - 1].localInfo = `等待 a = fib(${val - 1})`;
      snapshot(
        4,
        id,
        { n: val },
        `fib(${val}) 暫停在左呼叫，先展開計算 a = fib(${val - 1})。`
      );
      const a = runFib(val - 1, id, depth + 1);

      liveStates.get(id)!.status = "waiting";
      stack[stack.length - 1].phase = "去程";
      stack[stack.length - 1].localInfo = `a=${a}, 等 b=fib(${val - 2})`;
      snapshot(
        5,
        id,
        { n: val, a },
        `左分支算出 a = ${a}，接著展開右分支計算 b = fib(${val - 2})。`
      );
      const b = runFib(val - 2, id, depth + 1);

      const sum = a + b;
      seenArgs.add(val);
      liveStates.get(id)!.status = "done";
      liveStates.get(id)!.returnVal = sum;
      stack[stack.length - 1].phase = "回程";
      stack[stack.length - 1].localInfo = `${a} + ${b} = ${sum}`;
      snapshot(
        6,
        id,
        { n: val, a, b, ret: sum },
        `回程計算完成：fib(${val}) 回傳 a + b = ${a} + ${b} = ${sum}。`
      );
      stack.pop();
      return sum;
    }

    const ans = runFib(clampedN, null, 0);
    snapshot(
      useMemo ? 8 : 6,
      null,
      { ans, total_calls: callCount, cache_hits: cacheHits },
      `fib(${clampedN}) 執行結束，結果為 ${ans}，總呼叫 ${callCount} 次${
        useMemo ? `（快取命中 ${cacheHits} 次）` : ""
      }。`,
      useMemo ? memoTable : undefined
    );
  }

  // Scenario 2: Order (pre / post / both)
  if (scenarioId === "order") {
    const clampedN = Math.max(2, Math.min(5, Math.trunc(n)));

    function runOrder(val: number, parentId: string | null, depth: number) {
      const id = createNode(parentId, `show(${val})`, depth);
      stack.push({
        nodeId: id,
        label: `show(${val})`,
        phase: "去程",
        localInfo: `n = ${val}`,
      });
      snapshot(
        2,
        id,
        { n: val },
        `進入 show(${val})，檢查終止條件 n == 0。`
      );

      if (val === 0) {
        liveStates.get(id)!.status = "base";
        liveStates.get(id)!.returnVal = "return";
        stack[stack.length - 1].phase = "觸底";
        stack[stack.length - 1].localInfo = "觸底 return";
        snapshot(
          3,
          id,
          { n: 0 },
          `n == 0 觸底直接 return，開始依堆疊折返（回程）！`
        );
        stack.pop();
        return;
      }

      if (orderVariant === "pre" || orderVariant === "both") {
        output.push(String(val));
        snapshot(
          4,
          id,
          { n: val, output: output.join(" ") },
          `去程先印出 ${val}（目前輸出：${output.join(" ")}）。`
        );
      }

      liveStates.get(id)!.status = "waiting";
      stack[stack.length - 1].localInfo = `暫停等 show(${val - 1})`;
      const callLine = orderVariant === "post" ? 4 : 5;
      snapshot(
        callLine,
        id,
        { n: val },
        `暫停 show(${val}) 並壓進 Call Stack，進入下一層 show(${val - 1})。`
      );
      runOrder(val - 1, id, depth + 1);

      if (orderVariant === "post" || orderVariant === "both") {
        output.push(String(val));
        liveStates.get(id)!.status = "done";
        liveStates.get(id)!.returnVal = `印 ${val}`;
        stack[stack.length - 1].phase = "回程";
        stack[stack.length - 1].localInfo = `回程印 ${val}`;
        const postLine = orderVariant === "post" ? 5 : 6;
        snapshot(
          postLine,
          id,
          { n: val, output: output.join(" ") },
          `回到 show(${val})，回程補印出 ${val}！（目前輸出：${output.join(" ")}）`
        );
      } else {
        liveStates.get(id)!.status = "done";
        liveStates.get(id)!.returnVal = "ok";
        stack[stack.length - 1].phase = "回程";
        stack[stack.length - 1].localInfo = "回程結束";
        snapshot(
          5,
          id,
          { n: val, output: output.join(" ") },
          `回到 show(${val})，函式結束直接彈出堆疊。`
        );
      }
      stack.pop();
    }

    runOrder(clampedN, null, 0);
    snapshot(
      orderVariant === "both" ? 6 : 5,
      null,
      { output: output.join(" ") },
      `show(${clampedN}) 完成！最終輸出：${output.join(" ")}。`
    );
  }

  // Scenario 3: Decimal to Binary
  if (scenarioId === "binary") {
    const clampedN = Math.max(2, Math.min(31, Math.trunc(n)));

    function runBinary(val: number, parentId: string | null, depth: number) {
      const id = createNode(parentId, `conv(${val})`, depth);
      stack.push({
        nodeId: id,
        label: `conv(${val})`,
        phase: "去程",
        localInfo: `待印餘數 ${val % 2}`,
      });
      snapshot(
        2,
        id,
        { n: val, rem: val % 2 },
        `進入 conv(${val})，先檢查 n == 0。`
      );

      if (val === 0) {
        liveStates.get(id)!.status = "base";
        liveStates.get(id)!.returnVal = "return";
        stack[stack.length - 1].phase = "觸底";
        stack[stack.length - 1].localInfo = "觸底 return";
        snapshot(
          3,
          id,
          { n: 0 },
          `n == 0 觸底回傳！堆疊裡累積的餘數即將從最高位依序解凍印出。`
        );
        stack.pop();
        return;
      }

      liveStates.get(id)!.status = "waiting";
      stack[stack.length - 1].localInfo = `等 conv(${Math.floor(val / 2)}), 餘=${val % 2}`;
      snapshot(
        4,
        id,
        { n: val, next: Math.floor(val / 2), 記住餘數: val % 2 },
        `將 print(${val} % 2 = ${val % 2}) 留在堆疊，往下呼叫 conv(${Math.floor(val / 2)})。`
      );
      runBinary(Math.floor(val / 2), id, depth + 1);

      const bit = String(val % 2);
      output.push(bit);
      liveStates.get(id)!.status = "done";
      liveStates.get(id)!.returnVal = `印 ${bit}`;
      stack[stack.length - 1].phase = "回程";
      stack[stack.length - 1].localInfo = `印出 ${bit}`;
      snapshot(
        5,
        id,
        { n: val, 印出位元: bit, binary: output.join("") },
        `回程回到 conv(${val})，印出 ${val} % 2 = ${bit} → 目前二進位 "${output.join("")}"。`
      );
      stack.pop();
    }

    runBinary(clampedN, null, 0);
    snapshot(
      5,
      null,
      { decimal: clampedN, binary: output.join("") },
      `轉換完成！十進位 ${clampedN} 的二進位輸出為 ${output.join("")}。`
    );
  }

  // Scenario 4: Mutual Recursion APCS 0915-Q8
  if (scenarioId === "mutual") {
    const startN = Math.max(1, Math.min(3, Math.trunc(n)));

    function runF1(val: number, parentId: string | null, depth: number) {
      const id = createNode(parentId, `f1(${val})`, depth);
      stack.push({
        nodeId: id,
        label: `f1(${val})`,
        phase: "去程",
        localInfo: `n = ${val}`,
      });
      output.push(String(val));
      snapshot(
        2,
        id,
        { fn: "f1", n: val, output: output.join(" ") },
        `進入 f1(${val})：第一行先印出 ${val}（目前輸出：${output.join(" ")}）。`
      );

      liveStates.get(id)!.status = "waiting";
      stack[stack.length - 1].localInfo = `等 f2(${val + 2}), 待補印 ${val}`;
      snapshot(
        3,
        id,
        { fn: "f1", n: val },
        `f1(${val}) 呼叫 f2(${val + 2})，暫停等待回程再印 ${val}。`
      );
      runF2(val + 2, id, depth + 1);

      output.push(String(val));
      liveStates.get(id)!.status = "done";
      liveStates.get(id)!.returnVal = `補印 ${val}`;
      stack[stack.length - 1].phase = "回程";
      stack[stack.length - 1].localInfo = `補印 ${val}`;
      snapshot(
        4,
        id,
        { fn: "f1", n: val, output: output.join(" ") },
        `回到 f1(${val})，執行第 4 行補印出 ${val}！（目前輸出：${output.join(" ")}）`
      );
      stack.pop();
    }

    function runF2(val: number, parentId: string | null, depth: number) {
      const id = createNode(parentId, `f2(${val})`, depth);
      stack.push({
        nodeId: id,
        label: `f2(${val})`,
        phase: "去程",
        localInfo: `n = ${val}`,
      });
      output.push(String(val));
      snapshot(
        7,
        id,
        { fn: "f2", n: val, output: output.join(" ") },
        `進入 f2(${val})：先印出 ${val}（目前輸出：${output.join(" ")}）。`
      );

      if (val <= 3) {
        liveStates.get(id)!.status = "waiting";
        stack[stack.length - 1].localInfo = `等 f1(${val - 1}), 待補印 ${val}`;
        snapshot(
          9,
          id,
          { fn: "f2", n: val },
          `因為 ${val} <= 3 成立，進入 if 呼叫 f1(${val - 1})。`
        );
        runF1(val - 1, id, depth + 1);

        output.push(String(val));
        liveStates.get(id)!.status = "done";
        liveStates.get(id)!.returnVal = `補印 ${val}`;
        stack[stack.length - 1].phase = "回程";
        stack[stack.length - 1].localInfo = `補印 ${val}`;
        snapshot(
          10,
          id,
          { fn: "f2", n: val, output: output.join(" ") },
          `回到 f2(${val})，補印出 ${val}！（目前輸出：${output.join(" ")}）`
        );
      } else {
        liveStates.get(id)!.status = "base";
        liveStates.get(id)!.returnVal = "觸底";
        stack[stack.length - 1].phase = "觸底";
        stack[stack.length - 1].localInfo = `${val} > 3 觸底回傳`;
        snapshot(
          8,
          id,
          { fn: "f2", n: val, output: output.join(" ") },
          `${val} <= 3 不成立！不進 if，觸底回傳（這個 ${val} 只會印一次）。`
        );
      }
      stack.pop();
    }

    runF1(startN, null, 0);
    snapshot(
      4,
      null,
      { call_fn: `f1(${startN})`, output: output.join(" ") },
      `互遞迴全部結束！f1(${startN}) 總輸出：${output.join(" ")}。`
    );
  }

  // Assign deterministic horizontal positions across the complete tree
  const leaves: string[] = [];
  function collectLeaves(nodeId: string) {
    const reg = treeRegistry.get(nodeId);
    if (!reg) return;
    if (reg.children.length === 0) {
      leaves.push(nodeId);
      return;
    }
    for (const cid of reg.children) collectLeaves(cid);
  }
  const roots = Array.from(treeRegistry.values()).filter((n) => n.parentId === null);
  for (const r of roots) collectLeaves(r.id);

  const xById = new Map<string, number>();
  if (leaves.length <= 1) {
    for (const id of treeRegistry.keys()) xById.set(id, 0.5);
  } else {
    leaves.forEach((lid, idx) => {
      xById.set(lid, 0.08 + (idx / (leaves.length - 1)) * 0.84);
    });
    function computeParentX(nodeId: string): number {
      const cached = xById.get(nodeId);
      if (cached !== undefined) return cached;
      const reg = treeRegistry.get(nodeId)!;
      if (reg.children.length === 0) return 0.5;
      const avg =
        reg.children.reduce((acc, cid) => acc + computeParentX(cid), 0) /
        reg.children.length;
      xById.set(nodeId, avg);
      return avg;
    }
    for (const r of roots) computeParentX(r.id);
  }

  return rawSteps.map((rs) => ({
    line: rs.line,
    activeNodeId: rs.activeNodeId,
    nodes: Array.from(rs.nodeStates.values()).map((ns) => ({
      ...ns,
      x: xById.get(ns.id) ?? 0.5,
    })),
    stack: rs.stack,
    output: rs.output,
    memo: rs.memo,
    callCount: rs.callCount,
    maxDepth: rs.maxDepth,
    cacheHits: rs.cacheHits,
    vars: rs.vars,
    note: rs.note,
  }));
}
