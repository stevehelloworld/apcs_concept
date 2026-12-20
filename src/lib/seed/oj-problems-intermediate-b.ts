import type { SeedOjProblemInput } from "./oj-problems";

export const SEED_OJ_INTERMEDIATE_PROBLEMS_B: SeedOjProblemInput[] = [
  {
    "slug": "p037-baseball-game",
    "code": "P037",
    "exam_ym": "2016-10",
    "title": "棒球遊戲",
    "difficulty": "medium",
    "tags": [
      "模擬",
      "陣列",
      "佇列"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "9 位球員固定依 `1..9` 輪流打擊。`1B/2B/3B` 使打者與所有跑者前進 `1/2/3` 壘，`HR` 全員回本壘得分；`SO/FO/GO` 增加 1 出局數（滿 3 出局清壘）。\n\n請計算第 `b` 次出局發生時的總得分。",
    "input_format": "前 9 行每行先給打擊次數 `a_i` 再給 `a_i` 個結果字串。第 10 行為目標出局數 `b`。",
    "output_format": "輸出一行整數，代表總得分。",
    "constraints_text": "1 <= a_i <= 5；1 <= b <= 27",
    "samples": [
      {
        "input": "5 1B 1B FO GO 1B\n5 1B 2B FO FO SO\n4 SO HR SO 1B\n4 FO FO FO HR\n4 1B 1B 1B 1B\n4 GO GO 3B GO\n4 1B GO GO SO\n4 SO GO 2B 2B\n4 3B GO GO FO\n3\n",
        "output": "0\n"
      },
      {
        "input": "5 1B 1B FO GO 1B\n5 1B 2B FO FO SO\n4 SO HR SO 1B\n4 FO FO FO HR\n4 1B 1B 1B 1B\n4 GO GO 3B GO\n4 1B GO GO SO\n4 SO GO 2B 2B\n4 3B GO GO FO\n6\n",
        "output": "5\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "用長度 3 的布林陣列模擬一二三壘，依輪次索引 `round_idx` 與打者編號 `p_idx` 依序推進，特別注意滿 3 出局清壘及在**第 `b` 出局當下立即結束**。",
    "sort_order": 37,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本模擬",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 1B 1B FO GO 1B\n5 1B 2B FO FO SO\n4 SO HR SO 1B\n4 FO FO FO HR\n4 1B 1B 1B 1B\n4 GO GO 3B GO\n4 1B GO GO SO\n4 SO GO 2B 2B\n4 3B GO GO FO\n3\n",
        "expected_output": "0\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本模擬",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 1B 1B FO GO 1B\n5 1B 2B FO FO SO\n4 SO HR SO 1B\n4 FO FO FO HR\n4 1B 1B 1B 1B\n4 GO GO 3B GO\n4 1B GO GO SO\n4 SO GO 2B 2B\n4 3B GO GO FO\n6\n",
        "expected_output": "5\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本模擬",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 HR SO\n2 HR SO\n2 SO HR\n2 HR SO\n2 SO SO\n2 HR SO\n2 SO HR\n2 HR SO\n2 SO SO\n3\n",
        "expected_output": "4\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多局與清空壘包",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 1B 1B\n2 1B 1B\n2 1B 1B\n2 1B 1B\n2 1B 1B\n2 1B 1B\n2 1B 1B\n2 SO 1B\n2 FO GO\n3\n",
        "expected_output": "12\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多局與清空壘包",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 3B 2B SO\n3 HR 1B FO\n3 2B GO 1B\n3 SO HR 2B\n3 1B 3B GO\n3 FO 1B HR\n3 2B SO 1B\n3 1B FO 3B\n3 GO HR SO\n9\n",
        "expected_output": "9\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多局與清空壘包",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 HR HR\n2 HR HR\n2 HR HR\n2 SO SO\n2 SO SO\n2 SO SO\n2 HR HR\n2 SO SO\n2 SO SO\n6\n",
        "expected_output": "7\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p038-number-tornado",
    "code": "P038",
    "exam_ym": "2017-03",
    "title": "數字龍捲風",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "螺旋走訪"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "給定奇數階 `N × N` 數字矩陣與起始方向 `d`（`0`=左、`1`=上、`2`=右、`3`=下）。從正中央 `(N//2, N//2)` 開始以**順時針螺旋**走訪每格一次，將經過的數字連續輸出（無空白）。",
    "input_format": "第 1 行奇數 `N`。第 2 行起始方向 `d`。接下來 `N` 行矩陣內容。",
    "output_format": "輸出一行長度 `N^2` 的數字字串。",
    "constraints_text": "3 <= N <= 49（奇數）；0 <= d <= 3",
    "samples": [
      {
        "input": "5\n0\n3 4 2 1 4\n4 2 3 8 9\n2 1 9 5 6\n4 2 3 7 8\n1 2 6 4 3\n",
        "output": "9123857324243421496834621\n"
      },
      {
        "input": "3\n1\n4 1 2\n3 0 5\n6 7 8\n",
        "output": "012587634\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "方向向量順時針排列為左、上、右、下。步長序列為 `1, 1, 2, 2, 3, 3, ...`，每走完一段步長就順時針轉向 `(dr + 1) % 4`，一旦出界立即結束。",
    "sort_order": 38,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N <= 5",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5\n0\n3 4 2 1 4\n4 2 3 8 9\n2 1 9 5 6\n4 2 3 7 8\n1 2 6 4 3\n",
        "expected_output": "9123857324243421496834621\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N <= 5",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "3\n1\n4 1 2\n3 0 5\n6 7 8\n",
        "expected_output": "012587634\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N <= 5",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3\n2\n1 2 3\n4 5 6\n7 8 9\n",
        "expected_output": "569874123\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：四方向與較大 N",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3\n3\n9 8 7\n6 5 4\n3 2 1\n",
        "expected_output": "523698741\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：四方向與較大 N",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "5\n1\n0 1 2 3 4\n5 6 7 8 9\n1 3 5 7 9\n2 4 6 8 0\n9 8 7 6 5\n",
        "expected_output": "5787864361234990567892150\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：四方向與較大 N",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "7\n2\n0 1 2 3 4 5 6\n7 8 9 0 1 2 3\n4 5 6 7 8 9 0\n1 2 3 4 5 6 7\n8 9 0 1 2 3 4\n5 6 7 8 9 0 1\n2 3 4 5 6 7 8\n",
        "expected_output": "4521036789630987692589012307418765432581470123456\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p039-robot-path",
    "code": "P039",
    "exam_ym": "2019-06",
    "title": "機器人的路徑",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "貪心"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "地圖上所有整數皆相異。機器人從整張地圖數值最小的格子出發並標記已走過；每步從**上下左右**尚未走過的鄰格中挑選數值最小者前進，無路可走即停。輸出走過所有格子的總和。",
    "input_format": "第 1 行 `n m`。接下來 `n` 行每行 `m` 個相異整數。",
    "output_format": "輸出一行整數（注意可能超過 32-bit int）。",
    "constraints_text": "1 <= n, m <= 100；0 <= a < 10^6",
    "samples": [
      {
        "input": "1 7\n1 2 3 4 5 6 7\n",
        "output": "28\n"
      },
      {
        "input": "3 4\n9 1 8 14\n7 2 5 13\n6 3 4 12\n",
        "output": "62\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "直接用 `visited` 陣列模擬每步檢查四方向，C++ 總和請使用 `long long`。",
    "sort_order": 39,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1 或小地圖",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "1 7\n1 2 3 4 5 6 7\n",
        "expected_output": "28\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1 或小地圖",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "3 4\n9 1 8 14\n7 2 5 13\n6 3 4 12\n",
        "expected_output": "62\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1 或小地圖",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "1 5\n10 5 1 2 9\n",
        "expected_output": "12\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般地圖與大總和",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 2\n1 4\n3 2\n",
        "expected_output": "10\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般地圖與大總和",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 3\n999990 999991 999992\n999995 999994 999993\n999996 999997 999998\n",
        "expected_output": "8999946\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般地圖與大總和",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4 4\n15 14 13 12\n1 2 3 11\n16 5 4 10\n6 7 8 9\n",
        "expected_output": "44\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p040-dice-rolling",
    "code": "P040",
    "exam_ym": "2020-07",
    "title": "骰子",
    "difficulty": "medium",
    "tags": [
      "模擬",
      "陣列",
      "狀態旋轉"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "一排 `n` 顆骰子初始皆為：上 `1`、下 `6`、前 `4`、後 `3`、右 `2`、左 `5`。\n執行 `m` 次操作 `(a, b)`：\n- `b > 0`：交換位置 `a` 與 `b` 的兩顆骰子。\n- `b = -1`：位置 `a` 向前滾一次（新上=原後、新前=原上）。\n- `b = -2`：位置 `a` 向右滾一次（新上=原左、新右=原上）。\n\n輸出最後各位置骰子的頂面點數。",
    "input_format": "第 1 行 `n m`。接下來 `m` 行每行 `a b`。",
    "output_format": "輸出一行 `n` 個頂面點數（空白隔開）。",
    "constraints_text": "1 <= n <= 20；1 <= m <= 100",
    "samples": [
      {
        "input": "1 2\n1 -2\n1 -1\n",
        "output": "3\n"
      },
      {
        "input": "3 3\n2 -1\n3 -2\n3 1\n",
        "output": "5 3 1\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "每顆骰子用 6 元陣列 `[top, bottom, front, back, right, left]` 儲存，向前／向右滾動即是固定的 4 面置換。",
    "sort_order": 40,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：少量操作",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "1 2\n1 -2\n1 -1\n",
        "expected_output": "3\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：少量操作",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "3 3\n2 -1\n3 -2\n3 1\n",
        "expected_output": "5 3 1\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：少量操作",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "1 4\n1 -1\n1 -1\n1 -1\n1 -1\n",
        "expected_output": "1\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：交換與多次滾動",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4 6\n1 -1\n2 -2\n1 3\n3 -2\n4 -1\n4 2\n",
        "expected_output": "1 3 5 5\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：交換與多次滾動",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 5\n1 -2\n2 -1\n1 2\n1 -2\n2 -1\n",
        "expected_output": "5 3\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：交換與多次滾動",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "5 8\n1 -1\n2 -2\n3 -1\n4 -2\n5 -1\n1 5\n2 4\n3 -2\n",
        "expected_output": "3 5 5 5 3\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p041-population-migration",
    "code": "P041",
    "exam_ym": "2020-10",
    "title": "人口遷移",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "同步模擬"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`R × C` 網格中 `-1` 代表非城市，`>= 0` 代表城市人口。每天每座城市同步向每個相鄰（上下左右）城市遷出 `floor(p / k)` 人。\n\n模擬 `m` 天後，輸出人口最少與最多的城市人口。",
    "input_format": "第 1 行 `R C k m`。接下來 `R` 行每行 `C` 個整數。",
    "output_format": "兩行：最少人口與最多人口。",
    "constraints_text": "1 <= R, C, m <= 50；4 <= k <= 50",
    "samples": [
      {
        "input": "2 3 4 1\n10 2 -1\n5 -1 2\n",
        "output": "2\n7\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "務必使用額外的 `delta` 陣列記錄當天所有增減量，全部算完才統一更新到原陣列，確保「同步遷移」。",
    "sort_order": 41,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單列或單日",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "2 3 4 1\n10 2 -1\n5 -1 2\n",
        "expected_output": "2\n7\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單列或單日",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 4 4 1\n10 20 0 8\n",
        "expected_output": "6\n13\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單列或單日",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 3 5 3\n100 -1 50\n",
        "expected_output": "50\n100\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維多日同步遷移",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 2 4 3\n10 20\n30 40\n",
        "expected_output": "24\n26\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維多日同步遷移",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 3 4 5\n50 -1 10\n20 100 30\n-1 5 40\n",
        "expected_output": "29\n44\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維多日同步遷移",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 3 10 2\n9 -1 0\n-1 100 10\n",
        "expected_output": "2\n83\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p042-traffic-cost",
    "code": "P042",
    "exam_ym": "2021-01",
    "title": "流量",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "最佳化"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "有 `n` 台伺服器與 `m` 個城市。伺服器 `i` 傳向城市 `j` 的流量為 `Q[i][j]`。給定 `k` 種配置方案，將各伺服器指定到某城市 `c_i`，累積成城市對流量 `F[u][v]`。計費規則：\n- `u == v`：每單位 `1` 元\n- `u != v` 且 `F <= 1000`：每單位 `3` 元\n- `u != v` 且 `F > 1000`：前 `1000` 每單位 `3` 元，超出部分每單位 `2` 元\n\n輸出所有方案中的最低總費用。",
    "input_format": "第 1 行 `n m k`。接著 `n` 行 `Q[i][j]`，再接著 `k` 行各方案的 `c_0..c_{n-1}`。",
    "output_format": "輸出一行最低總費用。",
    "constraints_text": "1 <= n, m, k <= 50；0 <= Q <= 1000",
    "samples": [
      {
        "input": "2 3 3\n30 23 23\n5 25 3\n0 0\n0 1\n0 2\n",
        "output": "217\n"
      },
      {
        "input": "3 4 5\n500 400 800 200\n500 400 100 600\n450 420 800 790\n0 0 0\n0 1 2\n0 2 2\n2 1 2\n1 1 1\n",
        "output": "13470\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "先依該方案加總出城市對流量 `F[u][v]`，**最後才**依分段費率計算費用（不可對單一伺服器流量提前套用優惠）。",
    "sort_order": 42,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：小規模方案",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "2 3 3\n30 23 23\n5 25 3\n0 0\n0 1\n0 2\n",
        "expected_output": "217\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：小規模方案",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 2 1\n10 20\n0\n",
        "expected_output": "70\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：小規模方案",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 3 2\n50 100 10\n0\n1\n",
        "expected_output": "280\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含超過 1000 分段計費",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3 4 5\n500 400 800 200\n500 400 100 600\n450 420 800 790\n0 0 0\n0 1 2\n0 2 2\n2 1 2\n1 1 1\n",
        "expected_output": "13470\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含超過 1000 分段計費",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 2 2\n800 600\n700 500\n0 0\n0 1\n",
        "expected_output": "4700\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含超過 1000 分段計費",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 3 3\n1000 1000 0\n1000 1000 0\n0 1000 1000\n0 0 1\n0 1 2\n2 2 2\n",
        "expected_output": "11000\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p043-boss-maze",
    "code": "P043",
    "exam_ym": "2021-09",
    "title": "魔王迷宮",
    "difficulty": "medium",
    "tags": [
      "模擬",
      "同步更新",
      "集合"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`n × m` 棋盤上有 `k` 隻魔王（起點 `(r, c)`、移動向量 `(s, t)`）。每回合同步執行：\n1. 所有存活魔王在當前格放置炸彈。\n2. 同時移動 `(s, t)`。\n3. 移出棋盤者消失。\n4. 移到**有炸彈的格子**之所有魔王與該格炸彈同時引爆消失。\n\n直到所有魔王消失，輸出仍留有炸彈的格子數。",
    "input_format": "第 1 行 `n m k`。接下來 `k` 行每行 `r c s t`。",
    "output_format": "輸出一行整數，代表剩餘有炸彈的格子數。",
    "constraints_text": "1 <= n, m <= 100；1 <= k <= 500",
    "samples": [
      {
        "input": "1 6 3\n0 0 0 0\n0 2 0 -1\n0 4 0 2\n",
        "output": "4\n"
      },
      {
        "input": "5 5 2\n0 0 3 2\n0 0 2 3\n",
        "output": "3\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "關鍵是**同一回合同時引爆**：先用 `hit` 集合收集本回合踩到炸彈的所有座標，全部判定完再統一從 `bombs` 中移除。",
    "sort_order": 43,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 n = 1",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "1 6 3\n0 0 0 0\n0 2 0 -1\n0 4 0 2\n",
        "expected_output": "4\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 n = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 5 2\n0 1 0 1\n0 3 0 -1\n",
        "expected_output": "1\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 n = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 4 1\n0 0 0 1\n",
        "expected_output": "4\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維同步引爆",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "5 5 2\n0 0 3 2\n0 0 2 3\n",
        "expected_output": "3\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維同步引爆",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "4 4 3\n0 0 1 1\n3 3 -1 -1\n0 3 1 -1\n",
        "expected_output": "6\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維同步引爆",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "5 5 4\n2 2 0 1\n2 2 0 -1\n2 2 1 0\n2 2 -1 0\n",
        "expected_output": "9\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p044-route-arrangement",
    "code": "P044",
    "exam_ym": "2021-11",
    "title": "動線安排",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "網格"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`m × n` 展場可放木樁（`t=0`）或拆木樁（`t=1`）。放木樁時先移除通過該格的既有線段，再向上下左右各自連接最近的木樁；拆木樁時拆除四方向相連的線段（不自動重連）。橫豎線交叉仍只算 1 格面積。\n\n輸出過程中**最大占用面積**與**最終占用面積**。",
    "input_format": "第 1 行 `m n h`。接下來 `h` 行每行 `r c t`。",
    "output_format": "兩行：最大占用面積、最終占用面積。",
    "constraints_text": "1 <= m, n <= 100；1 <= h <= 200",
    "samples": [
      {
        "input": "3 5 6\n0 0 0\n0 2 0\n2 2 0\n2 0 0\n2 4 0\n2 2 1\n",
        "output": "10\n6\n"
      },
      {
        "input": "5 5 7\n2 2 0\n2 4 0\n4 4 0\n4 0 0\n0 3 0\n4 3 0\n4 3 1\n",
        "output": "12\n7\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "分別維護 `peg`、`hl`（水平線）、`vl`（垂直線）三張布林網格，確保拆水平線不會誤刪交叉處的垂直線。",
    "sort_order": 44,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 m = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 6 3\n0 0 0\n0 5 0\n0 2 0\n",
        "expected_output": "6\n6\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 m = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 5 4\n0 0 0\n0 4 0\n0 2 0\n0 2 1\n",
        "expected_output": "5\n2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 m = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 4 2\n0 1 0\n0 1 1\n",
        "expected_output": "1\n0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維含交叉線",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3 5 6\n0 0 0\n0 2 0\n2 2 0\n2 0 0\n2 4 0\n2 2 1\n",
        "expected_output": "10\n6\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維含交叉線",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "5 5 7\n2 2 0\n2 4 0\n4 4 0\n4 0 0\n0 3 0\n4 3 0\n4 3 1\n",
        "expected_output": "12\n7\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維含交叉線",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "4 4 5\n0 0 0\n0 3 0\n3 0 0\n3 3 0\n0 0 1\n",
        "expected_output": "12\n7\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p045-winner-prediction",
    "code": "P045",
    "exam_ym": "2022-01",
    "title": "贏家預測",
    "difficulty": "medium",
    "tags": [
      "模擬",
      "佇列",
      "整數運算"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`n` 位選手（戰力 `S_i`、應變力 `T_i`）依初始隊列兩兩配對比賽，奇數時末位輪空晉級。比較 `a*b` 與 `c*d`（前 >= 後則前勝），並依公式同步更新雙方能力。敗者累積 `m` 敗淘汰。\n每輪重排為：`勝者（含輪空）` 在前、`未淘汰敗者` 在後。輸出最後唯一勝者編號。",
    "input_format": "第 1 行 `n m`。第 2 行 `S`。第 3 行 `T`。第 4 行初始順序 `idx`。",
    "output_format": "輸出一行最後贏家編號。",
    "constraints_text": "2 <= n <= 1000；1 <= m <= 5；乘積 <= 2^60",
    "samples": [
      {
        "input": "4 1\n4 2 5 3\n2 5 1 5\n1 2 3 4\n",
        "output": "4\n"
      },
      {
        "input": "4 5\n4 1 5 3\n6 5 1 6\n4 1 3 2\n",
        "output": "1\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "C++ 務必使用 `long long` 存放 `S, T` 避免乘法溢位，且四項新值都必須用比賽前的舊值 `(a, b, c, d)` 計算。",
    "sort_order": 45,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 1",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "4 1\n4 2 5 3\n2 5 1 5\n1 2 3 4\n",
        "expected_output": "4\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 1\n5 4 3\n2 3 4\n1 2 3\n",
        "expected_output": "2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "5 1\n10 20 5 15 8\n2 1 6 3 4\n5 1 4 2 3\n",
        "expected_output": "4\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次敗部與奇數輪空",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "4 5\n4 1 5 3\n6 5 1 6\n4 1 3 2\n",
        "expected_output": "1\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次敗部與奇數輪空",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "5 2\n3 4 5 2 6\n5 3 2 6 1\n1 3 5 2 4\n",
        "expected_output": "1\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次敗部與奇數輪空",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "6 3\n2 3 4 5 6 7\n7 6 5 4 3 2\n6 1 5 2 4 3\n",
        "expected_output": "3\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p046-string-decoding",
    "code": "P046",
    "exam_ym": "2022-06",
    "title": "字串解碼",
    "difficulty": "medium",
    "tags": [
      "字串處理",
      "deque",
      "逆推"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "編碼操作 `t = f(s, e)`：若 `e` 中 `1` 的個數為奇數，先交換 `s` 的前後兩半（奇數長中央不動）；接著依 `e[i]` 為 `0` / `1` 依序取出 `s` 的開頭 / 結尾放入 `t[i]`。\n\n給定 `m` 次編碼表與最終字串 `s_m`，請**逆向還原原始字串 `s_0`**。",
    "input_format": "第 1 行 `m n`。接下來 `m` 行 `e_0..e_{m-1}`。最後一行編碼後字串。",
    "output_format": "輸出一行原始字串 `s_0`。",
    "constraints_text": "1 <= m, n <= 100",
    "samples": [
      {
        "input": "1 5\n10110\nCABAD\n",
        "output": "BCAAD\n"
      },
      {
        "input": "3 6\n111110\n101101\n000000\nRETYWQ\n",
        "output": "QWERTY\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "逆序走訪每個 `e`，使用 `deque` 從 `i = n-1` 倒回 `0`：`e[i]=='0'` 放左端、`e[i]=='1'` 放右端；若 `1` 的數量為奇數最後再交換前後半。",
    "sort_order": 46,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 5\n10110\nCABAD\n",
        "expected_output": "BCAAD\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 4\n0101\nABCD\n",
        "expected_output": "ACDB\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 5\n11001\nABCDE\n",
        "expected_output": "BAECD\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次編碼 m > 1",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "3 6\n111110\n101101\n000000\nRETYWQ\n",
        "expected_output": "QWERTY\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次編碼 m > 1",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 5\n10101\n01100\nHELLO\n",
        "expected_output": "OHELL\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多次編碼 m > 1",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4 7\n1000001\n1110000\n0101010\n1111111\nAPCSWIN\n",
        "expected_output": "SINWCAP\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p047-cargo-warehouse",
    "code": "P047",
    "exam_ym": "2022-10",
    "title": "運貨站",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "俄羅斯方塊"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`R × C` 倉庫依序從右側水平推入 5 種不可旋轉的方塊 `A, B, C, D, E`（頂端對齊列 `y_i`）。若入口即重疊則丟棄，否則盡量向左推到底停住。\n\n輸出最後的**剩餘空格數**與**被丟棄的貨物數**。",
    "input_format": "第 1 行 `R C n`。接下來 `n` 行每行形狀代碼 `t_i` 與頂端列 `y_i`。",
    "output_format": "輸出一行兩個整數：`空格數 丟棄數`。",
    "constraints_text": "1 <= R <= 30；1 <= C <= 50；1 <= n <= 200",
    "samples": [
      {
        "input": "5 4 6\nB 0\nB 3\nB 1\nB 3\nB 1\nB 2\n",
        "output": "8 2\n"
      },
      {
        "input": "5 6 6\nC 1\nA 1\nE 0\nE 0\nB 0\nA 0\n",
        "output": "13 2\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "把 `A..E` 寫成相對座標清單，從最右側 `cc = C - width` 開始檢查碰撞並逐格向左移動即可。",
    "sort_order": 47,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本方塊",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 4 6\nB 0\nB 3\nB 1\nB 3\nB 1\nB 2\n",
        "expected_output": "8 2\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本方塊",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 5 3\nB 0\nB 1\nB 0\n",
        "expected_output": "9 1\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：基本方塊",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4 6 4\nB 0\nB 0\nB 1\nB 3\n",
        "expected_output": "12 0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：全部 A-E 形狀與阻擋",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "5 6 6\nC 1\nA 1\nE 0\nE 0\nB 0\nA 0\n",
        "expected_output": "13 2\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：全部 A-E 形狀與阻擋",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "6 8 6\nD 0\nE 2\nA 1\nC 4\nB 0\nD 3\n",
        "expected_output": "28 1\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：全部 A-E 形狀與阻擋",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4 4 4\nC 0\nC 2\nC 0\nC 2\n",
        "expected_output": "0 0\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p048-word-generator",
    "code": "P048",
    "exam_ym": "2023-01",
    "title": "造字程式",
    "difficulty": "medium",
    "tags": [
      "字串處理",
      "排列置換",
      "二維陣列"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "長度 `K` 的字串 `S` 依序套用 `Q` 次排列操作 `P`：每次將舊字串第 `i` 個字元搬到新字串第 `P_i` 個位置（1-based）。\n\n對前 `R` 個位置各自輸出 `Q` 次操作後的字元序列（共 `R` 行）。",
    "input_format": "第 1 行 `K Q R`。第 2 行 `S`。接下來 `Q` 行各含 `K` 個排列整數。",
    "output_format": "輸出 `R` 行，每行長度 `Q`。",
    "constraints_text": "1 <= R <= K <= 20；1 <= Q <= 20",
    "samples": [
      {
        "input": "5 4 1\nabcde\n2 1 3 5 4\n5 1 2 4 3\n4 1 2 3 5\n3 1 4 5 2\n",
        "output": "bacd\n"
      },
      {
        "input": "4 3 4\nabac\n4 1 3 2\n1 2 3 4\n2 3 4 1\n",
        "output": "bba\nccb\naac\naaa\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "記錄每次操作後的字串 `hist[q]`，最後做矩陣轉置：第 `j` 行輸出 `hist[0][j]..hist[Q-1][j]`。",
    "sort_order": 48,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：R = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "5 4 1\nabcde\n2 1 3 5 4\n5 1 2 4 3\n4 1 2 3 5\n3 1 4 5 2\n",
        "expected_output": "bacd\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 2 1\nabc\n2 3 1\n2 3 1\n",
        "expected_output": "cb\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "4 3 1\nzxyw\n4 3 2 1\n2 1 4 3\n3 4 1 2\n",
        "expected_output": "wyz\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：R <= K",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 3 4\nabac\n4 1 3 2\n1 2 3 4\n2 3 4 1\n",
        "expected_output": "bba\nccb\naac\naaa\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：R <= K",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 4 3\ncat\n2 3 1\n3 1 2\n1 2 3\n2 1 3\n",
        "expected_output": "tcca\ncaac\nattt\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：R <= K",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5 2 3\nhello\n5 4 3 2 1\n5 4 3 2 1\n",
        "expected_output": "oh\nle\nll\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p049-special-positions",
    "code": "P049",
    "exam_ym": "2023-06",
    "title": "特殊位置",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "曼哈頓距離",
      "枚舉"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "對於 `n × m` 正整數矩陣中元素 `x = A[i][j]`，若所有與 `(i, j)` 曼哈頓距離 `<= x` 的元素總和（含自身）`% 10 == x % 10`，則稱 `(i, j)` 為特殊位置。\n\n輸出特殊位置總數 `k`，並依列優先順序輸出所有座標。",
    "input_format": "第 1 行 `n m`。接下來 `n` 行每行 `m` 個正整數（`1..9`）。",
    "output_format": "第 1 行 `k`。接下來 `k` 行 `i j`（0-based）。",
    "constraints_text": "1 <= n, m <= 50；1 <= A[i][j] <= 9",
    "samples": [
      {
        "input": "1 5\n3 1 4 5 1\n",
        "output": "2\n0 0\n0 2\n"
      },
      {
        "input": "5 6\n1 3 4 1 3 1\n1 1 4 1 3 1\n1 1 3 2 5 3\n4 3 3 1 4 1\n5 2 1 1 1 1\n",
        "output": "4\n0 2\n1 3\n2 3\n3 3\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "因為 `x <= 9`，每格只需走訪曼哈頓距離 `<= x` 的小菱形區域（最多 `181` 格），直接計算總和即可。",
    "sort_order": 49,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 5\n3 1 4 5 1\n",
        "expected_output": "2\n0 0\n0 2\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 1\n5\n",
        "expected_output": "1\n0 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 4\n1 1 1 1\n",
        "expected_output": "0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維陣列",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 6\n1 3 4 1 3 1\n1 1 4 1 3 1\n1 1 3 2 5 3\n4 3 3 1 4 1\n5 2 1 1 1 1\n",
        "expected_output": "4\n0 2\n1 3\n2 3\n3 3\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維陣列",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3\n1 2 3\n4 5 6\n7 8 9\n",
        "expected_output": "1\n1 1\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維陣列",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 2\n2 2\n2 4\n",
        "expected_output": "0\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p050-card-game",
    "code": "P050",
    "exam_ym": "2023-10",
    "title": "卡牌遊戲",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "消除"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`n × m` 表格中每種數字恰出現兩次。若同數值 `x` 的兩張牌位於同一列或同一欄，且中間沒有任何未移除的牌，即可消除並得 `x` 分。\n\n不斷消除直到無法繼續，輸出總得分。",
    "input_format": "第 1 行 `n m`。接下來 `n` 行每行 `m` 個非負整數。",
    "output_format": "輸出一行整數，代表總得分。",
    "constraints_text": "1 <= n <= 20；1 <= m <= 40；0 <= 數值 <= 1000",
    "samples": [
      {
        "input": "1 8\n0 2 3 3 0 2 5 5\n",
        "output": "8\n"
      },
      {
        "input": "3 6\n0 2 3 8 0 2\n1 1 4 4 5 7\n5 6 3 8 6 7\n",
        "output": "29\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "因為消除牌對只會解除阻擋、永遠不會製造新阻擋，所以任意順序消除最終得到的總分都相同！重複掃描所有未消牌對直到一輪無更新即可。",
    "sort_order": 50,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 8\n0 2 3 3 0 2 5 5\n",
        "expected_output": "8\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 6\n1 2 3 1 2 3\n",
        "expected_output": "0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：n = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 6\n1 2 2 1 3 3\n",
        "expected_output": "6\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維連環消除",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "3 6\n0 2 3 8 0 2\n1 1 4 4 5 7\n5 6 3 8 6 7\n",
        "expected_output": "29\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維連環消除",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 2\n1 2\n2 1\n",
        "expected_output": "0\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維連環消除",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 4\n5 1 1 5\n9 2 2 9\n",
        "expected_output": "17\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p051-bee-observation",
    "code": "P051",
    "exam_ym": "2024-01",
    "title": "蜜蜂觀察",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "六角網格"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "蜜蜂從 `m × n` 蜂巢的**左下角 `(m-1, 0)`** 出發，依 6 種方向移動 `k` 步（`0`:上 `1`:右 `2`:右下 `3`:下 `4`:左 `5`:左上）。若該步出界則停留在原地，仍需記錄目前格字元。\n\n輸出依序走過的 `k` 個字元字串，以及不同字元數（區分大小寫）。",
    "input_format": "第 1 行 `m n k`。接下來 `m` 行長度 `n` 的字串。最後一行 `k` 個方向。",
    "output_format": "兩行：經過字元組成的字串、相異字元數。",
    "constraints_text": "1 <= m, n <= 20；1 <= k <= 100",
    "samples": [
      {
        "input": "2 4 5\nTyuI\nABaB\n0 1 2 3 0\n",
        "output": "Tyaau\n4\n"
      },
      {
        "input": "4 6 11\nrMmnis\nLRveEX\nZexDoc\nHAdbHA\n0 1 5 1 1 0 3 0 0 1 0\n",
        "output": "ZeLRvmvmmnn\n7\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "照題表定義 6 組 `(dr, dc)` 向量：`(-1,0),(0,1),(1,1),(1,0),(0,-1),(-1,-1)`，每次撞牆保持原地並加入集合統計相異字元數。",
    "sort_order": 51,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 2",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "2 4 5\nTyuI\nABaB\n0 1 2 3 0\n",
        "expected_output": "Tyaau\n4\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 3 4\naBc\nDeF\n4 3 1 0\n",
        "expected_output": "DDeB\n3\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 2 3\nAB\nCD\n2 5 1\n",
        "expected_output": "CCD\n2\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般蜂巢與撞牆",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 6 11\nrMmnis\nLRveEX\nZexDoc\nHAdbHA\n0 1 5 1 1 0 3 0 0 1 0\n",
        "expected_output": "ZeLRvmvmmnn\n7\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般蜂巢與撞牆",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3 6\nabc\ndef\nghi\n0 0 0 1 2 2\n",
        "expected_output": "daabff\n4\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般蜂巢與撞牆",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "1 4 4\nXyZw\n1 1 4 0\n",
        "expected_output": "yZyy\n2\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p052-electronic-canvas",
    "code": "P052",
    "exam_ym": "2024-06",
    "title": "電子畫布",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "曼哈頓距離",
      "模擬"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`H × W` 畫布初值皆為 `0`。執行 `N` 次畫筆操作 `(r, c, t, x)`：對所有滿足 `|i - r| + |j - c| <= t` 的格子 `(i, j)` 加上 `x`。輸出最終畫布。",
    "input_format": "第 1 行 `H W N`。接下來 `N` 行每行 `r c t x`。",
    "output_format": "輸出 `H` 行，每行 `W` 個整數（空白隔開）。",
    "constraints_text": "1 <= H, W <= 20；1 <= N <= 100",
    "samples": [
      {
        "input": "1 20 3\n0 13 5 7\n0 6 4 4\n0 13 12 6\n",
        "output": "0 6 10 10 10 10 10 10 17 17 17 13 13 13 13 13 13 13 13 6\n"
      },
      {
        "input": "6 7 3\n3 2 2 1\n1 6 1 2\n1 3 2 5\n",
        "output": "0 0 5 5 5 0 2\n0 5 6 5 5 7 2\n0 1 6 6 5 0 2\n1 1 1 6 1 0 0\n0 1 1 1 0 0 0\n0 0 1 0 0 0 0\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "因為 `H, W <= 20, N <= 100`，直接對每次操作遍歷整個畫布檢查曼哈頓距離即可。",
    "sort_order": 52,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：H = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 20 3\n0 13 5 7\n0 6 4 4\n0 13 12 6\n",
        "expected_output": "0 6 10 10 10 10 10 10 17 17 17 13 13 13 13 13 13 13 13 6\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：H = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 5 2\n0 0 1 3\n0 4 2 5\n",
        "expected_output": "3 3 5 5 5\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：H = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 3 1\n0 1 0 9\n",
        "expected_output": "0 9 0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維畫布疊色",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "6 7 3\n3 2 2 1\n1 6 1 2\n1 3 2 5\n",
        "expected_output": "0 0 5 5 5 0 2\n0 5 6 5 5 7 2\n0 1 6 6 5 0 2\n1 1 1 6 1 0 0\n0 1 1 1 0 0 0\n0 0 1 0 0 0 0\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維畫布疊色",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3 2\n1 1 1 2\n0 0 2 1\n",
        "expected_output": "1 3 1\n3 3 2\n1 2 0\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維畫布疊色",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4 5 3\n0 4 3 1\n3 0 3 2\n2 2 1 5\n",
        "expected_output": "2 1 1 1 1\n2 2 6 1 1\n2 7 7 6 1\n2 2 7 2 1\n",
        "sort_order": 6
      }
    ]
  }
];
