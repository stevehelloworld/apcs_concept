import type { Difficulty, OjSampleCase } from "../types";

export interface SeedOjTestCaseInput {
  subtask_group: number;
  subtask_name: string;
  subtask_points: number;
  is_sample: boolean;
  stdin_text: string;
  expected_output: string;
  sort_order: number;
}

export interface SeedOjProblemInput {
  slug: string;
  code: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  time_limit_ms: number;
  memory_limit_mb: number;
  statement_md: string;
  input_format: string;
  output_format: string;
  constraints_text: string;
  samples: OjSampleCase[];
  starter_python: string;
  starter_cpp: string;
  editorial_md: string;
  sort_order: number;
  test_cases: SeedOjTestCaseInput[];
}

function solveKadane(nums: number[]): number {
  let best = nums[0];
  let cur = nums[0];
  for (let i = 1; i < nums.length; i += 1) {
    cur = Math.max(nums[i], cur + nums[i]);
    if (cur > best) best = cur;
  }
  return best;
}

function buildDeterministicArray(n: number, seedInit: number, bound: number): number[] {
  let s = seedInit >>> 0;
  const arr: number[] = [];
  for (let i = 0; i < n; i += 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const val = (s % (bound * 2 + 1)) - bound;
    arr.push(val);
  }
  return arr;
}

function makeMaxSubarrayCase(
  n: number,
  seedInit: number,
  bound: number
): { stdin: string; expected: string } {
  const arr = buildDeterministicArray(n, seedInit, bound);
  return {
    stdin: `${n}\n${arr.join(" ")}\n`,
    expected: `${solveKadane(arr)}\n`,
  };
}

const p003HiddenMedium = makeMaxSubarrayCase(500, 202612, 100);
const p003HiddenLarge = makeMaxSubarrayCase(12000, 991234, 500);
const p003HiddenBigSum = (() => {
  const n = 1000;
  const arr = Array.from({ length: n }, () => 1000000000);
  const bigSum = BigInt(n) * BigInt(1000000000);
  return {
    stdin: `${n}\n${arr.join(" ")}\n`,
    expected: `${bigSum.toString()}\n`,
  };
})();

export const SEED_OJ_PROBLEMS: SeedOjProblemInput[] = [
  {
    slug: "p001-score-indicators",
    code: "P001",
    title: "成績指標（APCS 實作第 1 題風格）",
    difficulty: "basic",
    tags: ["排序", "條件判斷", "陣列"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "一次考試中，總共有 `n` 位學生參加，每位學生的成績皆為 0 到 100 之間的整數。\n\n" +
      "老師希望你整理這份成績單並輸出三個關鍵指標：\n" +
      "1. 由小到大排序後的所有成績（以單一空白隔開）。\n" +
      "2. 最高不及格分數（所有 `< 60` 的成績中最大值）；若全部及格則輸出 `best case`。\n" +
      "3. 最低及格分數（所有 `>= 60` 的成績中最小值）；若全部不及格則輸出 `worst case`。",
    input_format:
      "第一行包含一個正整數 `n`，代表學生人數。\n" +
      "第二行包含 `n` 個以空白隔開的整數 `s_1, s_2, ..., s_n`，代表每位學生的成績。",
    output_format:
      "第一行輸出由小到大排序後的 `n` 個整數，彼此間以單一空白隔開（行尾不應有多餘空白）。\n" +
      "第二行輸出最高不及格分數，若不存在則輸出 `best case`。\n" +
      "第三行輸出最低及格分數，若不存在則輸出 `worst case`。",
    constraints_text: "1 <= n <= 20\n0 <= s_i <= 100",
    samples: [
      {
        input: "10\n0 11 22 33 55 66 77 99 88 44\n",
        output: "0 11 22 33 44 55 66 77 88 99\n55\n66\n",
        explanation: "小於 60 的最大數是 55；大於等於 60 的最小數是 66。",
      },
      {
        input: "1\n13\n",
        output: "13\n13\nworst case\n",
        explanation: "沒有任何及格成績，因此第三行輸出 worst case。",
      },
    ],
    starter_python: `import sys

def main():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    scores = sorted(map(int, data[1:1 + n]))

    # TODO: 輸出排序後成績、最高不及格分數、最低及格分數
    print(" ".join(map(str, scores)))

if __name__ == "__main__":
    main()
`,
    starter_cpp: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> scores(n);
    for (int i = 0; i < n; i++) cin >> scores[i];
    sort(scores.begin(), scores.end());

    // TODO: 輸出排序後成績、最高不及格分數、最低及格分數
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << ' ';
        cout << scores[i];
    }
    cout << '\\n';
    return 0;
}
`,
    editorial_md:
      "### 解題思路\n" +
      "1. 將 `n` 個成績讀入陣列並由小到大排序。\n" +
      "2. 用兩個陣列（或兩個變數 `max_fail`、`min_pass`）分別記錄 `< 60` 的最大值與 `>= 60` 的最小值。\n" +
      "3. **特別注意邊界條件**：分數剛好等於 `60` 屬於及格！若某類為空，才分別輸出 `best case` 或 `worst case`。\n\n" +
      "時間複雜度：`O(n log n)`。",
    sort_order: 1,
    test_cases: [
      {
        subtask_group: 1,
        subtask_name: "基本測資（含範例與常規分布）",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "10\n0 11 22 33 55 66 77 99 88 44\n",
        expected_output: "0 11 22 33 44 55 66 77 88 99\n55\n66\n",
        sort_order: 1,
      },
      {
        subtask_group: 1,
        subtask_name: "基本測資（含範例與常規分布）",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "1\n13\n",
        expected_output: "13\n13\nworst case\n",
        sort_order: 2,
      },
      {
        subtask_group: 1,
        subtask_name: "基本測資（含範例與常規分布）",
        subtask_points: 40,
        is_sample: false,
        stdin_text: "5\n40 80 20 90 50\n",
        expected_output: "20 40 50 80 90\n50\n80\n",
        sort_order: 3,
      },
      {
        subtask_group: 2,
        subtask_name: "進階邊界測資（全及格 / 臨界 60 / 重複值）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "4\n60 75 80 100\n",
        expected_output: "60 75 80 100\nbest case\n60\n",
        sort_order: 4,
      },
      {
        subtask_group: 2,
        subtask_name: "進階邊界測資（全及格 / 臨界 60 / 重複值）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "6\n59 60 59 60 0 100\n",
        expected_output: "0 59 59 60 60 100\n59\n60\n",
        sort_order: 5,
      },
      {
        subtask_group: 2,
        subtask_name: "進階邊界測資（全及格 / 臨界 60 / 重複值）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "3\n0 0 59\n",
        expected_output: "0 0 59\n59\nworst case\n",
        sort_order: 6,
      },
    ],
  },
  {
    slug: "p002-triangle-type",
    code: "P002",
    title: "三角形辨別（APCS 實作第 1 題風格）",
    difficulty: "basic",
    tags: ["排序", "條件判斷", "幾何"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "給定三個正整數代表三條線段的長度，請先將這三個長度由小到大排序輸出，再判斷它們是否能構成三角形，並依角度分類輸出：\n" +
      "- 若 `a + b <= c`：輸出 `No`\n" +
      "- 若 `a^2 + b^2 < c^2`：輸出 `Obtuse`（鈍角三角形）\n" +
      "- 若 `a^2 + b^2 == c^2`：輸出 `Right`（直角三角形）\n" +
      "- 若 `a^2 + b^2 > c^2`：輸出 `Acute`（銳角三角形）",
    input_format: "輸入僅有一行，包含三個以空白隔開的正整數。",
    output_format:
      "第一行輸出由小到大排序後的三個整數，以單一空白隔開。\n" +
      "第二行輸出判斷結果：`No`、`Obtuse`、`Right` 或 `Acute`（注意大小寫）。",
    constraints_text: "1 <= 邊長 <= 30000",
    samples: [
      {
        input: "3 4 5\n",
        output: "3 4 5\nRight\n",
        explanation: "3^2 + 4^2 = 5^2，為直角三角形。",
      },
      {
        input: "101 100 99\n",
        output: "99 100 101\nAcute\n",
        explanation: "排序後為 99, 100, 101，且 99^2 + 100^2 > 101^2，為銳角三角形。",
      },
    ],
    starter_python: `import sys

def main():
    a, b, c = sorted(map(int, sys.stdin.read().split()))
    print(a, b, c)
    # TODO: 輸出 No / Obtuse / Right / Acute

if __name__ == "__main__":
    main()
`,
    starter_cpp: `#include <algorithm>
#include <iostream>
using namespace std;

int main() {
    long long s[3];
    if (!(cin >> s[0] >> s[1] >> s[2])) return 0;
    sort(s, s + 3);
    long long a = s[0], b = s[1], c = s[2];
    cout << a << ' ' << b << ' ' << c << '\\n';

    // TODO: 輸出 No / Obtuse / Right / Acute
    return 0;
}
`,
    editorial_md:
      "### 解題思路\n" +
      "先將三邊長排序令 `a <= b <= c`，只需檢查一次 `a + b <= c` 即可排除無法構成三角形的情況（含退化成直線）。\n" +
      "接著使用整數平方比較 `a*a + b*b` 與 `c*c`，完全避免浮點數誤差；C++ 建議使用 `long long` 預防較大邊長平方溢位。\n\n" +
      "時間複雜度：`O(1)`。",
    sort_order: 2,
    test_cases: [
      {
        subtask_group: 1,
        subtask_name: "基本測資（含範例與常見三邊）",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "3 4 5\n",
        expected_output: "3 4 5\nRight\n",
        sort_order: 1,
      },
      {
        subtask_group: 1,
        subtask_name: "基本測資（含範例與常見三邊）",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "101 100 99\n",
        expected_output: "99 100 101\nAcute\n",
        sort_order: 2,
      },
      {
        subtask_group: 1,
        subtask_name: "基本測資（含範例與常見三邊）",
        subtask_points: 40,
        is_sample: false,
        stdin_text: "7 5 3\n",
        expected_output: "3 5 7\nObtuse\n",
        sort_order: 3,
      },
      {
        subtask_group: 2,
        subtask_name: "進階邊界測資（退化共線 / 等腰 / 大數平方）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "10 5 5\n",
        expected_output: "5 5 10\nNo\n",
        sort_order: 4,
      },
      {
        subtask_group: 2,
        subtask_name: "進階邊界測資（退化共線 / 等腰 / 大數平方）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "25 24 7\n",
        expected_output: "7 24 25\nRight\n",
        sort_order: 5,
      },
      {
        subtask_group: 2,
        subtask_name: "進階邊界測資（退化共線 / 等腰 / 大數平方）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "30000 30000 30000\n",
        expected_output: "30000 30000 30000\nAcute\n",
        sort_order: 6,
      },
    ],
  },
  {
    slug: "p003-max-subarray",
    code: "P003",
    title: "最大區間總和（前綴和 / Kadane）",
    difficulty: "medium",
    tags: ["動態規劃", "前綴和", "時間複雜度"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "給你一個長度為 `N` 的整數數列 `a_1, a_2, ..., a_N`（元素可能為負數、零或正數）。\n\n" +
      "請找出其中一段**至少包含 1 個元素**的連續子陣列，使得該子陣列的元素總和最大，並輸出這個最大總和。\n\n" +
      "提示：暴力雙層迴圈 `O(N^2)` 可以拿到子題 1 的 40 分，但子題 2 的 `N = 12000` 需要 `O(N)` 演算法（如 Kadane 或前綴最小值）以及注意 64-bit 整數範圍。",
    input_format:
      "第一行包含一個正整數 `N`。\n" +
      "第二行包含 `N` 個以空白隔開的整數 `a_1, a_2, ..., a_N`。",
    output_format: "輸出一行，包含一個整數，代表最大連續子陣列總和。",
    constraints_text:
      "子題 1（40 分）：1 <= N <= 500，|a_i| <= 10^4\n" +
      "子題 2（60 分）：1 <= N <= 12000，|a_i| <= 10^9",
    samples: [
      {
        input: "9\n-2 1 -3 4 -1 2 1 -5 4\n",
        output: "6\n",
        explanation: "連續子陣列 [4, -1, 2, 1] 的總和最大，為 6。",
      },
      {
        input: "4\n-8 -3 -6 -2\n",
        output: "-2\n",
        explanation: "至少須選 1 個元素，因此答案為最大的單一負數 -2。",
      },
    ],
    starter_python: `import sys

def main():
    data = list(map(int, sys.stdin.read().split()))
    if not data:
        return
    n = data[0]
    arr = data[1:1 + n]

    # TODO: 使用 O(N) Kadane 演算法求最大連續區間總和
    print(arr[0])

if __name__ == "__main__":
    main()
`,
    starter_cpp: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 使用 O(N) Kadane 演算法求最大連續區間總和（注意 long long）
    cout << a[0] << '\\n';
    return 0;
}
`,
    editorial_md:
      "### 解題思路（Kadane 演算法）\n" +
      "定義 `cur` 為「以目前位置 `i` 結尾」的最大連續區間總和：\n" +
      "- `cur = max(a[i], cur + a[i])`\n" +
      "- `best = max(best, cur)`\n\n" +
      "**常見陷阱**：\n" +
      "1. 若將 `best` 初始化為 `0`，全負數測資會錯輸出 `0`（應初始化為 `a[0]`）。\n" +
      "2. 子題 2 的總和可超過 `2^31 - 1`（32-bit `int` 上限），C++ 務必使用 `long long`。\n\n" +
      "時間複雜度：`O(N)`，空間複雜度：`O(1)`。",
    sort_order: 3,
    test_cases: [
      {
        subtask_group: 1,
        subtask_name: "子題 1：N <= 500",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "9\n-2 1 -3 4 -1 2 1 -5 4\n",
        expected_output: "6\n",
        sort_order: 1,
      },
      {
        subtask_group: 1,
        subtask_name: "子題 1：N <= 500",
        subtask_points: 40,
        is_sample: true,
        stdin_text: "4\n-8 -3 -6 -2\n",
        expected_output: "-2\n",
        sort_order: 2,
      },
      {
        subtask_group: 1,
        subtask_name: "子題 1：N <= 500",
        subtask_points: 40,
        is_sample: false,
        stdin_text: p003HiddenMedium.stdin,
        expected_output: p003HiddenMedium.expected,
        sort_order: 3,
      },
      {
        subtask_group: 2,
        subtask_name: "子題 2：效能與 64-bit 整數（N <= 12000）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: p003HiddenLarge.stdin,
        expected_output: p003HiddenLarge.expected,
        sort_order: 4,
      },
      {
        subtask_group: 2,
        subtask_name: "子題 2：效能與 64-bit 整數（N <= 12000）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: p003HiddenBigSum.stdin,
        expected_output: p003HiddenBigSum.expected,
        sort_order: 5,
      },
      {
        subtask_group: 2,
        subtask_name: "子題 2：效能與 64-bit 整數（N <= 12000）",
        subtask_points: 60,
        is_sample: false,
        stdin_text: "5\n0 -1 -2 0 -3\n",
        expected_output: "0\n",
        sort_order: 6,
      },
    ],
  },
];
