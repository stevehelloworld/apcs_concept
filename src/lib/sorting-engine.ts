export type SortAlgoId =
  | "bubble"
  | "selection"
  | "insertion"
  | "merge"
  | "quick";

export interface SortItem {
  uid: number;
  value: number;
  dupTag?: string;
}

export interface SortStep {
  items: SortItem[];
  line: number;
  pass: number;
  comparing: number[];
  swapping: number[];
  pivotOrKey: number[];
  sorted: number[];
  range?: [number, number];
  pointers: Record<string, number>;
  auxLabel?: string;
  auxItems?: SortItem[];
  vars: Record<string, string | number>;
  note: string;
  comparisons: number;
  writes: number;
}

export interface SortPassSnapshot {
  label: string;
  arr: string;
  highlight: string;
}

export interface SortAlgoMeta {
  id: SortAlgoId;
  name: string;
  enName: string;
  accentHex: string;
  badgeTextColor: string;
  bestTime: string;
  avgTime: string;
  worstTime: string;
  space: string;
  stable: boolean;
  stableReason: string;
  apcsKeyCue: string;
  bigIdea: string;
  plainPoints: string[];
  memoryRule: string;
  passSnapshots: SortPassSnapshot[];
  code: string;
}

export interface SortPreset {
  key: string;
  label: string;
  hint: string;
  numbers: number[];
}

export interface SortMidpointQuiz {
  id: string;
  prompt: string;
  initialArr: number[];
  midArr: number[];
  passNote: string;
  answer: SortAlgoId;
  options: Array<{ id: SortAlgoId; label: string }>;
  explanation: string;
}

export const SORT_PRESETS: SortPreset[] = [
  {
    key: "classic",
    label: "經典課堂（SIM-19）",
    hint: "[29, 10, 14, 37, 13] — 對應題庫插入排序中期狀態題",
    numbers: [29, 10, 14, 37, 13],
  },
  {
    key: "nearly",
    label: "幾乎有序",
    hint: "[5, 10, 14, 13, 25, 30] — 看誰能提早收工",
    numbers: [5, 10, 14, 13, 25, 30],
  },
  {
    key: "reversed",
    label: "完全反序（最壞）",
    hint: "[40, 32, 24, 16, 10, 5] — 比較與搬移次數拉滿",
    numbers: [40, 32, 24, 16, 10, 5],
  },
  {
    key: "duplicates",
    label: "含重複值（看穩定性）",
    hint: "[14a, 14b, 8, 30, 22] — 穩定排序保留 14a→14b，選擇／快速排序會現場翻轉成 14b→14a",
    numbers: [14, 14, 8, 30, 22],
  },
];

export const SORT_ALGORITHMS: SortAlgoMeta[] = [
  {
    id: "bubble",
    name: "氣泡排序",
    enName: "Bubble Sort",
    accentHex: "#E21D2D",
    badgeTextColor: "#FFFFFF",
    bestTime: "O(n)（加 swapped 旗標）",
    avgTime: "O(n²)",
    worstTime: "O(n²)",
    space: "O(1)",
    stable: true,
    stableReason: "只有嚴格大於 `a[j] > a[j+1]` 才交換，相等時不跨過對方。",
    apcsKeyCue: "第 k 輪結束後，最右邊 k 個一定是全場最大的 k 個值（最大泡泡浮到最右）。",
    bigIdea: "相鄰兩個比大小，左大右小就交換；每一輪一定把當下最大值一路推到最右端。",
    plainPoints: [
      "每次只看**相鄰兩格** `a[j]` 與 `a[j+1]`，誰大就往右邊推過去。",
      "第 `i` 輪走完，右邊最後 `i+1` 格已經確定是最大值，下一輪縮短範圍 `n - 1 - i`。",
      "如果整輪巡下來完全沒交換（`swapped == False`），代表已經排好，**立刻 `break` 提早結束**。",
    ],
    memoryRule: "考「氣泡跑完 k 輪」時，先盯最右邊 k 格：一定是目前最大的 k 個數字按序排好。",
    passSnapshots: [
      { label: "初始陣列", arr: "[29, 10, 14, 37, 13]", highlight: "尚未開始交換" },
      { label: "第 1 輪後", arr: "[10, 14, 29, 13, 37]", highlight: "最大泡泡 37 浮到最右端" },
      { label: "第 2 輪後", arr: "[10, 14, 13, 29, 37]", highlight: "次大值 29 接在 37 左側歸位" },
      { label: "第 3 輪後", arr: "[10, 13, 14, 29, 37]", highlight: "右端 14, 29, 37 就位，提早完成" },
    ],
    code: [
      "def bubble_sort(a):",
      "    n = len(a)",
      "    for i in range(n - 1):",
      "        swapped = False",
      "        for j in range(n - 1 - i):",
      "            if a[j] > a[j + 1]:",
      "                a[j], a[j + 1] = a[j + 1], a[j]",
      "                swapped = True",
      "        if not swapped:",
      "            break",
    ].join("\n"),
  },
  {
    id: "selection",
    name: "選擇排序",
    enName: "Selection Sort",
    accentHex: "#1E5BFF",
    badgeTextColor: "#FFFFFF",
    bestTime: "O(n²)",
    avgTime: "O(n²)",
    worstTime: "O(n²)",
    space: "O(1)",
    stable: false,
    stableReason: "直接長距離交換 `a[i]` 與 `a[min_idx]`，可能把原本在前面的重複值跳換到後面。",
    apcsKeyCue: "第 k 輪結束後，最左邊 k 個是全場最小的 k 個最終值，且每輪最多只做 1 次交換。",
    bigIdea: "每一輪先在未排序區記下「最小值的位置 `min_idx`」，掃完一整圈才交換一次歸位。",
    plainPoints: [
      "前面 `0..i-1` 已經排好；第 `i` 輪只要從 `i..n-1` 挑出**全場最小**的那格。",
      "巡迴過程只更新指標 `min_idx = j` 不動陣列，**每輪最多交換 1 次**，搬動成本最低。",
      "就算陣列原本已經排好，還是得把剩下的全掃完，所以最佳／平均／最壞都是 `O(n²)`。",
    ],
    memoryRule: "考「選擇排序跑完 k 輪」，前 k 格已經是全場最小的前 k 名，不再被後面改變。",
    passSnapshots: [
      { label: "初始陣列", arr: "[29, 10, 14, 37, 13]", highlight: "從 index 0..4 找最小值" },
      { label: "第 1 輪後", arr: "[10, 29, 14, 37, 13]", highlight: "找到最小 10，與 index 0 的 29 互換" },
      { label: "第 2 輪後", arr: "[10, 13, 14, 37, 29]", highlight: "剩餘最小為 13，與 index 1 的 29 互換" },
      { label: "第 3 輪後", arr: "[10, 13, 14, 37, 29]", highlight: "14 已是 index 2..4 最小，本輪不交換" },
    ],
    code: [
      "def selection_sort(a):",
      "    n = len(a)",
      "    for i in range(n - 1):",
      "        min_idx = i",
      "        for j in range(i + 1, n):",
      "            if a[j] < a[min_idx]:",
      "                min_idx = j",
      "        if min_idx != i:",
      "            a[i], a[min_idx] = a[min_idx], a[i]",
    ].join("\n"),
  },
  {
    id: "insertion",
    name: "插入排序",
    enName: "Insertion Sort",
    accentHex: "#22B14C",
    badgeTextColor: "#FFFFFF",
    bestTime: "O(n)（已接近有序）",
    avgTime: "O(n²)",
    worstTime: "O(n²)",
    space: "O(1)",
    stable: true,
    stableReason: "條件是嚴格大於 `a[j] > key` 才往右移，遇到相等元素立刻停在它右邊。",
    apcsKeyCue: "第 k 輪（執行到 `i = k`）保證前 `k+1` 格局部有序，右側未輪到的元素完全不動！",
    bigIdea: "像整理手上的撲克牌：左手邊已經排好，每輪抽出下一張牌 `key` 插回正確位置。",
    plainPoints: [
      "第 `i` 輪先抽出 `key = a[i]`，向左檢查比 `key` 大的牌就往右移一格讓位。",
      "遇到 `a[j] <= key` 或撞到左邊界就停下，把 `key` 放進空出來的 `a[j+1]`。",
      "如果資料本來就快排好了，`while` 幾乎不往左推，只要 `O(n)` 就能完成。",
    ],
    memoryRule: "考 SIM-19「range(1, 4) 執行 3 輪後」：看前 4 格已經互相排好，第 5 格的 13 還在原地沒動！",
    passSnapshots: [
      { label: "初始陣列", arr: "[29, 10, 14, 37, 13]", highlight: "把 [29] 視為左手已排序 1 張牌" },
      { label: "i = 1 (key=10)", arr: "[10, 29, 14, 37, 13]", highlight: "前 2 格有序 [10, 29]；右側 14, 37, 13 不動" },
      { label: "i = 2 (key=14)", arr: "[10, 14, 29, 37, 13]", highlight: "前 3 格有序 [10, 14, 29]；13 仍不動" },
      { label: "i = 3 (key=37)", arr: "[10, 14, 29, 37, 13]", highlight: "37 > 29 不移動，前 4 格有序、最後 13 尚未進場" },
    ],
    code: [
      "def insertion_sort(a):",
      "    for i in range(1, len(a)):",
      "        key = a[i]",
      "        j = i - 1",
      "        while j >= 0 and a[j] > key:",
      "            a[j + 1] = a[j]",
      "            j -= 1",
      "        a[j + 1] = key",
    ].join("\n"),
  },
  {
    id: "merge",
    name: "合併排序",
    enName: "Merge Sort",
    accentHex: "#FFC20E",
    badgeTextColor: "#0B1230",
    bestTime: "O(n log n)",
    avgTime: "O(n log n)",
    worstTime: "O(n log n)",
    space: "O(n)（合併暫存區）",
    stable: true,
    stableReason: "左右兩堆比較時寫 `a[i] <= a[j]` 優先取左堆，相同值永遠保留原本的左右次序。",
    apcsKeyCue: "分治遞迴樹深度固定 `log₂n`，先對半切到底再兩兩合併成有序小段，最壞也是 O(n log n)。",
    bigIdea: "先切半再切半直到每小段剩 1 格（天生有序），再靠雙指標把兩段有序陣列拉鍊式合併。",
    plainPoints: [
      "**分治（Divide）**：把 `[lo..hi]` 從中點 `mid` 拆成左右兩半，分別遞迴排好。",
      "**合併（Merge）**：用雙指標 `i`、`j` 比較左右兩段最前面的數，較小的放進 `merged[]`。",
      "不管輸入順或反，時間永遠穩定 `O(n log n)`；代價是需要額外 `O(n)` 暫存空間。",
    ],
    memoryRule: "考複雜度穩定保證時選合併排序：最壞依舊 `O(n log n)` 且 `<=` 確保為穩定排序。",
    passSnapshots: [
      { label: "初始切分", arr: "[29, 10, 14] | [37, 13]", highlight: "從 mid = 2 對半切開左右兩組" },
      { label: "左半先排", arr: "[10, 14, 29] | [37, 13]", highlight: "左組 [29, 10]→[10, 29] 再與 [14] 合併" },
      { label: "右半合併", arr: "[10, 14, 29] | [13, 37]", highlight: "右組 [37] 與 [13] 合併為 [13, 37]" },
      { label: "最終拉鍊合併", arr: "[10, 13, 14, 29, 37]", highlight: "雙指標依序挑較小值寫回原陣列" },
    ],
    code: [
      "def merge_sort(a, lo, hi):",
      "    if lo >= hi:",
      "        return",
      "    mid = (lo + hi) // 2",
      "    merge_sort(a, lo, mid)",
      "    merge_sort(a, mid + 1, hi)",
      "    merged = []",
      "    i, j = lo, mid + 1",
      "    while i <= mid and j <= hi:",
      "        if a[i] <= a[j]:",
      "            merged.append(a[i]); i += 1",
      "        else:",
      "            merged.append(a[j]); j += 1",
      "    merged.extend(a[i:mid + 1])",
      "    merged.extend(a[j:hi + 1])",
      "    a[lo:hi + 1] = merged",
    ].join("\n"),
  },
  {
    id: "quick",
    name: "快速排序",
    enName: "Quick Sort",
    accentHex: "#14B8C4",
    badgeTextColor: "#0B1230",
    bestTime: "O(n log n)",
    avgTime: "O(n log n)",
    worstTime: "O(n²)（每次基準都是極值）",
    space: "O(log n)（遞迴堆疊）",
    stable: false,
    stableReason: "分區掃描時跨元素把 `a[i]` 與 `a[j]` 或 `pivot` 對調，相等元素的原順序會被打亂。",
    apcsKeyCue: "分區（Partition）完成後，pivot 已經站上最終位置：左邊全都 ≤ pivot，右邊全都 > pivot。",
    bigIdea: "挑一個基準值 `pivot`，一次掃描把小於等於它的趕到左邊、大的留右邊，遞迴解決兩側。",
    plainPoints: [
      "本示範採 Lomuto 分區：取最右端 `pivot = a[hi]`，用 `i` 標記「小於區」的下一個空位。",
      "每發現 `a[j] <= pivot` 就與 `a[i]` 交換並把 `i` 往右推一格；最後把 `pivot` 換回 `a[i]`。",
      "實務平均速度極快且原地完成；但若陣列已排序且固定挑尾端為 `pivot`，會退化成 `O(n²)`。",
    ],
    memoryRule: "Pivot 歸位後就不必再動，左小右大各管各的；最怕每次切出 `0` 與 `n-1` 兩邊退化成 O(n²)。",
    passSnapshots: [
      { label: "第 1 次分區", arr: "[10, 13, 14, 37, 29] (pivot=13)", highlight: "以尾端 13 為 pivot，將 <=13 換到左側" },
      { label: "13 歸位結果", arr: "[10] [13] [14, 37, 29]", highlight: "index 1 的 13 歸位：左邊 ≤13，右邊 >13" },
      { label: "右區分區 (29)", arr: "[10, 13] [14] [29] [37]", highlight: "對右半 [14, 37, 29] 以 29 分區，29 歸位" },
      { label: "遞迴收斂完成", arr: "[10, 13, 14, 29, 37]", highlight: "全部子區間長度 ≤ 1，排序完成" },
    ],
    code: [
      "def quick_sort(a, lo, hi):",
      "    if lo >= hi:",
      "        return",
      "    pivot = a[hi]",
      "    i = lo",
      "    for j in range(lo, hi):",
      "        if a[j] <= pivot:",
      "            a[i], a[j] = a[j], a[i]",
      "            i += 1",
      "    a[i], a[hi] = a[hi], a[i]",
      "    quick_sort(a, lo, i - 1)",
      "    quick_sort(a, i + 1, hi)",
    ].join("\n"),
  },
];

export const SORT_ALGO_MAP: Record<SortAlgoId, SortAlgoMeta> = {
  bubble: SORT_ALGORITHMS[0],
  selection: SORT_ALGORITHMS[1],
  insertion: SORT_ALGORITHMS[2],
  merge: SORT_ALGORITHMS[3],
  quick: SORT_ALGORITHMS[4],
};

export const SORT_MIDPOINT_QUIZZES: SortMidpointQuiz[] = [
  {
    id: "mq-insertion",
    prompt: "對初始陣列執行「2 輪」某種排序法後變成右方結果，這是哪一種排序？",
    initialArr: [29, 10, 14, 37, 13],
    midArr: [10, 14, 29, 37, 13],
    passNote: "提示：觀察前 3 格與最後面的 13",
    answer: "insertion",
    options: [
      { id: "bubble", label: "氣泡排序 (Bubble Sort)" },
      { id: "selection", label: "選擇排序 (Selection Sort)" },
      { id: "insertion", label: "插入排序 (Insertion Sort)" },
      { id: "quick", label: "快速排序 (Quick Sort)" },
    ],
    explanation:
      "前 3 格成為有序的 [10, 14, 29]，但全場最小的 13 卻還在最後一格紋絲不動——這正是「插入排序」第 2 輪 (i=2) 的典型特徵。",
  },
  {
    id: "mq-bubble",
    prompt: "對初始陣列執行「1 輪」外迴圈掃描後得到右方結果，這是哪一種排序？",
    initialArr: [29, 10, 14, 37, 13],
    midArr: [10, 14, 29, 13, 37],
    passNote: "提示：注意最大值 37 與每個元素移動方向",
    answer: "bubble",
    options: [
      { id: "bubble", label: "氣泡排序 (Bubble Sort)" },
      { id: "selection", label: "選擇排序 (Selection Sort)" },
      { id: "insertion", label: "插入排序 (Insertion Sort)" },
      { id: "merge", label: "合併排序 (Merge Sort)" },
    ],
    explanation:
      "最大值 37 浮到最尾端，且前面的 29 與 13 也有往左/右相鄰交換過（[10, 14, 29, 13, 37]），這是「氣泡排序」由左往右推大泡泡的標準結果。",
  },
  {
    id: "mq-selection",
    prompt: "執行「2 輪」後前兩格已鎖定，原本前段的 29 被換到了最右端，這是哪一種排序？",
    initialArr: [29, 10, 14, 37, 13],
    midArr: [10, 13, 14, 37, 29],
    passNote: "提示：注意每輪是找最小值直接長距離互換",
    answer: "selection",
    options: [
      { id: "bubble", label: "氣泡排序 (Bubble Sort)" },
      { id: "selection", label: "選擇排序 (Selection Sort)" },
      { id: "insertion", label: "插入排序 (Insertion Sort)" },
      { id: "merge", label: "合併排序 (Merge Sort)" },
    ],
    explanation:
      "第 1 輪選最小 10 與首格 29 對調得 [10, 29, 14, 37, 13]；第 2 輪選剩餘最小 13 與 29 對調得 [10, 13, 14, 37, 29]，只有「選擇排序」會把 13 直接拉到 index 1。",
  },
  {
    id: "mq-quick",
    prompt: "對初始陣列完成第 1 次 Lomuto 分區（取尾端 25 當 pivot）後得到右方結果，這是哪一種排序？",
    initialArr: [35, 18, 28, 12, 25],
    midArr: [18, 12, 25, 35, 28],
    passNote: "提示：25 左側 [18, 12] 都 ≤ 25（尚未排好）、右側 [35, 28] 都 > 25（35 也不在尾端）",
    answer: "quick",
    options: [
      { id: "bubble", label: "氣泡排序 (Bubble Sort)" },
      { id: "insertion", label: "插入排序 (Insertion Sort)" },
      { id: "merge", label: "合併排序 (Merge Sort)" },
      { id: "quick", label: "快速排序 (Quick Sort)" },
    ],
    explanation:
      "以尾端 pivot = 25 分區後，≤ 25 的 [18, 12] 集中到左邊、> 25 的 [35, 28] 留在右邊，且兩側子區間都還未排好——只有快速排序的 Partition 會出現這種結構。",
  },
];

export function buildSortItems(rawNumbers: number[]): SortItem[] {
  const clamped = rawNumbers
    .filter((n) => Number.isFinite(n))
    .slice(0, 8)
    .map((n) => Math.max(-99, Math.min(999, Math.trunc(n))));

  const source = clamped.length >= 2 ? clamped : [29, 10, 14, 37, 13];

  const counts = new Map<number, number>();
  for (const val of source) {
    counts.set(val, (counts.get(val) ?? 0) + 1);
  }

  const seen = new Map<number, number>();
  return source.map((value, uid) => {
    const total = counts.get(value) ?? 1;
    if (total <= 1) {
      return { uid, value };
    }
    const idx = seen.get(value) ?? 0;
    seen.set(value, idx + 1);
    const dupTag = String.fromCharCode(97 + idx); // 'a', 'b', 'c'...
    return { uid, value, dupTag };
  });
}

export function formatSortItem(item: SortItem): string {
  return item.dupTag ? `${item.value}${item.dupTag}` : `${item.value}`;
}

function cloneItems(items: SortItem[]): SortItem[] {
  return items.map((it) => ({ ...it }));
}

function arrSummary(items: SortItem[]): string {
  return `[${items.map(formatSortItem).join(", ")}]`;
}

function rangeIndices(lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let k = lo; k <= hi; k++) out.push(k);
  return out;
}

function generateBubbleSteps(initial: SortItem[]): SortStep[] {
  const a = cloneItems(initial);
  const n = a.length;
  const steps: SortStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let writes = 0;

  steps.push({
    items: cloneItems(a),
    line: 2,
    pass: 0,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: [],
    pointers: {},
    vars: { n },
    note: `準備對長度 n=${n} 的陣列執行氣泡排序，共最多需 ${n - 1} 輪。`,
    comparisons,
    writes,
  });

  for (let i = 0; i < n - 1; i++) {
    const pass = i + 1;
    let swapped = false;
    steps.push({
      items: cloneItems(a),
      line: 4,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [],
      sorted: Array.from(sortedSet),
      pointers: {},
      vars: { i, swapped: "False" },
      note: `第 ${pass} 輪開始：設定 swapped = False，要將未排序區最大值推到 index ${n - 1 - i}。`,
      comparisons,
      writes,
    });

    for (let j = 0; j < n - 1 - i; j++) {
      comparisons += 1;
      const needSwap = a[j].value > a[j + 1].value;
      steps.push({
        items: cloneItems(a),
        line: 6,
        pass,
        comparing: [j, j + 1],
        swapping: [],
        pivotOrKey: [],
        sorted: Array.from(sortedSet),
        pointers: { j, "j+1": j + 1 },
        vars: { i, j, swapped: swapped ? "True" : "False" },
        note: `比較 a[${j}]=${formatSortItem(a[j])} 與 a[${j + 1}]=${formatSortItem(a[j + 1])}：${
          needSwap ? "左大右小，準備交換。" : "順序正確（≤），不交換。"
        }`,
        comparisons,
        writes,
      });

      if (needSwap) {
        const tmp = a[j];
        a[j] = a[j + 1];
        a[j + 1] = tmp;
        writes += 2;
        swapped = true;
        steps.push({
          items: cloneItems(a),
          line: 7,
          pass,
          comparing: [],
          swapping: [j, j + 1],
          pivotOrKey: [],
          sorted: Array.from(sortedSet),
          pointers: { j, "j+1": j + 1 },
          vars: { i, j, swapped: "True" },
          note: `交換 a[${j}] 與 a[${j + 1}]，現在變成 ${arrSummary(a)}，標記 swapped = True。`,
          comparisons,
          writes,
        });
      }
    }

    sortedSet.add(n - 1 - i);
    if (!swapped) {
      for (let k = 0; k < n; k++) sortedSet.add(k);
      steps.push({
        items: cloneItems(a),
        line: 10,
        pass,
        comparing: [],
        swapping: [],
        pivotOrKey: [],
        sorted: Array.from(sortedSet),
        pointers: {},
        vars: { i, swapped: "False" },
        note: `第 ${pass} 輪完全沒有交換（swapped=False），整列已提早完成排序！`,
        comparisons,
        writes,
      });
      return steps;
    }

    steps.push({
      items: cloneItems(a),
      line: 9,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [],
      sorted: Array.from(sortedSet),
      pointers: {},
      vars: { i, swapped: "True" },
      note: `第 ${pass} 輪結束，${formatSortItem(a[n - 1 - i])} 已穩穩浮到 index ${n - 1 - i}。`,
      comparisons,
      writes,
    });
  }

  for (let k = 0; k < n; k++) sortedSet.add(k);
  steps.push({
    items: cloneItems(a),
    line: 10,
    pass: n - 1,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: Array.from(sortedSet),
    pointers: {},
    vars: { result: arrSummary(a) },
    note: `氣泡排序全部結束！共比較 ${comparisons} 次、寫入 ${writes} 次。`,
    comparisons,
    writes,
  });
  return steps;
}

function generateSelectionSteps(initial: SortItem[]): SortStep[] {
  const a = cloneItems(initial);
  const n = a.length;
  const steps: SortStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let writes = 0;

  steps.push({
    items: cloneItems(a),
    line: 2,
    pass: 0,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: [],
    pointers: {},
    vars: { n },
    note: `準備執行選擇排序（n=${n}）：每輪從右側找出最小元素換回左端。`,
    comparisons,
    writes,
  });

  for (let i = 0; i < n - 1; i++) {
    const pass = i + 1;
    let minIdx = i;
    steps.push({
      items: cloneItems(a),
      line: 4,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [minIdx],
      sorted: Array.from(sortedSet),
      pointers: { i, min: minIdx },
      vars: { i, min_idx: minIdx, min_val: formatSortItem(a[minIdx]) },
      note: `第 ${pass} 輪：先假設 index ${i} (${formatSortItem(a[i])}) 是目前最小值位置 min_idx = ${i}。`,
      comparisons,
      writes,
    });

    for (let j = i + 1; j < n; j++) {
      comparisons += 1;
      const isSmaller = a[j].value < a[minIdx].value;
      steps.push({
        items: cloneItems(a),
        line: 6,
        pass,
        comparing: [j],
        swapping: [],
        pivotOrKey: [minIdx],
        sorted: Array.from(sortedSet),
        pointers: { i, min: minIdx, j },
        vars: { i, j, min_idx: minIdx },
        note: `檢查 a[${j}]=${formatSortItem(a[j])} 是否小於目前最小 a[${minIdx}]=${formatSortItem(a[minIdx])}：${
          isSmaller ? "更小！更新 min_idx。" : "沒有更小，繼續往下掃。"
        }`,
        comparisons,
        writes,
      });

      if (isSmaller) {
        minIdx = j;
        steps.push({
          items: cloneItems(a),
          line: 7,
          pass,
          comparing: [],
          swapping: [],
          pivotOrKey: [minIdx],
          sorted: Array.from(sortedSet),
          pointers: { i, min: minIdx, j },
          vars: { i, j, min_idx: minIdx, min_val: formatSortItem(a[minIdx]) },
          note: `更新最小值位置 min_idx = ${minIdx}（數值為 ${formatSortItem(a[minIdx])}）。`,
          comparisons,
          writes,
        });
      }
    }

    if (minIdx !== i) {
      const tmp = a[i];
      a[i] = a[minIdx];
      a[minIdx] = tmp;
      writes += 2;
      sortedSet.add(i);
      steps.push({
        items: cloneItems(a),
        line: 9,
        pass,
        comparing: [],
        swapping: [i, minIdx],
        pivotOrKey: [],
        sorted: Array.from(sortedSet),
        pointers: { i, min: minIdx },
        vars: { i, min_idx: minIdx },
        note: `將 a[${i}] 與最小元素 a[${minIdx}] 互換！第 ${pass} 小值 ${formatSortItem(a[i])} 正式歸位。`,
        comparisons,
        writes,
      });
    } else {
      sortedSet.add(i);
      steps.push({
        items: cloneItems(a),
        line: 8,
        pass,
        comparing: [],
        swapping: [],
        pivotOrKey: [],
        sorted: Array.from(sortedSet),
        pointers: { i },
        vars: { i, min_idx: minIdx },
        note: `min_idx == ${i}，${formatSortItem(a[i])} 原地就是最小，不需交換直接歸位！`,
        comparisons,
        writes,
      });
    }
  }

  for (let k = 0; k < n; k++) sortedSet.add(k);
  steps.push({
    items: cloneItems(a),
    line: 9,
    pass: n - 1,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: Array.from(sortedSet),
    pointers: {},
    vars: { result: arrSummary(a) },
    note: `選擇排序完成！共比較 ${comparisons} 次、交換寫入 ${writes} 次。`,
    comparisons,
    writes,
  });
  return steps;
}

function generateInsertionSteps(initial: SortItem[]): SortStep[] {
  const a = cloneItems(initial);
  const n = a.length;
  const steps: SortStep[] = [];
  let comparisons = 0;
  let writes = 0;

  steps.push({
    items: cloneItems(a),
    line: 2,
    pass: 0,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: [0],
    pointers: {},
    vars: { sorted_prefix: "[0]" },
    note: `初始把 index 0 (${formatSortItem(a[0])}) 當作左手邊已排好的第 1 張牌。`,
    comparisons,
    writes,
  });

  for (let i = 1; i < n; i++) {
    const pass = i;
    const keyItem = { ...a[i] };
    let j = i - 1;

    steps.push({
      items: cloneItems(a),
      line: 3,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [i],
      sorted: rangeIndices(0, i - 1),
      pointers: { i, j },
      auxLabel: "手上抽出的 key",
      auxItems: [keyItem],
      vars: { i, key: formatSortItem(keyItem), j },
      note: `第 ${pass} 輪：從 index ${i} 抽出新牌 key = ${formatSortItem(keyItem)}，準備插回前 ${i} 格。`,
      comparisons,
      writes,
    });

    while (j >= 0) {
      comparisons += 1;
      const shouldShift = a[j].value > keyItem.value;
      steps.push({
        items: cloneItems(a),
        line: 5,
        pass,
        comparing: [j],
        swapping: [],
        pivotOrKey: [j + 1],
        sorted: rangeIndices(0, i - 1),
        pointers: { i, j },
        auxLabel: "手上抽出的 key",
        auxItems: [keyItem],
        vars: { i, key: formatSortItem(keyItem), j },
        note: `檢查 a[${j}]=${formatSortItem(a[j])} > key(${formatSortItem(keyItem)})：${
          shouldShift ? "成立，把這張牌右移讓位。" : "不成立（≤ key），找到插入位置了！"
        }`,
        comparisons,
        writes,
      });

      if (!shouldShift) break;

      a[j + 1] = { ...a[j] };
      writes += 1;
      const emptySlot = j;
      steps.push({
        items: cloneItems(a),
        line: 6,
        pass,
        comparing: [],
        swapping: [j + 1],
        pivotOrKey: [emptySlot],
        sorted: rangeIndices(0, i),
        pointers: { i, j },
        auxLabel: "手上抽出的 key",
        auxItems: [keyItem],
        vars: { i, key: formatSortItem(keyItem), j: j - 1 },
        note: `將 ${formatSortItem(a[j + 1])} 右移到 index ${j + 1}，並將 j 退回 ${j - 1}。`,
        comparisons,
        writes,
      });
      j -= 1;
    }

    a[j + 1] = keyItem;
    writes += 1;
    steps.push({
      items: cloneItems(a),
      line: 8,
      pass,
      comparing: [],
      swapping: [j + 1],
      pivotOrKey: [],
      sorted: rangeIndices(0, i),
      pointers: { i, "j+1": j + 1 },
      vars: { i, insert_at: j + 1 },
      note: `把 key = ${formatSortItem(keyItem)} 插入 index ${j + 1}！現在前 ${i + 1} 格已局部有序，右側尚未進場。`,
      comparisons,
      writes,
    });
  }

  steps.push({
    items: cloneItems(a),
    line: 8,
    pass: n - 1,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: rangeIndices(0, n - 1),
    pointers: {},
    vars: { result: arrSummary(a) },
    note: `插入排序全部完成！共比較 ${comparisons} 次、寫入 ${writes} 次。`,
    comparisons,
    writes,
  });
  return steps;
}

function generateMergeSteps(initial: SortItem[]): SortStep[] {
  const a = cloneItems(initial);
  const n = a.length;
  const steps: SortStep[] = [];
  let comparisons = 0;
  let writes = 0;
  let pass = 0;

  steps.push({
    items: cloneItems(a),
    line: 1,
    pass: 0,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: [],
    range: [0, n - 1],
    pointers: { lo: 0, hi: n - 1 },
    vars: { lo: 0, hi: n - 1 },
    note: `開始對整個區間 [0..${n - 1}] 執行合併排序（Divide & Conquer）。`,
    comparisons,
    writes,
  });

  function sortRange(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);

    steps.push({
      items: cloneItems(a),
      line: 4,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [mid],
      sorted: [],
      range: [lo, hi],
      pointers: { lo, mid, hi },
      vars: { lo, mid, hi },
      note: `分治切割 [${lo}..${hi}]：中點 mid=${mid}，先拆成左半 [${lo}..${mid}] 與右半 [${mid + 1}..${hi}]。`,
      comparisons,
      writes,
    });

    sortRange(lo, mid);
    sortRange(mid + 1, hi);

    pass += 1;
    const merged: SortItem[] = [];
    let i = lo;
    let j = mid + 1;

    steps.push({
      items: cloneItems(a),
      line: 8,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [],
      sorted: [],
      range: [lo, hi],
      pointers: { L: i, R: j },
      auxLabel: `合併暫存 merged[]（區間 [${lo}..${hi}]）`,
      auxItems: [],
      vars: { lo, mid, hi, i, j },
      note: `開始合併兩個已排好的區間 [${lo}..${mid}] 與 [${mid + 1}..${hi}]。`,
      comparisons,
      writes,
    });

    while (i <= mid && j <= hi) {
      comparisons += 1;
      const takeLeft = a[i].value <= a[j].value;
      steps.push({
        items: cloneItems(a),
        line: 10,
        pass,
        comparing: [i, j],
        swapping: [],
        pivotOrKey: [],
        sorted: [],
        range: [lo, hi],
        pointers: { L: i, R: j },
        auxLabel: `合併暫存 merged[]（區間 [${lo}..${hi}]）`,
        auxItems: cloneItems(merged),
        vars: { i, j, merged_len: merged.length },
        note: `比較左標 a[${i}]=${formatSortItem(a[i])} 與右標 a[${j}]=${formatSortItem(a[j])}：${
          takeLeft ? "左 <= 右，選左邊維持穩定性。" : "右比較小，選右邊放入暫存。"
        }`,
        comparisons,
        writes,
      });

      if (takeLeft) {
        merged.push({ ...a[i] });
        i += 1;
      } else {
        merged.push({ ...a[j] });
        j += 1;
      }
      writes += 1;
    }

    if (i <= mid) {
      while (i <= mid) {
        merged.push({ ...a[i] });
        i += 1;
        writes += 1;
      }
      steps.push({
        items: cloneItems(a),
        line: 14,
        pass,
        comparing: [],
        swapping: [],
        pivotOrKey: [],
        sorted: [],
        range: [lo, hi],
        pointers: {},
        auxLabel: `合併暫存 merged[]（區間 [${lo}..${hi}]）`,
        auxItems: cloneItems(merged),
        vars: { merged: arrSummary(merged) },
        note: `右半已取空，直接把左半剩餘元素接進 merged[]。`,
        comparisons,
        writes,
      });
    } else if (j <= hi) {
      while (j <= hi) {
        merged.push({ ...a[j] });
        j += 1;
        writes += 1;
      }
      steps.push({
        items: cloneItems(a),
        line: 15,
        pass,
        comparing: [],
        swapping: [],
        pivotOrKey: [],
        sorted: [],
        range: [lo, hi],
        pointers: {},
        auxLabel: `合併暫存 merged[]（區間 [${lo}..${hi}]）`,
        auxItems: cloneItems(merged),
        vars: { merged: arrSummary(merged) },
        note: `左半已取空，直接把右半剩餘元素接進 merged[]。`,
        comparisons,
        writes,
      });
    }

    for (let k = 0; k < merged.length; k++) {
      a[lo + k] = { ...merged[k] };
      writes += 1;
    }
    const isFullDone = lo === 0 && hi === n - 1;
    steps.push({
      items: cloneItems(a),
      line: 16,
      pass,
      comparing: [],
      swapping: rangeIndices(lo, hi),
      pivotOrKey: [],
      sorted: isFullDone ? rangeIndices(0, n - 1) : [],
      range: [lo, hi],
      pointers: { lo, hi },
      vars: { write_back: `[${lo}..${hi}]` },
      note: isFullDone
        ? `將完整暫存結果寫回原陣列，合併排序結束！共比較 ${comparisons} 次、寫入 ${writes} 次。`
        : `把 merged[] 寫回 a[${lo}..${hi}]，這段子區間已完成局部排序。`,
      comparisons,
      writes,
    });
  }

  sortRange(0, n - 1);
  return steps;
}

function generateQuickSteps(initial: SortItem[]): SortStep[] {
  const a = cloneItems(initial);
  const n = a.length;
  const steps: SortStep[] = [];
  const confirmed = new Set<number>();
  let comparisons = 0;
  let writes = 0;
  let pass = 0;

  steps.push({
    items: cloneItems(a),
    line: 1,
    pass: 0,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: [],
    range: [0, n - 1],
    pointers: { lo: 0, hi: n - 1 },
    vars: { lo: 0, hi: n - 1 },
    note: `開始對區間 [0..${n - 1}] 執行快速排序（Lomuto 分區版）。`,
    comparisons,
    writes,
  });

  function sortRange(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) {
      confirmed.add(lo);
      steps.push({
        items: cloneItems(a),
        line: 3,
        pass,
        comparing: [],
        swapping: [],
        pivotOrKey: [],
        sorted: Array.from(confirmed),
        range: [lo, hi],
        pointers: { lo },
        vars: { lo, hi },
        note: `區間 [${lo}..${hi}] 只剩 1 個元素 ${formatSortItem(a[lo])}，直接確認歸位。`,
        comparisons,
        writes,
      });
      return;
    }

    pass += 1;
    const pivotVal = a[hi];
    let i = lo;

    steps.push({
      items: cloneItems(a),
      line: 4,
      pass,
      comparing: [],
      swapping: [],
      pivotOrKey: [hi],
      sorted: Array.from(confirmed),
      range: [lo, hi],
      pointers: { i, pivot: hi },
      vars: { lo, hi, pivot: formatSortItem(pivotVal), i },
      note: `第 ${pass} 次分區 [${lo}..${hi}]：選定尾端 pivot = ${formatSortItem(pivotVal)}，準備把 ≤ pivot 的數集中到 i=${lo} 左邊。`,
      comparisons,
      writes,
    });

    for (let j = lo; j < hi; j++) {
      comparisons += 1;
      const leq = a[j].value <= pivotVal.value;
      steps.push({
        items: cloneItems(a),
        line: 7,
        pass,
        comparing: [j],
        swapping: [],
        pivotOrKey: [hi],
        sorted: Array.from(confirmed),
        range: [lo, hi],
        pointers: { i, j, pivot: hi },
        vars: { lo, hi, i, j, pivot: formatSortItem(pivotVal) },
        note: `檢查 a[${j}]=${formatSortItem(a[j])} <= pivot(${formatSortItem(pivotVal)})：${
          leq ? "成立！將它換到小於區 i 的位置。" : "大於 pivot，留在右邊繼續往後掃。"
        }`,
        comparisons,
        writes,
      });

      if (leq) {
        if (i !== j) {
          const tmp = a[i];
          a[i] = a[j];
          a[j] = tmp;
          writes += 2;
        }
        const swappedPair = i !== j ? [i, j] : [i];
        steps.push({
          items: cloneItems(a),
          line: 8,
          pass,
          comparing: [],
          swapping: swappedPair,
          pivotOrKey: [hi],
          sorted: Array.from(confirmed),
          range: [lo, hi],
          pointers: { i, j, pivot: hi },
          vars: { lo, hi, i: i + 1, j },
          note:
            i !== j
              ? `交換 a[${i}] 與 a[${j}]，然後把小於區界線 i 推向 ${i + 1}。`
              : `a[${j}] 已在小於區界線上，不需搬動，直接把 i 推向 ${i + 1}。`,
          comparisons,
          writes,
        });
        i += 1;
      }
    }

    if (i !== hi) {
      const tmp = a[i];
      a[i] = a[hi];
      a[hi] = tmp;
      writes += 2;
    }
    confirmed.add(i);
    steps.push({
      items: cloneItems(a),
      line: 10,
      pass,
      comparing: [],
      swapping: i !== hi ? [i, hi] : [],
      pivotOrKey: [i],
      sorted: Array.from(confirmed),
      range: [lo, hi],
      pointers: { pivot: i },
      vars: { pivot_at: i, left: `[${lo}..${i - 1}]`, right: `[${i + 1}..${hi}]` },
      note: `把 pivot ${formatSortItem(a[i])} 換到 index ${i} 正式歸位！左邊全部 ≤ 它、右邊全部 > 它。`,
      comparisons,
      writes,
    });

    sortRange(lo, i - 1);
    sortRange(i + 1, hi);
  }

  sortRange(0, n - 1);

  for (let k = 0; k < n; k++) confirmed.add(k);
  steps.push({
    items: cloneItems(a),
    line: 12,
    pass,
    comparing: [],
    swapping: [],
    pivotOrKey: [],
    sorted: Array.from(confirmed),
    pointers: {},
    vars: { result: arrSummary(a) },
    note: `快速排序全部完成！共比較 ${comparisons} 次、交換寫入 ${writes} 次。`,
    comparisons,
    writes,
  });
  return steps;
}

export function generateSortSteps(
  algoId: SortAlgoId,
  rawNumbers: number[]
): SortStep[] {
  const initial = buildSortItems(rawNumbers);
  switch (algoId) {
    case "bubble":
      return generateBubbleSteps(initial);
    case "selection":
      return generateSelectionSteps(initial);
    case "insertion":
      return generateInsertionSteps(initial);
    case "merge":
      return generateMergeSteps(initial);
    case "quick":
      return generateQuickSteps(initial);
  }
}
