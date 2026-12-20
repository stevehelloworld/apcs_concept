import type { SeedOjProblemInput } from "./oj-problems";

function rotateCW(mat: number[][]): number[][] {
  const r = mat.length;
  const c = mat[0].length;
  const out: number[][] = Array.from({ length: c }, () => new Array<number>(r));
  for (let i = 0; i < r; i += 1) {
    for (let j = 0; j < c; j += 1) {
      out[j][r - 1 - i] = mat[i][j];
    }
  }
  return out;
}

function flipVertical(mat: number[][]): number[][] {
  return [...mat].reverse().map((row) => [...row]);
}

function formatMatrix(mat: number[][]): string {
  return mat.map((row) => row.join(" ")).join("\n") + "\n";
}

function makeMatrixTransformCase(orig: number[][], ops: number[]) {
  let cur = orig.map((row) => [...row]);
  for (const op of ops) {
    cur = op === 0 ? rotateCW(cur) : flipVertical(cur);
  }
  const r = cur.length;
  const c = cur[0].length;
  const stdin = `${r} ${c} ${ops.length}\n${formatMatrix(cur)}${ops.join(" ")}\n`;
  const expected = `${orig.length} ${orig[0].length}\n${formatMatrix(orig)}`;
  return { stdin, expected };
}

const p015Case1 = makeMatrixTransformCase(
  [
    [1, 1],
    [3, 1],
    [1, 2],
  ],
  [1, 0]
);
const p015Case2 = makeMatrixTransformCase(
  [
    [3, 2, 1],
    [6, 5, 4],
  ],
  [0, 1, 0]
);
const p015Case3 = makeMatrixTransformCase(
  [
    [1, 2, 3],
    [4, 5, 6],
  ],
  [0, 0, 0, 0]
);
const p015Case4 = makeMatrixTransformCase(
  [
    [9, 8, 7, 6],
    [5, 4, 3, 2],
    [1, 0, 9, 8],
  ],
  [1, 0, 0, 1, 0]
);
const p015Case5 = makeMatrixTransformCase([[42]], [0, 1, 0, 1]);
const p015Case6 = makeMatrixTransformCase(
  [
    [1, 2, 3, 4],
  ],
  [0, 1, 1, 0, 0]
);

function makeSecretDiffCase(x: string) {
  let odd = 0;
  let even = 0;
  for (let i = 0; i < x.length; i += 1) {
    const d = x.charCodeAt(i) - 48;
    const posFromRight = x.length - 1 - i;
    if (posFromRight % 2 === 0) odd += d;
    else even += d;
  }
  return { stdin: `${x}\n`, expected: `${Math.abs(odd - even)}\n` };
}

const p017Big1 = "9".repeat(120);
const p017Big2 = "19".repeat(60) + "3";
const p017Big3 = Array.from({ length: 200 }, (_, i) => String((i * 7 + 3) % 10)).join("");

function countCycles(perm: number[]): number {
  const n = perm.length;
  const vis = new Uint8Array(n);
  let cycles = 0;
  for (let i = 0; i < n; i += 1) {
    if (vis[i]) continue;
    cycles += 1;
    let cur = i;
    while (!vis[cur]) {
      vis[cur] = 1;
      cur = perm[cur];
    }
  }
  return cycles;
}

function makeSmallGroupCase(perm: number[]) {
  return {
    stdin: `${perm.length}\n${perm.join(" ")}\n`,
    expected: `${countCycles(perm)}\n`,
  };
}

const p018Large = (() => {
  const n = 20000;
  const perm = Array.from({ length: n }, (_, i) => i);
  // Build deterministic permutation with mix of cycle lengths
  let s = 20170302 >>> 0;
  for (let i = n - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = perm[i];
    perm[i] = perm[j];
    perm[j] = tmp;
  }
  return makeSmallGroupCase(perm);
})();

export const SEED_OJ_INTERMEDIATE_PROBLEMS: SeedOjProblemInput[] = [
  {
    slug: "p015-matrix-transform",
    code: "P015",
    exam_ym: "2016-03",
    title: "矩陣轉換",
    difficulty: "medium",
    tags: ["二維陣列", "矩陣操作", "逆推模擬"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "對一個二維整數矩陣定義兩種操作：\n" +
      "- `0`（旋轉）：將矩陣**順時針旋轉 90 度**。\n" +
      "- `1`（翻轉）：將矩陣**上下翻轉**（第 1 列與最後 1 列交換，依此類推）。\n\n" +
      "已知原始矩陣 `A` 依序經過 `M` 次操作 `k_1, k_2, ..., k_M` 後變成了矩陣 `B`。現在給你最終矩陣 `B` 與這串操作紀錄，請**還原並輸出原始矩陣 `A`**。",
    input_format:
      "第 1 行有三個正整數 `R, C, M`，代表最終矩陣 `B` 的列數、行數與操作次數。\n" +
      "接下來 `R` 行，每行 `C` 個整數，代表矩陣 `B`。\n" +
      "最後 1 行包含 `M` 個整數（`0` 或 `1`），依序代表當初套用在 `A` 上的操作 `k_1, k_2, ..., k_M`。",
    output_format:
      "第 1 行輸出原始矩陣 `A` 的列數 `R_A` 與行數 `C_A`（以空白隔開）。\n" +
      "接下來 `R_A` 行，每行輸出 `C_A` 個整數（以單一空白隔開，行尾無多餘空白）。",
    constraints_text: "1 <= R, C <= 10\n1 <= M <= 10\n0 <= 元素值 <= 100",
    samples: [
      {
        input: p015Case1.stdin,
        output: p015Case1.expected,
        explanation: "逆序執行：先逆時針旋轉 90°，再上下翻轉，即可還原 3×2 原始矩陣。",
      },
      {
        input: p015Case2.stdin,
        output: p015Case2.expected,
        explanation: "逆序依序還原 0 → 1 → 0 的逆操作（逆轉 → 翻轉 → 逆轉）。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "### 關鍵概念：逆向還原\n" +
      "若 `B = f_M(... f_2(f_1(A)))`，則還原 `A` 必須由後往前（`i = M-1` 到 `0`）套用**反操作**：\n" +
      "- `1`（上下翻轉）的反操作仍是上下翻轉。\n" +
      "- `0`（順時針轉 90°）的反操作是**逆時針轉 90°**：新矩陣大小為 `C × R`，座標映射 `new[C - 1 - j][i] = old[i][j]`。\n\n" +
      "時間複雜度：`O(M × R × C)`。",
    sort_order: 15,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資（旋轉與翻轉還原）", subtask_points: 40, is_sample: true, stdin_text: p015Case1.stdin, expected_output: p015Case1.expected, sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資（旋轉與翻轉還原）", subtask_points: 40, is_sample: true, stdin_text: p015Case2.stdin, expected_output: p015Case2.expected, sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資（旋轉與翻轉還原）", subtask_points: 40, is_sample: false, stdin_text: p015Case3.stdin, expected_output: p015Case3.expected, sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（多步長方形與單列矩陣）", subtask_points: 60, is_sample: false, stdin_text: p015Case4.stdin, expected_output: p015Case4.expected, sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（多步長方形與單列矩陣）", subtask_points: 60, is_sample: false, stdin_text: p015Case5.stdin, expected_output: p015Case5.expected, sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（多步長方形與單列矩陣）", subtask_points: 60, is_sample: false, stdin_text: p015Case6.stdin, expected_output: p015Case6.expected, sort_order: 6 },
    ],
  },
  {
    slug: "p016-max-sum-divisors",
    code: "P016",
    exam_ym: "2016-10",
    title: "最大和",
    difficulty: "medium",
    tags: ["二維陣列", "貪心", "整除"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "給定 `N` 群正整數，每群恰有 `M` 個正整數。從每一群中各選出 1 個數字 `t_i`，使得總和 `S = t_1 + t_2 + ... + t_N` **最大**。\n\n" +
      "請輸出：\n" +
      "1. 最大總和 `S`。\n" +
      "2. 依原本群組順序，輸出所有**可以整除 `S`** 的被選數字 `t_i`（以單一空白隔開）；若完全沒有，則輸出 `-1`。",
    input_format:
      "第 1 行有兩個正整數 `N` 與 `M`。\n" +
      "接下來 `N` 行，每行有 `M` 個正整數，代表該群的所有數字。",
    output_format:
      "第 1 行輸出最大總和 `S`。\n" +
      "第 2 行依群組順序輸出所有整除 `S` 的 `t_i`；若不存在則輸出 `-1`。",
    constraints_text: "1 <= N, M <= 20\n1 <= 數字 <= 1000",
    samples: [
      {
        input: "3 2\n1 5\n6 4\n1 1\n",
        output: "12\n6 1\n",
        explanation: "各群最大值為 5、6、1，總和 S = 12；其中 6 與 1 可整除 12。",
      },
      {
        input: "3 3\n2 2 2\n3 3 3\n2 2 2\n",
        output: "7\n-1\n",
        explanation: "各群最大值為 2、3、2，總和 S = 7，皆無法整除 7。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "要使總和最大，每一群顯然要選該群的最大值 `t_i = max(row)`。\n" +
      "先記錄 `chosen` 陣列並求出 `S = sum(chosen)`，再篩選 `[x for x in chosen if S % x == 0]`；注意同一群若重複出現最大值只算一次（因為每群只選一個）。\n\n" +
      "時間複雜度：`O(N × M)`。",
    sort_order: 16,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3 2\n1 5\n6 4\n1 1\n", expected_output: "12\n6 1\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3 3\n2 2 2\n3 3 3\n2 2 2\n", expected_output: "7\n-1\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "4 3\n1 2 4\n3 6 2\n1 1 2\n5 4 3\n", expected_output: "17\n-1\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（單群 / 重複值整除 / 全部整除）", subtask_points: 60, is_sample: false, stdin_text: "4 2\n5 10\n2 10\n1 10\n10 10\n", expected_output: "40\n10 10 10 10\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（單群 / 重複值整除 / 全部整除）", subtask_points: 60, is_sample: false, stdin_text: "1 5\n99 3 45 12 7\n", expected_output: "99\n99\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（單群 / 重複值整除 / 全部整除）", subtask_points: 60, is_sample: false, stdin_text: "5 4\n10 20 30 5\n15 30 2 1\n20 10 5 1\n10 10 10 10\n6 7 8 10\n", expected_output: "100\n20 10 10\n", sort_order: 6 },
    ],
  },
  {
    slug: "p017-secret-difference",
    code: "P017",
    exam_ym: "2017-03",
    title: "秘密差",
    difficulty: "medium",
    tags: ["字串處理", "大數", "模擬"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "定義一個十進位正整數的**奇數位和 `A`**（由右向左數第 1、3、5、... 位）與**偶數位和 `B`**（由右向左數第 2、4、6、... 位），其**秘密差**為 `|A - B|`。\n\n" +
      "例如 `263541`：`A = 6 + 5 + 1 = 12`，`B = 2 + 3 + 4 = 9`，秘密差為 `|12 - 9| = 3`。\n\n" +
      "**注意**：本題為完整版（中級），輸入數字 `X` 的位數最多可達 **1000 位**，不可直接存進 32-bit 或 64-bit 整數！",
    input_format: "輸入僅有一行，包含一個十進位正整數 `X`。",
    output_format: "輸出一行整數，代表 `X` 的秘密差。",
    constraints_text: "子題 1（40 分）：1 <= X <= 10^15\n子題 2（60 分）：X 最多 1000 位數",
    samples: [
      {
        input: "263541\n",
        output: "3\n",
        explanation: "|(6+5+1) - (2+3+4)| = |12 - 9| = 3。",
      },
      {
        input: "131\n",
        output: "1\n",
        explanation: "|(1+1) - 3| = 1。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "將輸入直接以**字串 `s`** 讀入（C++ `string s; cin >> s;`，Python `s = input().strip()`），依索引奇偶將 `int(ch)` 分別加進 `sum_a` 與 `sum_b`，最後輸出 `abs(sum_a - sum_b)`。\n" +
      "因為絕對值具有對稱性，無論由左或由右開始交替分組，結果完全相同！\n\n" +
      "時間複雜度：`O(|X|)`。",
    sort_order: 17,
    test_cases: [
      { subtask_group: 1, subtask_name: "子題 1：64-bit 可容納", subtask_points: 40, is_sample: true, stdin_text: "263541\n", expected_output: "3\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "子題 1：64-bit 可容納", subtask_points: 40, is_sample: true, stdin_text: "131\n", expected_output: "1\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "子題 1：64-bit 可容納", subtask_points: 40, is_sample: false, stdin_text: "9\n", expected_output: "9\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "子題 2：大數（超過 100 位數）", subtask_points: 60, is_sample: false, stdin_text: makeSecretDiffCase(p017Big1).stdin, expected_output: makeSecretDiffCase(p017Big1).expected, sort_order: 4 },
      { subtask_group: 2, subtask_name: "子題 2：大數（超過 100 位數）", subtask_points: 60, is_sample: false, stdin_text: makeSecretDiffCase(p017Big2).stdin, expected_output: makeSecretDiffCase(p017Big2).expected, sort_order: 5 },
      { subtask_group: 2, subtask_name: "子題 2：大數（超過 100 位數）", subtask_points: 60, is_sample: false, stdin_text: makeSecretDiffCase(p017Big3).stdin, expected_output: makeSecretDiffCase(p017Big3).expected, sort_order: 6 },
    ],
  },
  {
    slug: "p018-small-groups",
    code: "P018",
    exam_ym: "2017-03",
    title: "小群體",
    difficulty: "medium",
    tags: ["陣列", "圖論環偵測", "visited"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "有 `N` 個人，編號為 `0` 到 `N - 1`。每個人寫下他最好朋友的編號 `f[i]`（可能是他自己），題目保證 `f` 是 `0..N-1` 的一個**排列**（每個數字恰出現一次）。\n\n" +
      "從任一人出發不斷追蹤 `x -> f[x]`，最終必會回到自己，形成一個閉環（小群體）。請計算總共有幾個互不重疊的小群體。",
    input_format:
      "第 1 行包含一個正整數 `N`。\n" +
      "第 2 行包含 `N` 個以空白隔開的整數 `f[0], f[1], ..., f[N-1]`。",
    output_format: "輸出一行整數，代表小群體的總數。",
    constraints_text: "子題 1（40 分）：1 <= N <= 500\n子題 2（60 分）：1 <= N <= 20000",
    samples: [
      {
        input: "10\n4 7 2 9 6 0 8 1 5 3\n",
        output: "4\n",
        explanation: "4 個小群體：{0,4,6,8,5}、{1,7}、{2}、{3,9}。",
      },
      {
        input: "3\n0 2 1\n",
        output: "2\n",
        explanation: "2 個小群體：{0} 與 {1,2}。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "維護布林陣列 `visited[0..N-1]`（初值皆 `False`）。依序掃描 `i`：若 `!visited[i]`，表示找到一個新小群體（`count += 1`），用 `while` 迴圈沿著 `cur = f[cur]` 把整條環標記為 `True`。\n" +
      "切勿使用遞迴（在 Python 中 `N = 20000` 的大環會觸發 `RecursionError`）。\n\n" +
      "時間複雜度：`O(N)`。",
    sort_order: 18,
    test_cases: [
      { subtask_group: 1, subtask_name: "子題 1：N <= 500", subtask_points: 40, is_sample: true, stdin_text: "10\n4 7 2 9 6 0 8 1 5 3\n", expected_output: "4\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "子題 1：N <= 500", subtask_points: 40, is_sample: true, stdin_text: "3\n0 2 1\n", expected_output: "2\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "子題 1：N <= 500", subtask_points: 40, is_sample: false, stdin_text: "5\n0 1 2 3 4\n", expected_output: "5\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "子題 2：大環與 N = 20000", subtask_points: 60, is_sample: false, stdin_text: makeSmallGroupCase(Array.from({ length: 5000 }, (_, i) => (i + 1) % 5000)).stdin, expected_output: "1\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "子題 2：大環與 N = 20000", subtask_points: 60, is_sample: false, stdin_text: p018Large.stdin, expected_output: p018Large.expected, sort_order: 5 },
      { subtask_group: 2, subtask_name: "子題 2：大環與 N = 20000", subtask_points: 60, is_sample: false, stdin_text: "6\n1 2 0 4 5 3\n", expected_output: "2\n", sort_order: 6 },
    ],
  },
  {
    slug: "p019-alternating-string",
    code: "P019",
    exam_ym: "2017-10",
    title: "交錯字串",
    difficulty: "medium",
    tags: ["字串處理", "區段統計", "狀態追蹤"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "一個完全由英文字母組成的字串，稱為 **`k`-交錯字串**，若它是由**連續長度恰好為 `k` 的大寫區段**與**連續長度恰好為 `k` 的小寫區段**交替串接而成（開頭可為大寫或小寫）。\n\n" +
      "給定正整數 `k` 與字串 `S`，請找出 `S` 中最長的 `k`-交錯子字串長度（若找不到任何一段符合，輸出 `0`）。",
    input_format:
      "第 1 行包含一個正整數 `k`。\n" +
      "第 2 行包含一個只由大小寫英文字母組成的字串 `S`。",
    output_format: "輸出一行整數，代表最長的 `k`-交錯子字串長度。",
    constraints_text: "1 <= k <= |S| <= 10^5",
    samples: [
      {
        input: "1\naBBdaCCC\n",
        output: "2\n",
        explanation: "各段同大小寫長度為 [1, 2, 2, 3]，最長 1-交錯子字串為 aB，長度 2。",
      },
      {
        input: "2\naaaAAbbCCddEEE\n",
        output: "12\n",
        explanation: "其中 aaAAbbCCddEE 由 6 段長度 2 的區段交替組成，長度為 12。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "### 解題思路：壓縮為連續同大小寫區段長度陣列 `runs`\n" +
      "例如 `aaaAAbbCCddEEE` → `runs = [3, 2, 2, 2, 3]`。\n" +
      "走訪每一段 `r`：\n" +
      "- 若 `r == k`：`cur += k`\n" +
      "- 若 `r > k`：此段只能貢獻在開頭或結尾的 `k` 個字元，因此用 `cur + k` 更新答案後，重設新起點 `cur = k`！\n" +
      "- 若 `r < k`：整段中斷，`cur = 0`。\n\n" +
      "每步都記得用 `best = max(best, cur)` 更新。\n\n" +
      "時間複雜度：`O(|S|)`。",
    sort_order: 19,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "1\naBBdaCCC\n", expected_output: "2\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "2\naaaAAbbCCddEEE\n", expected_output: "12\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "1\nStRiNg\n", expected_output: "6\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（無解 / 長度>k銜接 / 單段）", subtask_points: 60, is_sample: false, stdin_text: "3\naaBBccDD\n", expected_output: "0\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（無解 / 長度>k銜接 / 單段）", subtask_points: 60, is_sample: false, stdin_text: "2\naaaAAbbCCdddEEffGGhh\n", expected_output: "10\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（無解 / 長度>k銜接 / 單段）", subtask_points: 60, is_sample: false, stdin_text: "3\nAAAAbbbCCCdddEEEf\n", expected_output: "15\n", sort_order: 6 },
    ],
  },
  {
    slug: "p020-matrix-distance-sum",
    code: "P020",
    exam_ym: "2020-01",
    title: "矩陣總和",
    difficulty: "medium",
    tags: ["二維陣列", "滑動子矩陣", "枚舉"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "定義兩個大小相同（`s × t`）的矩陣之間的**距離**為「對應位置數值不相同的元素個數」。\n\n" +
      "給定一個 `s × t` 的小矩陣 `A`、一個 `n × m` 的大矩陣 `B`（`s <= n, t <= m`）以及容許距離上限 `r`。\n" +
      "請在 `B` 的所有 `s × t` 連續子矩陣中，找出與 `A` 距離 `<= r` 的所有子矩陣，並輸出：\n" +
      "1. 符合條件的子矩陣數量。\n" +
      "2. 符合條件的子矩陣中，`|(子矩陣總和) - (A 的總和)|` 的**最小值**；若不存在任何符合條件的子矩陣則輸出 `-1`。",
    input_format:
      "第 1 行包含五個整數 `s, t, n, m, r`。\n" +
      "接下來 `s` 行，每行 `t` 個整數，代表矩陣 `A`。\n" +
      "接下來 `n` 行，每行 `m` 個整數，代表矩陣 `B`。",
    output_format:
      "第 1 行輸出符合條件的子矩陣個數。\n" +
      "第 2 行輸出最小總和差絕對值；若無符合者輸出 `-1`。",
    constraints_text: "1 <= s <= n <= 10\n1 <= t <= m <= 50\n0 <= r <= s*t\n0 <= 元素值 <= 100",
    samples: [
      {
        input: "2 2 2 3 1\n1 2\n3 4\n1 2 9\n3 5 4\n",
        output: "1\n1\n",
        explanation: "左子矩陣 [1,2;3,5] 距離為 1 <= 1，總和差 |11-10| = 1；右子矩陣距離為 4 > 1。",
      },
      {
        input: "2 2 2 2 0\n1 1\n1 1\n1 1\n1 2\n",
        output: "0\n-1\n",
        explanation: "距離要求為 0，唯一子矩陣距離為 1，因此數量 0、第二行輸出 -1。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "因為矩陣不大，直接四層迴圈枚舉子矩陣左上角 `(row, col)`（`0 <= row <= n - s`、`0 <= col <= m - t`），逐格累計相異個數 `dist` 與子矩陣總和 `sub_sum`；當 `dist <= r` 時累計 `cnt` 並更新 `min_diff = min(min_diff, abs(sub_sum - sum_a))`。\n\n" +
      "時間複雜度：`O((n - s + 1)(m - t + 1) s t)`。",
    sort_order: 20,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "2 2 2 3 1\n1 2\n3 4\n1 2 9\n3 5 4\n", expected_output: "1\n1\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "2 2 2 2 0\n1 1\n1 1\n1 1\n1 2\n", expected_output: "0\n-1\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "1 2 2 4 1\n5 6\n5 7 5 6\n1 6 5 9\n", expected_output: "4\n0\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（多組重疊 / r=s*t）", subtask_points: 60, is_sample: false, stdin_text: "2 2 3 3 4\n10 10\n10 10\n1 2 3\n4 5 6\n7 8 9\n", expected_output: "4\n12\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（多組重疊 / r=s*t）", subtask_points: 60, is_sample: false, stdin_text: "2 3 3 4 2\n1 2 3\n4 5 6\n1 2 3 0\n4 5 6 0\n1 2 9 0\n", expected_output: "1\n0\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（多組重疊 / r=s*t）", subtask_points: 60, is_sample: false, stdin_text: "1 1 2 5 0\n7\n7 1 7 2 7\n0 7 3 7 4\n", expected_output: "5\n0\n", sort_order: 6 },
    ],
  },
];
