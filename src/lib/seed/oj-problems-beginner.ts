import type { SeedOjProblemInput } from "./oj-problems";

export const SEED_OJ_BEGINNER_PROBLEMS: SeedOjProblemInput[] = [
  {
    slug: "p004-logic-operators",
    code: "P004",
    exam_ym: "2017-10",
    title: "邏輯運算子",
    difficulty: "basic",
    tags: ["布林邏輯", "條件判斷"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "定義三種二元邏輯運算子 `AND`、`OR`、`XOR`：對兩個整數 `a` 與 `b`，將 `0` 視為 `False`、非 `0` 視為 `True`，運算結果為 `0` 或 `1`。\n\n" +
      "給定 `a`、`b` 與期望結果 `r`（`0` 或 `1`），請依序輸出所有能讓 `a op b == r` 成立的運算子名稱（順序固定為 `AND`、`OR`、`XOR`）；若皆不成立則輸出 `IMPOSSIBLE`。",
    input_format: "輸入僅有一行，包含三個整數 `a`、`b`、`r`（以空白隔開）。",
    output_format:
      "由上而下依序輸出符合條件的運算子（每行一個），若無任何運算子符合則輸出 `IMPOSSIBLE`。",
    constraints_text: "0 <= a, b <= 10^9\nr in {0, 1}",
    samples: [
      {
        input: "0 0 0\n",
        output: "AND\nOR\nXOR\n",
        explanation: "False 與 False 做 AND、OR、XOR 結果皆為 0。",
      },
      {
        input: "3 0 1\n",
        output: "OR\nXOR\n",
        explanation: "3 視為 True、0 視為 False，OR 與 XOR 結果皆為 1。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "先將 `a`、`b` 正規化為布林值：`x = (a != 0)`、`y = (b != 0)`、`target = (r == 1)`。\n" +
      "依序檢查 `(x and y) == target`、`(x or y) == target`、`(x != y) == target`，若都沒印出就輸出 `IMPOSSIBLE`。\n\n" +
      "時間複雜度：`O(1)`。",
    sort_order: 4,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資（0/1 輸入）", subtask_points: 40, is_sample: true, stdin_text: "0 0 0\n", expected_output: "AND\nOR\nXOR\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資（0/1 輸入）", subtask_points: 40, is_sample: true, stdin_text: "3 0 1\n", expected_output: "OR\nXOR\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資（0/1 輸入）", subtask_points: 40, is_sample: false, stdin_text: "1 1 1\n", expected_output: "AND\nOR\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（非 0 大整數與無解）", subtask_points: 60, is_sample: false, stdin_text: "0 0 1\n", expected_output: "IMPOSSIBLE\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（非 0 大整數與無解）", subtask_points: 60, is_sample: false, stdin_text: "1000000000 42 0\n", expected_output: "XOR\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（非 0 大整數與無解）", subtask_points: 60, is_sample: false, stdin_text: "0 999 0\n", expected_output: "AND\n", sort_order: 6 },
    ],
  },
  {
    slug: "p005-basketball-game",
    code: "P005",
    exam_ym: "2019-06",
    title: "籃球比賽",
    difficulty: "basic",
    tags: ["模擬", "條件判斷", "加總"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "兩支球隊（主隊與客隊）進行兩場籃球賽，每場比賽共打四節。\n\n" +
      "請計算每場比賽主隊與客隊的四節總分，依格式 `主隊總分:客隊總分` 輸出，最後一行輸出主隊在兩場比賽的整體戰績：\n" +
      "- 兩場皆贏：`Win`\n" +
      "- 兩場皆輸：`Lose`\n" +
      "- 一勝一負（或平手）：`Tie`",
    input_format:
      "共四行，每行四個非負整數（以空白隔開），代表四節得分：\n" +
      "- 第 1 行：第 1 場主隊得分\n" +
      "- 第 2 行：第 1 場客隊得分\n" +
      "- 第 3 行：第 2 場主隊得分\n" +
      "- 第 4 行：第 2 場客隊得分",
    output_format:
      "第 1 行輸出 `h1:a1`（冒號兩側無空白）。\n" +
      "第 2 行輸出 `h2:a2`。\n" +
      "第 3 行輸出 `Win`、`Lose` 或 `Tie`。",
    constraints_text: "0 <= 單節得分 <= 100",
    samples: [
      {
        input: "87 87 87 87\n78 78 78 78\n87 87 87 87\n78 78 78 78\n",
        output: "348:312\n348:312\nWin\n",
        explanation: "主隊兩場皆以 348:312 獲勝，總戰績為 Win。",
      },
      {
        input: "20 20 20 20\n25 25 25 25\n30 30 30 30\n25 25 25 25\n",
        output: "80:100\n120:100\nTie\n",
        explanation: "第一場負、第二場勝，整體為 Tie。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "分別加總四行數字得到 `h1, a1, h2, a2`，印出 `h1:a1` 與 `h2:a2`。\n" +
      "用 `home_wins = (h1 > a1) + (h2 > a2)`、`away_wins = (a1 > h1) + (a2 > h2)`（或直接判斷兩場皆贏 / 兩場皆輸），即可清楚區分 `Win` / `Lose` / `Tie`。\n\n" +
      "時間複雜度：`O(1)`。",
    sort_order: 5,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資（勝負分明）", subtask_points: 40, is_sample: true, stdin_text: "87 87 87 87\n78 78 78 78\n87 87 87 87\n78 78 78 78\n", expected_output: "348:312\n348:312\nWin\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資（勝負分明）", subtask_points: 40, is_sample: true, stdin_text: "20 20 20 20\n25 25 25 25\n30 30 30 30\n25 25 25 25\n", expected_output: "80:100\n120:100\nTie\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資（勝負分明）", subtask_points: 40, is_sample: false, stdin_text: "10 12 15 18\n20 20 20 20\n14 14 14 14\n18 19 20 21\n", expected_output: "55:80\n56:78\nLose\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（單場 0 分 / 單場平手）", subtask_points: 60, is_sample: false, stdin_text: "0 0 0 0\n0 0 0 0\n10 10 10 10\n5 5 5 5\n", expected_output: "0:0\n40:20\nTie\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（單場 0 分 / 單場平手）", subtask_points: 60, is_sample: false, stdin_text: "100 100 100 100\n99 100 100 100\n25 25 25 26\n25 25 25 25\n", expected_output: "400:399\n101:100\nWin\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（單場 0 分 / 單場平手）", subtask_points: 60, is_sample: false, stdin_text: "10 20 30 40\n40 30 20 10\n5 5 5 5\n6 6 6 6\n", expected_output: "100:100\n20:24\nTie\n", sort_order: 6 },
    ],
  },
  {
    slug: "p006-manpower-allocation",
    code: "P006",
    exam_ym: "2020-10",
    title: "人力分配",
    difficulty: "basic",
    tags: ["窮舉", "迴圈", "數學"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "公司有 `n` 位員工，要全部分配到工廠 1 與工廠 2（設人數分別為 `x_1` 與 `x_2`，皆為非負整數且 `x_1 + x_2 = n`）。\n\n" +
      "兩個工廠的收益函數分別為：\n" +
      "- `Y_1 = a_1 x_1^2 + b_1 x_1 + c_1`\n" +
      "- `Y_2 = a_2 x_2^2 + b_2 x_2 + c_2`\n\n" +
      "請計算總收益 `Y_1 + Y_2` 的**最大值**。",
    input_format:
      "第 1 行包含三個整數 `a_1, b_1, c_1`。\n" +
      "第 2 行包含三個整數 `a_2, b_2, c_2`。\n" +
      "第 3 行包含一個正整數 `n`。",
    output_format: "輸出一行整數，代表最大總收益（可能為負數）。",
    constraints_text: "-100 <= a_i, b_i, c_i <= 100\n1 <= n <= 100",
    samples: [
      {
        input: "2 -1 3\n4 -5 2\n2\n",
        output: "11\n",
        explanation: "x_1 = 0, x_2 = 2 時，Y_1 = 3, Y_2 = 8，總和 11 為最大。",
      },
      {
        input: "-1 10 0\n-1 10 0\n10\n",
        output: "50\n",
        explanation: "x_1 = 5, x_2 = 5 時，Y_1 = 25, Y_2 = 25，總和 50 為最大。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "因為 `n <= 100` 且 `x_2 = n - x_1`，直接枚舉 `x_1` 從 `0` 到 `n`（含端點），計算總收益並更新最大值即可。\n" +
      "**常見陷阱**：不可把最大值初值設為 `0`，因為所有分配組合的總收益可能都是負數。\n\n" +
      "時間複雜度：`O(n)`。",
    sort_order: 6,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "2 -1 3\n4 -5 2\n2\n", expected_output: "11\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "-1 10 0\n-1 10 0\n10\n", expected_output: "50\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "1 0 0\n1 0 0\n5\n", expected_output: "25\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（全負收益 / 極端係數）", subtask_points: 60, is_sample: false, stdin_text: "-2 -3 -10\n-1 -5 -20\n5\n", expected_output: "-68\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（全負收益 / 極端係數）", subtask_points: 60, is_sample: false, stdin_text: "-1 100 -50\n-2 80 10\n60\n", expected_output: "3193\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（全負收益 / 極端係數）", subtask_points: 60, is_sample: false, stdin_text: "100 100 100\n-100 -100 -100\n100\n", expected_output: "1010000\n", sort_order: 6 },
    ],
  },
  {
    slug: "p007-purchasing-power",
    code: "P007",
    exam_ym: "2021-01",
    title: "購買力",
    difficulty: "basic",
    tags: ["迴圈", "條件判斷", "統計"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "市場上有 `n` 個商品，已知每個商品近 3 天的價格。你決定買下所有價格波動較大的商品：只要該商品 3 天價格的**最大值與最小值之差 `>= d`**，就會以這 3 天價格的平均值買下該商品（題目保證符合條件者的 3 天總和必可被 3 整除）。\n\n" +
      "請輸出總共買下的商品數量以及總花費。",
    input_format:
      "第 1 行有兩個整數 `n` 與 `d`。\n" +
      "接下來 `n` 行，每行有 3 個整數，代表該商品近 3 天的價格。",
    output_format: "輸出一行，包含兩個整數（以空白隔開）：購買的商品數量與總花費。",
    constraints_text: "1 <= n <= 100\n1 <= d <= 100\n0 <= 價格 <= 1000",
    samples: [
      {
        input: "3 5\n10 15 20\n5 6 7\n30 30 30\n",
        output: "1 15\n",
        explanation: "只有第 1 個商品價差 20 - 10 = 10 >= 5，平均價格為 15。",
      },
      {
        input: "2 10\n10 11 12\n20 22 24\n",
        output: "0 0\n",
        explanation: "沒有商品價差達到 10，數量與總花費皆為 0。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "逐筆讀入 3 個價格，求出 `hi = max(p1, p2, p3)` 與 `lo = min(p1, p2, p3)`；若 `hi - lo >= d`，則 `count += 1` 且 `total += (p1 + p2 + p3) // 3`。\n\n" +
      "時間複雜度：`O(n)`。",
    sort_order: 7,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3 5\n10 15 20\n5 6 7\n30 30 30\n", expected_output: "1 15\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "2 10\n10 11 12\n20 22 24\n", expected_output: "0 0\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "4 10\n10 20 15\n50 50 62\n1 2 3\n100 90 80\n", expected_output: "3 159\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（臨界相等 / 0 元 / 全買）", subtask_points: 60, is_sample: false, stdin_text: "3 1\n0 1 2\n100 100 100\n5 6 4\n", expected_output: "2 6\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（臨界相等 / 0 元 / 全買）", subtask_points: 60, is_sample: false, stdin_text: "5 3\n1000 997 1000\n3 0 6\n99 96 102\n40 43 40\n10 11 12\n", expected_output: "4 1142\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（臨界相等 / 0 元 / 全買）", subtask_points: 60, is_sample: false, stdin_text: "1 100\n0 50 100\n", expected_output: "1 50\n", sort_order: 6 },
    ],
  },
  {
    slug: "p008-fence-repair",
    code: "P008",
    exam_ym: "2021-11",
    title: "修補圍籬",
    difficulty: "basic",
    tags: ["陣列", "邊界判斷"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "農場有一排寬度為 `n` 的圍籬，高度依序為 `h_1, h_2, ..., h_n`。其中高度為 `0` 代表被吹斷的圍籬。\n\n" +
      "修補規則如下：\n" +
      "- 若斷掉的圍籬在兩端（只有一側相鄰圍籬），取該側鄰居的高度填補。\n" +
      "- 若在中間（左右都有鄰居），取左右兩側鄰居高度的**較小值**填補。\n\n" +
      "題目保證**不會有兩片相鄰的圍籬同時為 `0`**。請輸出修補所有斷掉圍籬所需的總高度。",
    input_format:
      "第 1 行包含一個整數 `n`。\n" +
      "第 2 行包含 `n` 個以空白隔開的整數 `h_1, h_2, ..., h_n`。",
    output_format: "輸出一行整數，代表修補總成本。",
    constraints_text: "3 <= n <= 100\n0 <= h_i <= 100",
    samples: [
      {
        input: "3\n2 0 4\n",
        output: "2\n",
        explanation: "中間 0 的左右鄰居為 2 與 4，取較小值 2。",
      },
      {
        input: "9\n0 5 3 0 6 4 0 1 0\n",
        output: "10\n",
        explanation: "四個 0 的修補高度分別為 5、3、1、1，總和為 10。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "遍歷每個索引 `i`：當 `h[i] == 0` 時：\n" +
      "- `i == 0`：加 `h[1]`\n" +
      "- `i == n - 1`：加 `h[n - 2]`\n" +
      "- 其餘：加 `min(h[i - 1], h[i + 1])`\n\n" +
      "時間複雜度：`O(n)`。",
    sort_order: 8,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3\n2 0 4\n", expected_output: "2\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "9\n0 5 3 0 6 4 0 1 0\n", expected_output: "10\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "5\n1 2 3 4 5\n", expected_output: "0\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（端點連斷 / 滿值）", subtask_points: 60, is_sample: false, stdin_text: "3\n0 7 0\n", expected_output: "14\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（端點連斷 / 滿值）", subtask_points: 60, is_sample: false, stdin_text: "7\n0 100 0 100 0 100 0\n", expected_output: "400\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（端點連斷 / 滿值）", subtask_points: 60, is_sample: false, stdin_text: "6\n5 0 2 8 0 1\n", expected_output: "3\n", sort_order: 6 },
    ],
  },
  {
    slug: "p009-stock-trading",
    code: "P009",
    exam_ym: "2022-01",
    title: "程式交易",
    difficulty: "basic",
    tags: ["模擬", "狀態機", "陣列"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "小明以單一股票歷史價格 `a_1, a_2, ..., a_n` 執行自動化交易策略（同時最多持有一張）：\n" +
      "1. 一開始在時間點 `1` 以價格 `a_1` 買進（進入「持有」狀態）。\n" +
      "2. 若目前持有股票且買進價為 `x`，當某日價格 `y >= x + D` 時立即賣出，累積獲利 `y - x`，並記錄此次賣出價 `x = y`。\n" +
      "3. 若目前空手且上次賣出價為 `x`，當某日價格 `y <= x - D` 時立即買進，並記錄此次買進價 `x = y`。\n\n" +
      "請輸出全部時間結束後的累積總利潤（未賣出的持股不計損益）。",
    input_format:
      "第 1 行有兩個整數 `n` 與 `D`。\n" +
      "第 2 行有 `n` 個整數 `a_1, a_2, ..., a_n`。",
    output_format: "輸出一行整數，代表總利潤。",
    constraints_text: "1 <= n <= 100\n1 <= D <= 100\n1 <= a_i <= 1000",
    samples: [
      {
        input: "3 10\n50 20 45\n",
        output: "0\n",
        explanation: "買進價 50，後續價格皆未達 60，因此沒有賣出，利潤為 0。",
      },
      {
        input: "6 10\n30 40 25 35 10 20\n",
        output: "30\n",
        explanation: "30買→40賣(+10)→25買→35賣(+10)→10買→20賣(+10)，總利潤 30。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "維護兩個變數：`holding`（是否持有，初值 `True`）與 `ref`（最近一次買進或賣出價，初值 `a[0]`）。\n" +
      "依序掃描 `a[1:]`，符合賣出或買進條件時立即切換 `holding` 並更新 `ref` 與 `profit`。\n\n" +
      "時間複雜度：`O(n)`。",
    sort_order: 9,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3 10\n50 20 45\n", expected_output: "0\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "6 10\n30 40 25 35 10 20\n", expected_output: "30\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "4 5\n10 20 12 30\n", expected_output: "28\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（單筆 / 連續跳空 / 臨界相等）", subtask_points: 60, is_sample: false, stdin_text: "1 5\n100\n", expected_output: "0\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（單筆 / 連續跳空 / 臨界相等）", subtask_points: 60, is_sample: false, stdin_text: "7 5\n10 15 10 14 20 15 25\n", expected_output: "25\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（單筆 / 連續跳空 / 臨界相等）", subtask_points: 60, is_sample: false, stdin_text: "5 20\n50 80 70 50 100\n", expected_output: "80\n", sort_order: 6 },
    ],
  },
  {
    slug: "p010-bus-stops",
    code: "P010",
    exam_ym: "2022-10",
    title: "巴士站牌",
    difficulty: "basic",
    tags: ["模擬", "曼哈頓距離", "極值"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "公車路線依序經過 `n` 個站牌，第 `i` 個站牌的平面座標為 `(x_i, y_i)`。相鄰兩站之間的距離定義為**曼哈頓距離**：\n" +
      "`d = |x_{i+1} - x_i| + |y_{i+1} - y_i|`\n\n" +
      "請找出所有相鄰站牌距離中的**最大值**與**最小值**。",
    input_format:
      "第 1 行包含一個整數 `n`。\n" +
      "接下來 `n` 行，每行有兩個整數 `x_i, y_i`，依序代表各站牌座標。",
    output_format: "輸出一行，包含兩個整數（以空白隔開）：最大距離與最小距離。",
    constraints_text: "2 <= n <= 100\n-1000 <= x_i, y_i <= 1000",
    samples: [
      {
        input: "3\n1 1\n2 4\n5 1\n",
        output: "6 4\n",
        explanation: "距離依序為 |2-1|+|4-1| = 4 與 |5-2|+|1-4| = 6，最大 6、最小 4。",
      },
      {
        input: "4\n0 0\n0 5\n0 5\n-3 5\n",
        output: "5 0\n",
        explanation: "相鄰距離依序為 5、0、3。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "依序讀入相鄰兩點並計算 `d = abs(x2 - x1) + abs(y2 - y1)`，維護 `max_d` 與 `min_d`（可由第一段距離初始化，或設為極小／極大值）。\n\n" +
      "時間複雜度：`O(n)`。",
    sort_order: 10,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3\n1 1\n2 4\n5 1\n", expected_output: "6 4\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "4\n0 0\n0 5\n0 5\n-3 5\n", expected_output: "5 0\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "2\n-10 20\n30 -15\n", expected_output: "75 75\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（負座標 / 重合站牌 / 極值）", subtask_points: 60, is_sample: false, stdin_text: "4\n-1000 -1000\n1000 1000\n999 1000\n1000 1000\n", expected_output: "4000 1\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（負座標 / 重合站牌 / 極值）", subtask_points: 60, is_sample: false, stdin_text: "5\n5 5\n5 5\n5 5\n5 5\n5 5\n", expected_output: "0 0\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（負座標 / 重合站牌 / 極值）", subtask_points: 60, is_sample: false, stdin_text: "4\n-5 -2\n-8 4\n10 -3\n2 -3\n", expected_output: "25 8\n", sort_order: 6 },
    ],
  },
  {
    slug: "p011-programming-exam",
    code: "P011",
    exam_ym: "2023-01",
    title: "程式考試",
    difficulty: "basic",
    tags: ["模擬", "條件判斷", "極值"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "一位學生在一場程式考試中共有 `K` 次提交紀錄，第 `i` 次提交包含時間點 `t_i` 與分數 `s_i`（若該次結果為嚴重錯誤，則 `s_i = -1`）。\n\n" +
      "總分計算公式如下：\n" +
      "`總分 = max(0, 最高分數 - 總提交次數 K - 嚴重錯誤次數 * 2)`\n\n" +
      "請輸出該學生的最終總分，以及**第一次**獲得最高分數的時間點。",
    input_format:
      "第 1 行包含一個正整數 `K`。\n" +
      "接下來 `K` 行，每行包含兩個整數 `t_i, s_i`（保證 `t_i` 嚴格遞增）。",
    output_format: "輸出一行，包含兩個整數（以空白隔開）：最終總分與第一次獲得最高分的時間點。",
    constraints_text: "1 <= K <= 100\n0 <= t_i <= 1000\ns_i = -1 或 0 <= s_i <= 100",
    samples: [
      {
        input: "5\n3 87\n2 87\n1 87\n4 87\n5 87\n",
        output: "82 3\n",
        explanation: "最高分 87（第一次出現在第 1 筆時間 3），總分 87 - 5 - 0 = 82。",
      },
      {
        input: "3\n10 -1\n20 -1\n30 5\n",
        output: "0 30\n",
        explanation: "最高分 5、嚴重錯誤 2 次，5 - 3 - 4 = -2，扣到最低為 0。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "初始化 `best_score = -2`、`best_time = 0`、`severe = 0`。\n" +
      "只有當 `s > best_score`（**嚴格大於**，才會保留「第一次」達到的時間點）時才更新 `best_score` 與 `best_time`；若 `s == -1` 則 `severe += 1`。\n" +
      "最後以 `max(0, best_score - K - severe * 2)` 輸出。\n\n" +
      "時間複雜度：`O(K)`。",
    sort_order: 11,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "5\n3 87\n2 87\n1 87\n4 87\n5 87\n", expected_output: "82 3\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3\n10 -1\n20 -1\n30 5\n", expected_output: "0 30\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "4\n10 50\n20 80\n30 80\n40 60\n", expected_output: "76 20\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（全嚴重錯誤 / 0 分 / 負總分截零）", subtask_points: 60, is_sample: false, stdin_text: "3\n5 -1\n12 -1\n19 -1\n", expected_output: "0 5\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（全嚴重錯誤 / 0 分 / 負總分截零）", subtask_points: 60, is_sample: false, stdin_text: "6\n1 0\n5 -1\n8 100\n15 99\n22 -1\n30 100\n", expected_output: "90 8\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（全嚴重錯誤 / 0 分 / 負總分截零）", subtask_points: 60, is_sample: false, stdin_text: "1\n42 100\n", expected_output: "99 42\n", sort_order: 6 },
    ],
  },
  {
    slug: "p012-stunt-show",
    code: "P012",
    exam_ym: "2024-06",
    title: "特技表演",
    difficulty: "basic",
    tags: ["陣列", "連續區間", "迴圈"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "城鎮有 `n` 棟高樓，樓高依序為 `h_1, h_2, ..., h_n`。高空特技表演從某棟大樓往右側滑翔，沿途經過的樓高必須**嚴格遞減**（`h_i > h_{i+1}`）。\n\n" +
      "請找出最長的連續嚴格遞減區間包含幾棟大樓。",
    input_format:
      "第 1 行包含一個正整數 `n`。\n" +
      "第 2 行包含 `n` 個以空白隔開的正整數 `h_1, h_2, ..., h_n`。",
    output_format: "輸出一行整數，代表最長的滑翔路徑棟數。",
    constraints_text: "1 <= n <= 1000\n1 <= h_i <= 10^6",
    samples: [
      {
        input: "6\n10 8 5 7 6 4\n",
        output: "3\n",
        explanation: "[10, 8, 5] 與 [7, 6, 4] 長度皆為 3。",
      },
      {
        input: "4\n1 2 3 4\n",
        output: "1\n",
        explanation: "高度嚴格遞增，最長只能停在單一棟樓，長度為 1。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "從左到右維護目前連續遞減長度 `cur`（初值 `1`）與答案 `best`（初值 `1`）：\n" +
      "- 若 `h[i] < h[i - 1]`，則 `cur += 1`\n" +
      "- 否則重設 `cur = 1`\n" +
      "- 每步更新 `best = max(best, cur)`\n\n" +
      "**特別注意**：相等樓高（`h[i] == h[i - 1]`）**不算**嚴格遞減！\n\n" +
      "時間複雜度：`O(n)`。",
    sort_order: 12,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "6\n10 8 5 7 6 4\n", expected_output: "3\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "4\n1 2 3 4\n", expected_output: "1\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "7\n9 7 5 3 1 2 0\n", expected_output: "5\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（單棟 / 相同高度 / 結尾最長）", subtask_points: 60, is_sample: false, stdin_text: "1\n50\n", expected_output: "1\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（單棟 / 相同高度 / 結尾最長）", subtask_points: 60, is_sample: false, stdin_text: "6\n10 10 9 9 8 7\n", expected_output: "3\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（單棟 / 相同高度 / 結尾最長）", subtask_points: 60, is_sample: false, stdin_text: "8\n3 2 1 100 90 80 70 60\n", expected_output: "5\n", sort_order: 6 },
    ],
  },
  {
    slug: "p013-watch-out-traps",
    code: "P013",
    exam_ym: "2025-06",
    title: "小心陷阱",
    difficulty: "basic",
    tags: ["模擬", "while 迴圈", "整除"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "在一維數線上進行一場模擬遊戲：\n" +
      "- 初始位置 `p = 0`，初始生命值 `v = k`。\n" +
      "- 每回合先往右跳 `v` 格（`p = p + v`）。\n" +
      "- 移動後，若 `p` 是 `x_1` 的倍數，生命值減少 `y_1`；若 `p` 是 `x_2` 的倍數，生命值減少 `y_2`（**若同時為兩者倍數，共減少 `y_1 + y_2`**）。\n" +
      "- 當 `v <= 0` 時遊戲立即結束，輸出結束時的位置 `p`。",
    input_format:
      "第 1 行包含一個整數 `k`（初始生命值）。\n" +
      "第 2 行包含兩個整數 `x_1, y_1`。\n" +
      "第 3 行包含兩個整數 `x_2, y_2`。",
    output_format: "輸出一行整數，代表遊戲結束時的位置 `p`。",
    constraints_text: "1 <= k <= 20\n1 <= x_1, x_2 <= 10\n1 <= y_1, y_2 <= 20",
    samples: [
      {
        input: "1\n3 1\n4 1\n",
        output: "3\n",
        explanation: "位置 1、2 無陷阱；跳到位置 3 時扣 1 血歸零，輸出 3。",
      },
      {
        input: "7\n3 2\n2 3\n",
        output: "18\n",
        explanation: "0 → 7(生命7) → 14(2的倍數，減3剩4) → 18(同時為3與2的倍數，減5剩-1)，輸出 18。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "使用 `while hp > 0:` 模擬即可。\n" +
      "**常見陷阱**：兩個 `if` 必須分開寫（不可寫成 `if ... elif ...`），否則同時為 `x_1` 與 `x_2` 倍數時會漏扣 `y_2`！\n\n" +
      "時間複雜度：與回合數成正比。",
    sort_order: 13,
    test_cases: [
      { subtask_group: 1, subtask_name: "子題 1：簡化陷阱規則", subtask_points: 40, is_sample: true, stdin_text: "1\n3 1\n4 1\n", expected_output: "3\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "子題 1：簡化陷阱規則", subtask_points: 40, is_sample: true, stdin_text: "7\n3 2\n2 3\n", expected_output: "18\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "子題 1：簡化陷阱規則", subtask_points: 40, is_sample: false, stdin_text: "5\n3 5\n4 5\n", expected_output: "15\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "子題 2：一般陷阱與同時觸發", subtask_points: 60, is_sample: false, stdin_text: "10\n2 3\n5 4\n", expected_output: "16\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "子題 2：一般陷阱與同時觸發", subtask_points: 60, is_sample: false, stdin_text: "20\n7 3\n9 4\n", expected_output: "297\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "子題 2：一般陷阱與同時觸發", subtask_points: 60, is_sample: false, stdin_text: "6\n5 2\n3 3\n", expected_output: "9\n", sort_order: 6 },
    ],
  },
  {
    slug: "p014-rental-profit",
    code: "P014",
    exam_ym: "2026-06",
    title: "租金收益",
    difficulty: "basic",
    tags: ["條件判斷", "迴圈", "加總"],
    time_limit_ms: 1000,
    memory_limit_mb: 256,
    statement_md:
      "地主將土地出租給 `N` 位租客，第 `i` 位租客承租 `a_i` 平方公尺，租金單價分級如下：\n" +
      "- 若 `a_i <= 20`：每平方公尺收取 `120` 元\n" +
      "- 若 `21 <= a_i <= 49`：每平方公尺收取 `110` 元\n" +
      "- 若 `a_i >= 50`：每平方公尺收取 `105` 元\n\n" +
      "已知地主每平方公尺的維護成本固定為 `100` 元，請計算地主總共可賺取的淨利潤。",
    input_format:
      "第 1 行包含一個正整數 `N`。\n" +
      "第 2 行包含 `N` 個正整數 `a_1, a_2, ..., a_N`。",
    output_format: "輸出一行整數，代表總淨利潤。",
    constraints_text: "1 <= N <= 100\n1 <= a_i <= 1000",
    samples: [
      {
        input: "3\n10 30 60\n",
        output: "800\n",
        explanation: "10*(120-100) + 30*(110-100) + 60*(105-100) = 200 + 300 + 300 = 800。",
      },
      {
        input: "2\n20 50\n",
        output: "650\n",
        explanation: "20*20 + 50*5 = 400 + 250 = 650。",
      },
    ],
    starter_python: "",
    starter_cpp: "",
    editorial_md:
      "依每筆 `a_i` 所屬區間決定每平方公尺利潤（`20`、`10` 或 `5`），累加 `a_i * unit_profit` 即可。\n" +
      "特別注意臨界值 `20`、`21`、`49`、`50` 的等號歸屬。\n\n" +
      "時間複雜度：`O(N)`。",
    sort_order: 14,
    test_cases: [
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "3\n10 30 60\n", expected_output: "800\n", sort_order: 1 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: true, stdin_text: "2\n20 50\n", expected_output: "650\n", sort_order: 2 },
      { subtask_group: 1, subtask_name: "基本測資", subtask_points: 40, is_sample: false, stdin_text: "4\n1 21 49 100\n", expected_output: "1220\n", sort_order: 3 },
      { subtask_group: 2, subtask_name: "進階測資（臨界邊界與最大值）", subtask_points: 60, is_sample: false, stdin_text: "5\n20 21 49 50 51\n", expected_output: "1605\n", sort_order: 4 },
      { subtask_group: 2, subtask_name: "進階測資（臨界邊界與最大值）", subtask_points: 60, is_sample: false, stdin_text: "3\n1000 1000 1000\n", expected_output: "15000\n", sort_order: 5 },
      { subtask_group: 2, subtask_name: "進階測資（臨界邊界與最大值）", subtask_points: 60, is_sample: false, stdin_text: "1\n19\n", expected_output: "380\n", sort_order: 6 },
    ],
  },
];
