import type { SeedOjProblemInput } from "./oj-problems";

export const SEED_OJ_BEGINNER_PROBLEMS_B: SeedOjProblemInput[] = [
  {
    "slug": "p021-secret-difference-simple",
    "code": "P021",
    "exam_ym": "2017-03",
    "title": "秘密差（簡化版）",
    "difficulty": "basic",
    "tags": [
      "迴圈",
      "整數運算",
      "字串"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "將正整數 `X` 由右至左（個位起算）依序編號第 `1, 2, 3, ...` 位。奇數位數字和記為 `A`，偶數位數字和記為 `B`，秘密差定義為 `|A - B|`。\n\n本題為簡化版，`X` 的位數不超過 `18` 位（`1 <= X < 10^18`）。",
    "input_format": "一行一個正整數 `X`（無前導零）。",
    "output_format": "輸出一個整數，代表 `X` 的秘密差。",
    "constraints_text": "1 <= X < 10^18",
    "samples": [
      {
        "input": "2817\n",
        "output": "12\n",
        "explanation": "|(7+8) - (1+2)| = 12"
      },
      {
        "input": "819263\n",
        "output": "17\n",
        "explanation": "|(3+2+1) - (6+9+8)| = 17"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "可用字串走訪或 `while X > 0: X % 10` 交替累加兩組總和，最後取 `abs(A - B)`。\n\n時間複雜度：`O(log X)`。",
    "sort_order": 21,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本位數",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "2817\n",
        "expected_output": "12\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本位數",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "819263\n",
        "expected_output": "17\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本位數",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "1234\n",
        "expected_output": "2\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：大整數（<= 18 位）",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "314159265358\n",
        "expected_output": "4\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：大整數（<= 18 位）",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "9\n",
        "expected_output": "9\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：大整數（<= 18 位）",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "999999999999999999\n",
        "expected_output": "0\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p022-special-encoding",
    "code": "P022",
    "exam_ym": "2018-06",
    "title": "特殊編碼",
    "difficulty": "basic",
    "tags": [
      "條件判斷",
      "查表",
      "字串"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "字母 `A`～`F` 分別對應一組 4 位元二元編碼：\n- `A`: `0 1 0 1`\n- `B`: `0 1 1 1`\n- `C`: `0 0 1 0`\n- `D`: `1 1 0 1`\n- `E`: `1 0 0 0`\n- `F`: `1 1 0 0`\n\n請讀入 `N` 組編碼並還原成連續的字母字串。",
    "input_format": "第 1 行正整數 `N`。接下來 `N` 行，每行 4 個 `0` 或 `1`（以空白隔開）。",
    "output_format": "輸出一行 `N` 個連續大寫字母（中間無空白）。",
    "constraints_text": "1 <= N <= 4",
    "samples": [
      {
        "input": "1\n0 1 0 1\n",
        "output": "A\n"
      },
      {
        "input": "4\n1 1 0 1\n1 0 0 0\n0 1 1 1\n1 1 0 1\n",
        "output": "DEBD\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "將每行 4 個位元組合成字串或整數後，用字典/查表對應 `A`～`F` 依序串接輸出。\n\n時間複雜度：`O(N)`。",
    "sort_order": 22,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單一字元",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "1\n0 1 0 1\n",
        "expected_output": "A\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單一字元",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1\n0 0 1 0\n",
        "expected_output": "C\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單一字元",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1\n1 1 0 0\n",
        "expected_output": "F\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多字元 N <= 4",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "4\n1 1 0 1\n1 0 0 0\n0 1 1 1\n1 1 0 1\n",
        "expected_output": "DEBD\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多字元 N <= 4",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2\n1 0 0 0\n1 1 0 0\n",
        "expected_output": "EF\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多字元 N <= 4",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3\n0 1 1 1\n0 1 0 1\n0 0 1 0\n",
        "expected_output": "BAC\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p023-rock-paper-scissors-2020",
    "code": "P023",
    "exam_ym": "2020-01",
    "title": "猜拳（2020）",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "條件判斷",
      "狀態追蹤"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "哥哥與妹妹玩猜拳（`0`=石頭、`2`=剪刀、`5`=布）。哥哥第 1 輪出 `F`，之後的策略如下：\n- 若妹妹**連續兩輪**出相同拳，哥哥下一輪出**贏該拳**的拳。\n- 否則，哥哥下一輪出跟妹妹**前一輪相同**的拳。\n\n任一輪分出勝負遊戲即結束；若比完 `N` 輪皆平手則輸出 `Drew`。",
    "input_format": "第 1 行 `F`。第 2 行 `N`。第 3 行妹妹預計出的 `N` 個拳 `y_1..y_N`。",
    "output_format": "輸出一行：哥哥每一輪出的拳（空白隔開），接著 ` : Won at round k`、` : Lost at round k` 或 ` : Drew at round N`。",
    "constraints_text": "1 <= N <= 10；出拳皆為 0, 2, 5",
    "samples": [
      {
        "input": "0\n4\n2 5 0 2\n",
        "output": "0 : Won at round 1\n"
      },
      {
        "input": "5\n4\n5 5 0 0\n",
        "output": "5 5 2 : Lost at round 3\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "建立 `beat = {0:5, 2:0, 5:2}` 對照表，依回合決定哥哥出拳並即時判斷勝負。\n\n時間複雜度：`O(N)`。",
    "sort_order": 23,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本回合",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "0\n4\n2 5 0 2\n",
        "expected_output": "0 : Won at round 1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本回合",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2\n2\n2 0\n",
        "expected_output": "2 2 : Lost at round 2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本回合",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5\n1\n5\n",
        "expected_output": "5 : Drew at round 1\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：連續出拳與平手",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "5\n4\n5 5 0 0\n",
        "expected_output": "5 5 2 : Lost at round 3\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：連續出拳與平手",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "5\n6\n5 5 2 2 0 0\n",
        "expected_output": "5 5 2 2 0 0 : Drew at round 6\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：連續出拳與平手",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "0\n5\n0 0 2 5 2\n",
        "expected_output": "0 0 5 : Lost at round 3\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p024-shopping-cart",
    "code": "P024",
    "exam_ym": "2020-07",
    "title": "購物車",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "計數",
      "陣列"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "觀察兩種商品編號 `a` 與 `b`。每筆購物車紀錄由一連串非零整數組成，以 `0` 結尾：正數 `x` 代表放入商品 `x`，負數 `-x` 代表取出商品 `x`（保證不會取出不存在的商品）。\n\n請統計有幾位客人**最後同時購買**（淨數量 > 0）了商品 `a` 與商品 `b`。",
    "input_format": "第 1 行兩個相異正整數 `a, b`。第 2 行正整數 `n`。接下來 `n` 行，每行以 `0` 結尾的紀錄。",
    "output_format": "輸出一個整數，代表同時購買 `a` 與 `b` 的客人數。",
    "constraints_text": "1 <= a, b <= 100；1 <= n <= 100",
    "samples": [
      {
        "input": "1 8\n5\n1 8 0\n5 6 0\n2 7 0\n8 1 0\n33 22 0\n",
        "output": "2\n"
      },
      {
        "input": "3 9\n2\n3 9 -3 3 9 0\n3 3 -3 -3 9 0\n",
        "output": "1\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "每位客人只需維護兩個計數器 `cnt_a`、`cnt_b`，讀到 `0` 時檢查 `cnt_a > 0 and cnt_b > 0` 即可。\n\n時間複雜度：`O(總紀錄筆數)`。",
    "sort_order": 24,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：無取出動作",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "1 8\n5\n1 8 0\n5 6 0\n2 7 0\n8 1 0\n33 22 0\n",
        "expected_output": "2\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：無取出動作",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 5\n3\n2 3 0\n5 4 0\n2 5 0\n",
        "expected_output": "1\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：無取出動作",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "7 9\n2\n1 2 0\n3 4 0\n",
        "expected_output": "0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含放入與取出",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3 9\n2\n3 9 -3 3 9 0\n3 3 -3 -3 9 0\n",
        "expected_output": "1\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含放入與取出",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "4 6\n4\n4 4 -4 6 0\n4 6 -6 6 -6 0\n4 5 6 -5 0\n6 4 -4 -6 4 6 0\n",
        "expected_output": "3\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含放入與取出",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 100\n3\n1 100 -1 -100 0\n1 1 -1 100 100 -100 0\n100 1 100 0\n",
        "expected_output": "2\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p025-seven-char-couplet",
    "code": "P025",
    "exam_ym": "2021-09",
    "title": "七言對聯",
    "difficulty": "basic",
    "tags": [
      "條件判斷",
      "陣列",
      "規則檢查"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "每首七言對聯有兩句、每句 7 個數字（`0`=平聲、`1`=仄聲）。請檢查是否符合三項規則：\n- **A（二四不同二六同）**：兩句各自的 `(第2字 != 第4字)` 且 `(第2字 == 第6字)`。\n- **B（仄起平收）**：第一句第 7 字為 `1`，第二句第 7 字為 `0`。\n- **C（同聯相對）**：第一句第 `2, 4, 6` 字分別與第二句第 `2, 4, 6` 字**相反**。\n\n依字母順序輸出違反的規則代碼（如 `AC`）；若全數符合則輸出 `None`。",
    "input_format": "第 1 行正整數 `n`。接下來 `n` 組（每組 2 行，每行 7 個 `0`/`1`）。",
    "output_format": "輸出 `n` 行，每行代表該首違反的規則（無則輸出 `None`）。",
    "constraints_text": "1 <= n <= 30",
    "samples": [
      {
        "input": "1\n1 0 0 0 0 1 1\n0 1 0 0 1 1 0\n",
        "output": "AC\n"
      },
      {
        "input": "3\n0 1 0 0 0 1 1\n1 0 1 1 1 0 0\n0 1 0 1 1 1 0\n1 0 0 0 0 0 1\n0 1 0 0 1 1 1\n1 0 0 0 0 1 1\n",
        "output": "None\nAB\nABC\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "注意題目第 `2, 4, 6, 7` 個字對應 0-based 索引 `1, 3, 5, 6`，逐條檢查並串接字元即可。\n\n時間複雜度：`O(n)`。",
    "sort_order": 25,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "1\n1 0 0 0 0 1 1\n0 1 0 0 1 1 0\n",
        "expected_output": "AC\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1\n0 1 0 0 0 1 1\n1 0 1 1 1 0 0\n",
        "expected_output": "None\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1\n0 1 0 0 0 1 0\n1 0 1 1 1 0 1\n",
        "expected_output": "B\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多組對聯 n <= 30",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3\n0 1 0 0 0 1 1\n1 0 1 1 1 0 0\n0 1 0 1 1 1 0\n1 0 0 0 0 0 1\n0 1 0 0 1 1 1\n1 0 0 0 0 1 1\n",
        "expected_output": "None\nAB\nABC\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多組對聯 n <= 30",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2\n0 0 0 1 0 0 1\n1 1 0 0 0 0 0\n0 0 0 1 0 0 0\n1 1 0 0 0 1 0\n",
        "expected_output": "AC\nB\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多組對聯 n <= 30",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "4\n1 0 1 1 1 0 1\n0 1 0 0 0 1 0\n1 0 1 1 1 0 0\n0 1 0 0 0 1 1\n0 0 0 0 0 0 1\n1 1 1 1 1 1 0\n1 1 1 0 1 1 1\n0 0 0 0 0 0 0\n",
        "expected_output": "None\nB\nA\nAC\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p026-number-game",
    "code": "P026",
    "exam_ym": "2022-06",
    "title": "數字遊戲",
    "difficulty": "basic",
    "tags": [
      "排序",
      "去重",
      "統計"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "輸入三個 `1`～`9` 的整數 `A_1, A_2, A_3`。請先輸出出現最多次的數字之**出現次數 `P`**，再將這三個數字**去除重複**後由大到小輸出。",
    "input_format": "一行三個介於 `1`～`9` 的整數。",
    "output_format": "同一行輸出 `P` 與去重後由大到小排列的數字（以單一空白隔開）。",
    "constraints_text": "1 <= A_1, A_2, A_3 <= 9",
    "samples": [
      {
        "input": "6 6 6\n",
        "output": "3 6\n"
      },
      {
        "input": "7 9 7\n",
        "output": "2 9 7\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "用 `Counter`（Python）或大小 10 的計數陣列（C++）統計次數，最大次數即為 `P`，再從 `9` 倒數到 `1` 印出次數 > 0 的數字。\n\n時間複雜度：`O(1)`。",
    "sort_order": 26,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：三數相異",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4 1 8\n",
        "expected_output": "1 8 4 1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：三數相異",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "9 2 5\n",
        "expected_output": "1 9 5 2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：三數相異",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 2 3\n",
        "expected_output": "1 3 2 1\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含重複數字",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "6 6 6\n",
        "expected_output": "3 6\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含重複數字",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "7 9 7\n",
        "expected_output": "2 9 7\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含重複數字",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5 3 3\n",
        "expected_output": "2 5 3\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p027-path-detection",
    "code": "P027",
    "exam_ym": "2023-06",
    "title": "路徑偵測",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "方向判斷",
      "座標"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "從原點 `(0, 0)` 出發，依序沿軸對齊（垂直或水平）移動至 `n` 個座標點（第一段保證向東移動至 `(x, 0), x >= 1`）。\n\n請統計整條路徑中**左轉、右轉、迴轉**各自發生的次數。",
    "input_format": "第 1 行正整數 `n`。接下來 `n` 行每行兩個整數 `x, y`。",
    "output_format": "輸出一行三個整數：`左轉數 右轉數 迴轉數`。",
    "constraints_text": "1 <= n <= 100",
    "samples": [
      {
        "input": "2\n2 0\n2 1\n",
        "output": "1 0 0\n"
      },
      {
        "input": "9\n4 0\n4 9\n4 8\n4 10\n4 2\n4 3\n6 3\n6 10\n6 9\n",
        "output": "2 1 5\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "將四方向逆時針編號為東 `0`、北 `1`、西 `2`、南 `3`。相鄰方向差 `(d2 - d1) % 4` 為 `1` 是左轉、`3` 是右轉、`2` 是迴轉。\n\n時間複雜度：`O(n)`。",
    "sort_order": 27,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 2",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "2\n2 0\n2 1\n",
        "expected_output": "1 0 0\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2\n5 0\n5 -3\n",
        "expected_output": "0 1 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2\n4 0\n1 0\n",
        "expected_output": "0 0 1\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：n <= 100",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "9\n4 0\n4 9\n4 8\n4 10\n4 2\n4 3\n6 3\n6 10\n6 9\n",
        "expected_output": "2 1 5\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：n <= 100",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5\n2 0\n2 2\n0 2\n0 0\n1 0\n",
        "expected_output": "4 0 0\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：n <= 100",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4\n3 0\n6 0\n2 0\n8 0\n",
        "expected_output": "0 0 2\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p028-mechanical-mouse",
    "code": "P028",
    "exam_ym": "2023-10",
    "title": "機械鼠",
    "difficulty": "basic",
    "tags": [
      "條件判斷",
      "極值",
      "計數"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "數線上有 `n` 個食物（`n` 為奇數）與一隻位於 `x` 的機械鼠（不會重疊）。機械鼠只能在出發前選擇**一路向左**或**一路向右**吃光該側所有食物。\n\n請輸出最多能吃到的食物數，以及吃到的最後一個食物位置。",
    "input_format": "第 1 行兩個整數 `x, n`。第 2 行 `n` 個食物位置。",
    "output_format": "輸出兩個整數：`最大食物數 最後停下的位置`。",
    "constraints_text": "3 <= n <= 20（奇數）；-100 <= 座標 <= 100",
    "samples": [
      {
        "input": "10 3\n1 5 13\n",
        "output": "2 1\n"
      },
      {
        "input": "10 9\n-1 13 12 16 100 -9 7 8 25\n",
        "output": "5 100\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "把食物分成 `< x`（左側）與 `> x`（右側）。左側較多時停在 `min(left)`，右側較多時停在 `max(right)`。\n\n時間複雜度：`O(n)`。",
    "sort_order": 28,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 3",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "10 3\n1 5 13\n",
        "expected_output": "2 1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "0 3\n-5 2 9\n",
        "expected_output": "2 9\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "-10 3\n-20 -30 -15\n",
        "expected_output": "3 -30\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "10 9\n-1 13 12 16 100 -9 7 8 25\n",
        "expected_output": "5 100\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "0 5\n-100 -50 1 2 -1\n",
        "expected_output": "3 -100\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "-5 7\n10 20 30 40 -10 -20 -30\n",
        "expected_output": "4 40\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p029-game-character-select",
    "code": "P029",
    "exam_ym": "2024-01",
    "title": "遊戲選角",
    "difficulty": "basic",
    "tags": [
      "排序",
      "數學",
      "陣列"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "有 `n` 位遊戲角色，每位有攻擊力 `a` 與防禦力 `d`，其綜合能力定義為 **`a^2 + d^2`**（保證相異）。\n\n請找出綜合能力**第二高**的角色，並輸出其攻擊力與防禦力。",
    "input_format": "第 1 行正整數 `n`。接下來 `n` 行每行兩個正整數 `a, d`。",
    "output_format": "輸出一行兩個整數：`a d`。",
    "constraints_text": "3 <= n <= 20；1 <= a, d <= 100",
    "samples": [
      {
        "input": "3\n3 2\n5 2\n1 4\n",
        "output": "1 4\n"
      },
      {
        "input": "5\n9 2\n5 8\n1 3\n6 6\n4 5\n",
        "output": "9 2\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "依 `a*a + d*d` 由大到小排序後，直接輸出索引 `1` 的角色即可（不必開根號避免浮點誤差）。\n\n時間複雜度：`O(n log n)`。",
    "sort_order": 29,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 3",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "3\n3 2\n5 2\n1 4\n",
        "expected_output": "1 4\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3\n10 1\n8 8\n1 9\n",
        "expected_output": "10 1\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3\n1 1\n2 2\n3 3\n",
        "expected_output": "2 2\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5\n9 2\n5 8\n1 3\n6 6\n4 5\n",
        "expected_output": "9 2\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4\n100 100\n99 99\n1 1\n50 50\n",
        "expected_output": "99 99\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "6\n2 1\n3 1\n4 1\n5 1\n6 1\n7 1\n",
        "expected_output": "6 1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p030-pouring-drinks",
    "code": "P030",
    "exam_ym": "2024-10",
    "title": "裝飲料",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "幾何",
      "數學"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "一個造型冷飲杯由上下兩個正方形底長方體接成：下方底寬 `w_1`、高 `h_1`；上方底寬 `w_2`、高 `h_2`（`w_1 < w_2`）。\n\n依序倒入 `N` 杯體積為 `V_1..V_N` 的水（倒滿後溢出不再上升），保證每次上升高度皆為整數。請輸出**單次倒入使水位上升的最大高度**。",
    "input_format": "第 1 行 `N`。第 2 行 `w_1 w_2 h_1 h_2`。第 3 行 `V_1..V_N`。",
    "output_format": "輸出一行整數，代表最大單次上升高度。",
    "constraints_text": "1 <= N <= 10；1 <= w_1 < w_2 <= 50；1 <= h_1, h_2 <= 50",
    "samples": [
      {
        "input": "1\n4 6 8 5\n200\n",
        "output": "10\n"
      },
      {
        "input": "4\n5 10 12 30\n400 600 2500 3000\n",
        "output": "23\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "寫一個函式 `height(vol)` 將目前總水量換算成水位高度，每倒入一杯就更新 `vol = min(V_max, vol + V_i)` 並取高度差最大值。\n\n時間複雜度：`O(N)`。",
    "sort_order": 30,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1\n4 6 8 5\n200\n",
        "expected_output": "10\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1\n3 5 10 4\n45\n",
        "expected_output": "5\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1\n2 4 5 5\n999\n",
        "expected_output": "10\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次倒水與溢出",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2\n5 10 12 8\n400 600\n",
        "expected_output": "13\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次倒水與溢出",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4\n5 10 12 30\n400 600 2500 3000\n",
        "expected_output": "23\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次倒水與溢出",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3\n2 4 10 10\n20 100 100\n",
        "expected_output": "10\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p031-traffic-lights",
    "code": "P031",
    "exam_ym": "2025-01",
    "title": "等紅綠燈",
    "difficulty": "basic",
    "tags": [
      "模運算",
      "迴圈",
      "加總"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "操場終點的紅綠燈依「綠燈 `a` 秒 → 紅燈 `b` 秒」循環（從第 `0` 秒綠燈開始）。\n\n有 `n` 位小朋友同時出發，各自到達終點的時間為 `t_1..t_n`。若到達時落在紅燈（含紅燈剛開始的瞬間），需等到紅燈結束轉綠燈。請輸出所有小朋友**總共等待紅燈的秒數**。",
    "input_format": "第 1 行 `a b`。第 2 行 `n`。第 3 行 `t_1..t_n`。",
    "output_format": "輸出一行整數，代表總等待秒數。",
    "constraints_text": "1 <= a, b <= 100；1 <= n <= 30；1 <= t_i <= 1000",
    "samples": [
      {
        "input": "10 10\n1\n14\n",
        "output": "6\n"
      },
      {
        "input": "4 3\n3\n12 16 25\n",
        "output": "5\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "令週期 `cyc = a + b`，餘數 `r = t % cyc`。當 `r >= a` 時為紅燈，等待時間即 `cyc - r`；當 `r < a`（包含 `r == 0` 剛轉綠燈）時不需等待。\n\n時間複雜度：`O(n)`。",
    "sort_order": 31,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：a=b=10, n=1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "10 10\n1\n14\n",
        "expected_output": "6\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：a=b=10, n=1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "10 10\n1\n10\n",
        "expected_output": "10\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：a=b=10, n=1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "10 10\n1\n20\n",
        "expected_output": "0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 3\n3\n12 16 25\n",
        "expected_output": "5\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5 7\n4\n5 11 12 17\n",
        "expected_output": "15\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "1 1\n5\n1 2 3 4 5\n",
        "expected_output": "3\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p032-sharing-candies",
    "code": "P032",
    "exam_ym": "2026-01",
    "title": "分糖果",
    "difficulty": "basic",
    "tags": [
      "條件判斷",
      "模運算",
      "加總"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "老師有 `n` 包糖果（數量 `c_1..c_n`）與 `m` 位學生。老師先留下數量最多的**其中一包** `K`，再把剩下 `n - 1` 包倒在一起平分給 `m` 位學生（每人 `A` 顆）。\n\n設平分後剩餘 `rem` 顆：若 `rem` **嚴格超過 `m / 2`**，則 `R = m - rem`（還需補幾顆）；否則 `R = rem`。請輸出 `K A R`。",
    "input_format": "第 1 行 `n m`。第 2 行 `n` 個整數 `c_1..c_n`。",
    "output_format": "輸出一行三個整數：`K A R`。",
    "constraints_text": "1 <= m <= n <= 100；1 <= c_i <= 100",
    "samples": [
      {
        "input": "10 8\n5 9 13 13 6 8 10 8 12 11\n",
        "output": "13 10 2\n"
      },
      {
        "input": "10 6\n5 9 13 13 6 8 10 8 12 11\n",
        "output": "13 13 2\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "用 `rem * 2 > m` 判斷「是否嚴格超過一半」，避免整數除法誤差或浮點數問題！\n\n時間複雜度：`O(n)`。",
    "sort_order": 32,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n=3, m=2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 2\n5 10 4\n",
        "expected_output": "10 4 1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n=3, m=2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 2\n8 8 8\n",
        "expected_output": "8 8 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n=3, m=2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 2\n1 9 2\n",
        "expected_output": "9 1 1\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "10 8\n5 9 13 13 6 8 10 8 12 11\n",
        "expected_output": "13 10 2\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "10 6\n5 9 13 13 6 8 10 8 12 11\n",
        "expected_output": "13 13 2\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5 4\n10 5 5 5 6\n",
        "expected_output": "10 5 1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p033-study-plan",
    "code": "P033",
    "exam_ym": "2026-01",
    "title": "學習計劃",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "狀態機",
      "條件判斷"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "初始疲勞度與學習成效皆為 `0`。依序執行 `n` 個活動（編號 `1`～`7`）：\n- `1`：疲勞 `+25`、成效 `+10`\n- `2`：疲勞 `+10`、成效 `+20`\n- `3`：疲勞 `+5`、成效 `+15`\n- `4`：疲勞 `+4`、成效 `+20`\n- `5`：疲勞 `-10`、成效 `-15`\n- `6`：疲勞 `-35`、成效歸 `0`\n- `7`：疲勞歸 `0`、成效變為 `floor(成效 × 0.9)`\n\n每次活動後：若疲勞 `< 0` 則歸 `0`；若疲勞 `> 100` 則疲勞與成效皆歸 `0`。輸出最後的學習成效。",
    "input_format": "第 1 行正整數 `n`。第 2 行 `n` 個活動編號。",
    "output_format": "輸出一行整數，代表最後學習成效。",
    "constraints_text": "1 <= n <= 100；1 <= a_i <= 7",
    "samples": [
      {
        "input": "7\n1 6 2 3 5 4 7\n",
        "output": "36\n"
      },
      {
        "input": "5\n1 1 1 1 1\n",
        "output": "0\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "活動 `7` 的 `floor(eff * 0.9)` 強烈建議使用整數運算 `(eff * 9) // 10` 以避免浮點誤差。另注意疲勞 `100` 不會爆掉（嚴格大於 `100` 才歸零）。\n\n時間複雜度：`O(n)`。",
    "sort_order": 33,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：不含活動 7",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "5\n1 1 1 1 1\n",
        "expected_output": "0\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：不含活動 7",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4\n1 1 1 1\n",
        "expected_output": "40\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：不含活動 7",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4\n2 3 5 4\n",
        "expected_output": "40\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含活動 7 與過勞歸零",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "7\n1 6 2 3 5 4 7\n",
        "expected_output": "36\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含活動 7 與過勞歸零",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "6\n2 2 4 7 3 7\n",
        "expected_output": "62\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含活動 7 與過勞歸零",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5\n5 5 4 7 7\n",
        "expected_output": "-9\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p034-rock-paper-scissors-2026",
    "code": "P034",
    "exam_ym": "2026-01",
    "title": "猜拳（2026）",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "條件判斷",
      "計分"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "A、B 兩人玩 `n` 回合猜拳（`0`=石頭、`2`=剪刀、`5`=布），初始分數皆為 `0`。計分規則：\n- 雙方皆出剪刀（`2 2`）：雙方各扣 `2` 分；其餘平手不變。\n- 分出勝負時：出剪刀勝者 `+2` / 敗者 `-2`；出石頭或布勝者 `+1` / 敗者 `-1`。\n\n輸出 `n` 回合結束後 A 與 B 的分數。",
    "input_format": "第 1 行回合數 `n`。接下來 `n` 行每行兩個整數 `a_i, b_i`。",
    "output_format": "輸出一行兩個整數：`A分數 B分數`。",
    "constraints_text": "1 <= n <= 100；a_i, b_i in {0, 2, 5}",
    "samples": [
      {
        "input": "4\n5 0\n2 0\n5 2\n2 2\n",
        "output": "-4 0\n"
      },
      {
        "input": "1\n2 5\n",
        "output": "2 -1\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "按題意區分平手與勝負，依各自出拳決定權重（剪刀 2，石頭/布 1）。\n\n時間複雜度：`O(n)`。",
    "sort_order": 34,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 45,
        "is_sample": true,
        "stdin_text": "1\n2 5\n",
        "expected_output": "2 -1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 45,
        "is_sample": false,
        "stdin_text": "1\n2 2\n",
        "expected_output": "-2 -2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 45,
        "is_sample": false,
        "stdin_text": "1\n0 0\n",
        "expected_output": "0 0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多回合",
        "subtask_points": 55,
        "is_sample": true,
        "stdin_text": "4\n5 0\n2 0\n5 2\n2 2\n",
        "expected_output": "-4 0\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多回合",
        "subtask_points": 55,
        "is_sample": false,
        "stdin_text": "3\n0 2\n2 5\n5 0\n",
        "expected_output": "4 -4\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多回合",
        "subtask_points": 55,
        "is_sample": false,
        "stdin_text": "5\n2 2\n2 0\n0 2\n5 5\n5 2\n",
        "expected_output": "-4 -1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p035-tile-tiling",
    "code": "P035",
    "exam_ym": "2026-06",
    "title": "磁磚拼貼",
    "difficulty": "basic",
    "tags": [
      "整除",
      "條件判斷",
      "最佳化"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "有一塊高 `H`、寬 `W` 的長方形地面，有 `N` 種不可旋轉的磁磚款式。第 `i` 種磁磚高 `h_i`、寬 `w_i`，只有當 `h_i` 整除 `H` **且** `w_i` 整除 `W` 時才能密鋪。\n\n選擇該款後，每片成本 `C_i`、最少須買 `M_i` 片，多餘的每片可轉賣 `S_i` 元。保證至少一款可行，請輸出最小總成本。",
    "input_format": "第 1 行 `H W`。第 2 行 `N`。接下來 `N` 行每行 `h_i w_i C_i M_i S_i`。",
    "output_format": "輸出一行整數，代表最小總成本。",
    "constraints_text": "1 <= H, W <= 1000；1 <= N <= 100；1 <= S_i <= C_i <= 1000",
    "samples": [
      {
        "input": "4 6\n3\n2 3 10 20 3\n2 2 8 8 2\n1 6 30 3 10\n",
        "output": "60\n"
      },
      {
        "input": "5 5\n4\n2 2 5 1 1\n1 5 30 2 10\n5 1 28 10 5\n1 1 2 30 1\n",
        "output": "55\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "對每款可行磁磚：`need = (H // h) * (W // w)`、`buy = max(need, M)`、`cost = buy * C - (buy - need) * S`，取最小值即可。\n\n時間複雜度：`O(N)`。",
    "sort_order": 35,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 3",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "4 6\n3\n2 3 10 20 3\n2 2 8 8 2\n1 6 30 3 10\n",
        "expected_output": "60\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "6 6\n3\n4 4 1 1 1\n3 3 10 2 5\n2 3 8 6 4\n",
        "expected_output": "40\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "10 10\n3\n5 5 100 10 90\n2 2 15 1 1\n1 1 5 100 1\n",
        "expected_output": "375\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 5\n4\n2 2 5 1 1\n1 5 30 2 10\n5 1 28 10 5\n1 1 2 30 1\n",
        "expected_output": "55\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "12 8\n4\n3 4 20 15 10\n4 2 12 12 5\n5 2 1 1 1\n1 1 2 100 1\n",
        "expected_output": "144\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般情況",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "7 11\n2\n3 1 1 1 1\n1 1 5 100 4\n",
        "expected_output": "408\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p036-cheapest-transit",
    "code": "P036",
    "exam_ym": "2026-06",
    "title": "大眾運輸最省方案",
    "difficulty": "basic",
    "tags": [
      "模擬",
      "貪心",
      "條件判斷"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "公車單程 `P_b` 元、捷運單程 `P_m` 元；**同一天內**若相鄰兩趟不同交通工具，第二趟折抵轉乘優惠 `D` 元。每日亦可改買一日票 `P_t` 元（當天免費）。\n\n每天選擇較便宜方案（**金額相同時選擇一日票**）。輸出 `N` 天的最小總花費與購買一日票的次數。",
    "input_format": "第 1 行 `P_b P_m D P_t`。第 2 行 `N`。接下來 `N` 天各兩行：趟數 `K_i` 與交通工具序列（`1`=公車、`2`=捷運）。",
    "output_format": "輸出一行兩個整數：`最小總花費 一日票次數`。",
    "constraints_text": "1 <= N <= 100；1 <= K_i <= 1000",
    "samples": [
      {
        "input": "10 20 5 55\n1\n5\n1 2 1 1 2\n",
        "output": "55 1\n"
      },
      {
        "input": "12 18 4 40\n3\n3\n1 1 2\n2\n2 1\n4\n1 2 1 2\n",
        "output": "104 1\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "每天獨立計算單程總價 `single`（記住連續不同工具才減 `D`，且**每天重置**），再比較 `P_t <= single`（注意是小於等於）。\n\n時間複雜度：`O(Σ K_i)`。",
    "sort_order": 36,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N=1, K_1=5",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "10 20 5 55\n1\n5\n1 2 1 1 2\n",
        "expected_output": "55 1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N=1, K_1=5",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "15 15 10 40\n1\n5\n1 2 1 2 1\n",
        "expected_output": "35 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N=1, K_1=5",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "10 10 0 100\n1\n5\n1 1 1 1 1\n",
        "expected_output": "50 0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多天行程",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "12 18 4 40\n3\n3\n1 1 2\n2\n2 1\n4\n1 2 1 2\n",
        "expected_output": "104 1\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多天行程",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "20 30 10 50\n4\n1\n1\n2\n1 2\n3\n2 2 2\n3\n1 2 1\n",
        "expected_output": "160 2\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多天行程",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "10 15 5 25\n2\n2\n1 2\n2\n2 2\n",
        "expected_output": "45 1\n",
        "sort_order": 6
      }
    ]
  }
];
