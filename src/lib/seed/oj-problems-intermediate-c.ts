import type { SeedOjProblemInput } from "./oj-problems";

export const SEED_OJ_INTERMEDIATE_PROBLEMS_C: SeedOjProblemInput[] = [
  {
    "slug": "p053-collect-gems",
    "code": "P053",
    "exam_ym": "2024-10",
    "title": "蒐集寶石",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "方向轉向"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "機器人從 `(r, c)` 面向東方出發。若目前格寶石數為 `0` 則停止；否則得分加上該格寶石數、拿走 1 顆寶石。若總分為 `K` 的倍數就右轉；若前方是牆（`-1`）或界外就持續右轉直到可走並前進一格。輸出總共拿到的寶石數。",
    "input_format": "第 1 行 `M N K r c`。接下來 `M` 行地圖。",
    "output_format": "輸出一行整數，代表蒐集寶石數。",
    "constraints_text": "1 <= M <= 100；2 <= N <= 100；2 <= K <= 20",
    "samples": [
      {
        "input": "1 7 3 0 4\n1 -1 2 1 2 1 0\n",
        "output": "5\n"
      },
      {
        "input": "4 5 4 2 1\n2 0 1 1 1\n2 -1 0 2 -1\n0 3 2 3 0\n-1 1 -1 3 0\n",
        "output": "8\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "按步驟模擬四方向 `E(0,1), S(1,0), W(0,-1), N(-1,0)`，注意原地右轉不算再次踩到該格。",
    "sort_order": 53,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 M = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 7 3 0 4\n1 -1 2 1 2 1 0\n",
        "expected_output": "5\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 M = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 4 2 0 1\n1 1 1 0\n",
        "expected_output": "2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 M = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 3 3 0 0\n2 1 1\n",
        "expected_output": "3\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維迷宮",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 5 4 2 1\n2 0 1 1 1\n2 -1 0 2 -1\n0 3 2 3 0\n-1 1 -1 3 0\n",
        "expected_output": "8\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維迷宮",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 2 3 0 0\n1 2\n1 1\n",
        "expected_output": "4\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維迷宮",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3 2 1 1\n1 1 -1\n1 1 1\n0 1 1\n",
        "expected_output": "4\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p054-string-operations",
    "code": "P054",
    "exam_ym": "2025-01",
    "title": "字串操作",
    "difficulty": "medium",
    "tags": [
      "字串處理",
      "模擬"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "偶數長度小寫字串 `S` 依序執行 `k` 次操作：\n- `0`：兩兩交換\n- `1`：兩兩按字典序排序\n- `2`：完美重排（前後半段交錯）\n\n輸出最終字串。",
    "input_format": "第 1 行 `S`。第 2 行 `k`。接下來 `k` 行操作編號。",
    "output_format": "輸出一行最終字串。",
    "constraints_text": "2 <= |S| <= 100（偶數）；1 <= k <= 100",
    "samples": [
      {
        "input": "apcsntnu\n1\n2\n",
        "output": "anptcnsu\n"
      },
      {
        "input": "facebook\n4\n2\n0\n2\n1\n",
        "output": "bocfkoae\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "實作三種字串操作函式依序套用即可，注意操作 `1` 只排序每對相鄰兩字元。",
    "sort_order": 54,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單次完美重排",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "apcsntnu\n1\n2\n",
        "expected_output": "anptcnsu\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單次完美重排",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "abcd\n1\n2\n",
        "expected_output": "acbd\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：單次完美重排",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "abcdef\n1\n2\n",
        "expected_output": "adbecf\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：混合多次操作",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "facebook\n4\n2\n0\n2\n1\n",
        "expected_output": "bocfkoae\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：混合多次操作",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "family\n2\n1\n0\n",
        "expected_output": "famiyl\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：混合多次操作",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "zzxxaaww\n5\n0\n2\n1\n2\n0\n",
        "expected_output": "waxzwaxz\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p055-wheel-score",
    "code": "P055",
    "exam_ym": "2025-06",
    "title": "轉盤得分",
    "difficulty": "medium",
    "tags": [
      "字串處理",
      "循環位移",
      "統計"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`m` 個長度 `n` 的字母輪盤進行 `k` 回合。每回合每個輪盤旋轉 `d` 格（正=右移、負=左移，接續上回合狀態），每個位置取出現最多次字母的次數加總為該回合分數。輸出 `k` 回合總分。",
    "input_format": "第 1 行 `m n k`。接著 `m` 行初始字串，再接著 `k` 行每行 `m` 個位移。",
    "output_format": "輸出一行總分。",
    "constraints_text": "1 <= m, n, k <= 30；-100 <= d <= 100",
    "samples": [
      {
        "input": "3 6 2\napcsie\ntaiwan\nicpeda\n1 0 -4\n7 -3 2\n",
        "output": "17\n"
      },
      {
        "input": "4 3 3\nabc\nbab\ncbc\nabc\n-1 -6 -6 -7\n5 -3 4 0\n-7 4 2 8\n",
        "output": "21\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "注意位移先做 `sh = d % n`（Python 負數取餘已為 `[0, n-1]`），再做向右切片旋轉。",
    "sort_order": 55,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 3",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "3 6 2\napcsie\ntaiwan\nicpeda\n1 0 -4\n7 -3 2\n",
        "expected_output": "17\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 4 1\nabcd\nbcda\ncdab\n0 -1 -2\n",
        "expected_output": "8\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：m = 3",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 5 2\naaaaa\nbbbbb\naabbb\n10 -10 3\n1 2 -1\n",
        "expected_output": "20\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般輪盤數",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 3 3\nabc\nbab\ncbc\nabc\n-1 -6 -6 -7\n5 -3 4 0\n-7 4 2 8\n",
        "expected_output": "21\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般輪盤數",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 2 3\nab\nba\n1 0\n-1 -1\n3 -5\n",
        "expected_output": "12\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：一般輪盤數",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5 4 2\nabcd\nabcd\naaaa\nbbbb\ncccc\n1 2 3 4 5\n-1 -2 -3 -4 -5\n",
        "expected_output": "19\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p056-comet-impact",
    "code": "P056",
    "exam_ym": "2025-10",
    "title": "彗星撞擊",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "範圍更新"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`R × C` 地圖初始高度 `D`，有 `K` 隻清醒恐龍（可同格）。發生 `M` 次正方形撞擊 `(a, b, S, d)`（`S` 為奇數）。若範圍內有清醒恐龍，該範圍清醒恐龍全數暈眩且地面不變；否則範圍內地面高度全減 `d`。輸出 `最高高度 最低高度 剩餘清醒恐龍數`。",
    "input_format": "第 1 行 `R C D`。第 2 行 `K` 及 `K` 行座標。再一行 `M` 及 `M` 行 `a b S d`。",
    "output_format": "輸出一行三個整數：`最高 最低 清醒數`。",
    "constraints_text": "1 <= R, C, D <= 100；0 <= K <= 100；1 <= M <= 100",
    "samples": [
      {
        "input": "1 10 5\n5\n0 5\n0 4\n0 4\n0 1\n0 1\n2\n0 0 1 4\n0 3 3 1\n",
        "output": "5 1 3\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "注意暈眩的恐龍不會恢復，且同一格可有多隻恐龍，需逐隻標記 `awake` 狀態。",
    "sort_order": 56,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 10 5\n5\n0 5\n0 4\n0 4\n0 1\n0 1\n2\n0 0 1 4\n0 3 3 1\n",
        "expected_output": "5 1 3\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 5 10\n0\n2\n0 2 3 4\n0 2 1 10\n",
        "expected_output": "10 -4 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 4 3\n2\n0 1\n0 1\n2\n0 1 1 5\n0 1 1 5\n",
        "expected_output": "3 -2 0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維撞擊",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4 4 10\n3\n1 1\n2 2\n3 3\n3\n0 0 3 2\n0 0 3 4\n3 3 1 9\n",
        "expected_output": "10 6 1\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維撞擊",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3 5\n1\n1 1\n2\n1 1 3 3\n1 1 3 8\n",
        "expected_output": "-3 -3 0\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維撞擊",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5 5 1\n2\n0 0\n4 4\n3\n2 2 3 5\n0 4 1 2\n2 2 5 10\n",
        "expected_output": "1 -4 0\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p057-aerial-photo",
    "code": "P057",
    "exam_ym": "2025-10",
    "title": "航空拍照圖",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "矩陣旋轉"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "兩張 `R × C` 灰階照片 `A, B`，可將照片旋轉 `0°/90°/180°/270°`（旋轉後尺寸不同則相似度為 `0%`）。相似度為 `floor(100 × 相同格數 / (R×C))%`。輸出最高相似度。",
    "input_format": "第 1 行 `R C`。接著 `R` 行 `A`，再 `R` 行 `B`。",
    "output_format": "輸出整數並接 `%`。",
    "constraints_text": "1 <= R, C <= 200；0 <= 灰階 <= 255",
    "samples": [
      {
        "input": "6 5\n0 1 1 1 1\n0 2 2 2 2\n0 3 3 3 3\n0 4 4 4 4\n0 5 5 5 5\n0 6 6 6 6\n6 6 6 6 6\n5 5 5 5 5\n4 4 4 4 4\n7 7 7 7 0\n8 8 8 8 0\n9 9 9 9 0\n",
        "output": "50%\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "固定 `A` 不動，將 `B` 連續順時針旋轉 4 次，只要尺寸相同就逐格比對更新最大相似度。",
    "sort_order": 57,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 4\n1 2 3 4\n4 3 2 1\n",
        "expected_output": "100%\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 5\n1 1 2 3 4\n1 1 2 3 5\n",
        "expected_output": "80%\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 3\n5 5 5\n5 5 5\n",
        "expected_output": "100%\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維矩陣旋轉",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "6 5\n0 1 1 1 1\n0 2 2 2 2\n0 3 3 3 3\n0 4 4 4 4\n0 5 5 5 5\n0 6 6 6 6\n6 6 6 6 6\n5 5 5 5 5\n4 4 4 4 4\n7 7 7 7 0\n8 8 8 8 0\n9 9 9 9 0\n",
        "expected_output": "50%\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維矩陣旋轉",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 2\n1 2\n3 4\n3 1\n4 2\n",
        "expected_output": "100%\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維矩陣旋轉",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3\n1 0 0\n0 1 0\n0 0 1\n0 0 1\n0 1 0\n1 0 0\n",
        "expected_output": "100%\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p058-product-origin",
    "code": "P058",
    "exam_ym": "2025-10",
    "title": "商品包裝地",
    "difficulty": "medium",
    "tags": [
      "字串處理",
      "校驗碼",
      "統計"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "給定 `N` 筆 13 碼商品條碼。前 3 碼為產地，第 13 碼為檢驗碼 `C`。若前 12 碼奇數位和 `S_odd`、偶數位和 `S_even` 滿足 `(S_odd + 3*S_even + C) % 10 == 0`，則合法。\n\n找出合法條碼中出現最多次的產地（**保留前導零**）及其次數。",
    "input_format": "第 1 行 `N`。接下來 `N` 行各 13 位數字條碼。",
    "output_format": "輸出一行：`3位產地 次數`。",
    "constraints_text": "1 <= N <= 100",
    "samples": [
      {
        "input": "4\n4710018000102\n0309876543216\n4711234560012\n3001111111118\n",
        "output": "471 2\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "以字串處理保留前導零（如 `030`），驗證校驗碼後用雜湊表統計產地頻率。",
    "sort_order": 58,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：全部合法",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "4\n4710018000102\n0309876543216\n4711234560012\n3001111111118\n",
        "expected_output": "471 2\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：全部合法",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3\n0300000000001\n0300000000018\n4710000000009\n",
        "expected_output": "030 2\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：全部合法",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2\n0010000000009\n0010000000016\n",
        "expected_output": "001 2\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含無效條碼與前導零",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "5\n4710000000009\n4710000000000\n4710000000001\n0300000000001\n0300000000018\n",
        "expected_output": "030 2\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含無效條碼與前導零",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4\n9990000000003\n0070000000003\n0070000000010\n9990000000000\n",
        "expected_output": "007 2\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含無效條碼與前導零",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "1\n0000000000000\n",
        "expected_output": "000 1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p059-student-grades-2026",
    "code": "P059",
    "exam_ym": "2026-06",
    "title": "學生成績計算",
    "difficulty": "medium",
    "tags": [
      "排序",
      "統計",
      "模擬"
    ],
    "time_limit_ms": 1000,
    "memory_limit_mb": 256,
    "statement_md": "`N` 位學生各考了 `k_i` 次。老師去掉每位學生最高 `x` 個與最低 `y` 個成績後，取剩餘成績平均並**無條件捨去**作為總成績。輸出總成績最高的學生編號（同分取編號最小）與成績。",
    "input_format": "第 1 行 `N`。接著 `N` 行先給 `k_i` 再給 `k_i` 個成績。最後一行 `x y`。",
    "output_format": "輸出一行：`學生編號 總成績`。",
    "constraints_text": "1 <= N <= 100；3 <= k_i <= 10；0 <= x, y <= 1",
    "samples": [
      {
        "input": "3\n5 80 90 70 100 60\n4 88 92 76 84\n3 100 100 90\n1 1\n",
        "output": "3 100\n"
      },
      {
        "input": "4\n3 60 70 80\n5 90 90 80 70 60\n4 100 50 50 100\n3 85 85 85\n0 0\n",
        "output": "4 85\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "對每位學生排序後切片 `arr[y : len(arr) - x]`（注意 `x == 0` 時不可寫 `arr[y:-0]`！），取整數平均並以嚴格大於更新冠軍。",
    "sort_order": 59,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：x=0, y=0 或 N=1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1\n4 60 80 70 90\n1 1\n",
        "expected_output": "1 75\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：x=0, y=0 或 N=1",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "4\n3 60 70 80\n5 90 90 80 70 60\n4 100 50 50 100\n3 85 85 85\n0 0\n",
        "expected_output": "4 85\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：x=0, y=0 或 N=1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3\n3 10 20 30\n3 20 20 20\n3 15 20 25\n0 0\n",
        "expected_output": "1 20\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：去極值與同分判定",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3\n5 80 90 70 100 60\n4 88 92 76 84\n3 100 100 90\n1 1\n",
        "expected_output": "3 100\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：去極值與同分判定",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3\n4 100 100 0 0\n3 90 50 50\n4 0 50 50 100\n1 0\n",
        "expected_output": "2 50\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：去極值與同分判定",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "4\n3 100 0 0\n3 0 100 0\n3 0 0 100\n3 1 1 1\n1 1\n",
        "expected_output": "4 1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p060-flower-bed",
    "code": "P060",
    "exam_ym": "2026-06",
    "title": "花圃區域選擇",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "滑動子矩陣",
      "集合"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "`N × M` 花圃中 `-1` 為障礙物，正整數為花朵種類。挑選一塊不含障礙物的 `R × C` 子矩陣，優先順序：花朵種類數最多 → 左上角 `i + j` 最小 → `i` 最小。輸出 `i j k`（0-based 與種類數）。",
    "input_format": "第 1 行 `N M R C`。接著 `N` 行 `M` 個整數。",
    "output_format": "輸出一行：`i j k`。",
    "constraints_text": "1 <= R <= N <= 50；1 <= C <= M <= 50",
    "samples": [
      {
        "input": "3 4 2 2\n1 2 3 4\n2 3 -1 5\n1 2 4 5\n",
        "output": "0 0 3\n"
      },
      {
        "input": "4 5 2 3\n1 2 3 4 5\n2 3 4 5 6\n-1 1 2 3 4\n7 8 9 1 2\n",
        "output": "1 1 5\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "枚舉所有合法左上角 `(i, j)`，檢查不含 `-1` 後用集合統計相異花種數並依三層鍵值 `(k, -(i+j), -i)` 取最佳。",
    "sort_order": 60,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：無障礙物或 1x1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 2 1 1\n5 5\n5 5\n",
        "expected_output": "0 0 1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：無障礙物或 1x1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 3 2 2\n1 1 2\n1 1 3\n2 3 4\n",
        "expected_output": "0 1 3\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：無障礙物或 1x1",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 4 2 2\n1 2 3 4\n1 2 3 4\n",
        "expected_output": "0 0 2\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含障礙物與同分排序",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3 4 2 2\n1 2 3 4\n2 3 -1 5\n1 2 4 5\n",
        "expected_output": "0 0 3\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含障礙物與同分排序",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "4 5 2 3\n1 2 3 4 5\n2 3 4 5 6\n-1 1 2 3 4\n7 8 9 1 2\n",
        "expected_output": "1 1 5\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含障礙物與同分排序",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 3 2 2\n-1 1 2\n3 4 5\n6 7 -1\n",
        "expected_output": "0 1 4\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p061-led-screen-shift",
    "code": "P061",
    "exam_ym": "2026-06",
    "title": "LED 螢幕偏移還原",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "循環位移",
      "枚舉"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "`N × M` 螢幕畫面 `b` 是正常畫面 `a` 循環偏移後的結果。求將 `b` **先向右循環移 `r` 次、再向下循環移 `d` 次**（`0 <= r < M, 0 <= d < N`）還原成 `a` 的最少總步數 `r + d`（相同時選 `d` 最小）。",
    "input_format": "第 1 行 `N M`。接著 `N` 行畫面 `a`，再 `N` 行畫面 `b`。",
    "output_format": "輸出一行：`r d`。",
    "constraints_text": "1 <= N, M <= 50",
    "samples": [
      {
        "input": "3 3\n.B.\nADA\n.C.\n..B\nAAD\n..C\n",
        "output": "2 0\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "枚舉所有 `(d, r)` 組合（最多 2500 組），檢查 `b[(i-d)%N][(j-r)%M] == a[i][j]`，以 `(r + d, d)` 最小者為答案。",
    "sort_order": 61,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：僅水平偏移",
        "subtask_points": 50,
        "is_sample": true,
        "stdin_text": "3 3\n.B.\nADA\n.C.\n..B\nAAD\n..C\n",
        "expected_output": "2 0\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：僅水平偏移",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "1 4\nABCD\nBCDA\n",
        "expected_output": "1 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：僅水平偏移",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 2\nAA\nAA\nAA\nAA\n",
        "expected_output": "0 0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維偏移與多解挑選",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 3\nABC\nDEF\nGHI\nFDE\nIGH\nCAB\n",
        "expected_output": "2 1\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維偏移與多解挑選",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "3 3\nABC\nDEF\nGHI\nHIG\nBCA\nEFD\n",
        "expected_output": "1 2\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維偏移與多解挑選",
        "subtask_points": 50,
        "is_sample": false,
        "stdin_text": "2 3\nAB.\n..C\n..C\nAB.\n",
        "expected_output": "0 1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p062-treasure-hunt",
    "code": "P062",
    "exam_ym": "2026-10",
    "title": "尋寶遊戲",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "反推"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "`R × C` 地圖（1-based）每格有寶藏價值 `y`。進行 `K` 次探勘，中心 `(r, c)` 上下延伸 `s`、左右延伸 `t`，地圖外回傳 `-1`。地圖內回傳規則：\n- 第 `1` 或 `R` 列（`R=1` 只加一次）：中心 `2(y+1)`，其他 `y+1`\n- 其他列：中心 `2y`，其他 `y`\n\n輸出所有格子的寶藏價值（從未探勘到輸出 `-1`）。",
    "input_format": "第 1 行 `R C`。第 2 行 `K`。每次探勘先一行 `r c s t`，接著 `2s+1` 行每行 `2t+1` 個整數。",
    "output_format": "輸出 `R` 行，每行 `C` 個整數。",
    "constraints_text": "1 <= R, C <= 100；1 <= K <= 50",
    "samples": [
      {
        "input": "1 4\n1\n1 3 0 1\n1 4 1\n",
        "output": "-1 0 1 0\n"
      },
      {
        "input": "4 3\n2\n1 2 1 1\n-1 -1 -1\n1 42 1\n1 7 13\n2 2 1 0\n21\n14\n37\n",
        "output": "0 20 0\n1 7 13\n-1 37 -1\n-1 -1 -1\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "依是否為本次中心先決定是否除以 `2`，再依是否落在整張地圖第 `1` 或第 `R` 列決定是否減 `1`。",
    "sort_order": 62,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：R = 1",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 4\n1\n1 3 0 1\n1 4 1\n",
        "expected_output": "-1 0 1 0\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 5\n1\n1 1 0 1\n-1 10 5\n",
        "expected_output": "4 4 -1 -1 -1\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 3\n2\n1 1 0 0\n2\n1 3 0 0\n20\n",
        "expected_output": "0 -1 9\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維多組探勘",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 3\n2\n1 2 1 1\n-1 -1 -1\n1 42 1\n1 7 13\n2 2 1 0\n21\n14\n37\n",
        "expected_output": "0 20 0\n1 7 13\n-1 37 -1\n-1 -1 -1\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維多組探勘",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3\n1\n2 2 1 1\n1 2 3\n4 10 6\n7 8 9\n",
        "expected_output": "0 1 2\n4 5 6\n6 7 8\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維多組探勘",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 2\n1\n1 1 0 1\n-1 6 3\n",
        "expected_output": "2 2\n-1 -1\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p063-crossword-generator",
    "code": "P063",
    "exam_ym": "2026-10",
    "title": "字謎盤面產生器",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "字串處理",
      "模擬"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "`R × C` 盤面依序嘗試放置 `K` 個大寫單字（起點 `(r, c)`、`0`=水平向右、`1`=垂直向下）。若超出邊界或與既有字母衝突（**包含中間格**）則整字略過。最後空格印 `*`，**曾為任一單字首尾字母**印該字母，其餘被經過的格子印 `_`。",
    "input_format": "第 1 行 `R C K`。接下來 `K` 行 `r c D w`。",
    "output_format": "輸出 `R` 行，每行 `C` 個字元。",
    "constraints_text": "1 <= R, C <= 200；1 <= K <= 100",
    "samples": [
      {
        "input": "1 15 2\n1 1 0 PYTHON\n1 9 0 JAVA\n",
        "output": "P____N**J__A***\n"
      },
      {
        "input": "5 5 5\n1 3 1 HELLO\n1 3 0 HOLO\n3 1 0 SALES\n5 3 0 OAK\n2 2 1 TEA\n",
        "output": "**H**\n**_**\nS___S\n**_**\n**O_K\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "先完整檢查合法性再寫入；用兩張網格分別記錄實際字母 `ch` 與是否為某單字首尾 `is_end`。",
    "sort_order": 63,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維水平放置",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "1 15 2\n1 1 0 PYTHON\n1 9 0 JAVA\n",
        "expected_output": "P____N**J__A***\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維水平放置",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 10 2\n1 1 0 HELLO\n1 5 0 ORANGE\n",
        "expected_output": "H___O____E\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維水平放置",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 8 2\n1 1 0 CODE\n1 4 0 EZ\n",
        "expected_output": "C__EZ***\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維交叉與衝突略過",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 5 5\n1 3 1 HELLO\n1 3 0 HOLO\n3 1 0 SALES\n5 3 0 OAK\n2 2 1 TEA\n",
        "expected_output": "**H**\n**_**\nS___S\n**_**\n**O_K\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維交叉與衝突略過",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "2 5 2\n2 1 0 PAPER\n1 3 1 UP\n",
        "expected_output": "**U**\nP_P_R\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維交叉與衝突略過",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "4 4 3\n1 1 0 ABCD\n1 1 1 AEFG\n4 1 0 GHIJ\n",
        "expected_output": "A__D\n_***\n_***\nG__J\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p064-sports-points",
    "code": "P064",
    "exam_ym": "2026-10",
    "title": "運動積分",
    "difficulty": "medium",
    "tags": [
      "模擬",
      "二維陣列",
      "統計"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "學校舉辦為期 `K` 天的運動積分賽，共有 `N` 位選手參加，**選手編號為 `1`～`N`**。每一天都會記錄每位選手步行、跑步、騎自行車各花了幾分鐘。\n\n**每日「日積分」計算方式**：\n步行每滿 `10` 分鐘得 `X` 分、跑步每滿 `10` 分鐘得 `Y` 分、騎自行車每滿 `10` 分鐘得 `Z` 分，三項加起來。**不滿 `10` 分鐘的部分不得分**（例如步行 `25` 分鐘只算滿 `2` 次 `10` 分鐘，得 `2 * X` 分）。\n\n**每日結束時的加分與扣分**（皆以當天的「日積分」判斷，不含前幾天的加減分）：\n- 當天日積分**最高**的選手加 `A` 分；當天日積分**最低**的選手扣 `B` 分。\n- 從**第 `2` 天**起，若當天日積分**嚴格大於自己前一天的日積分**，再加 `S` 分（第 `1` 天沒有前一天，不會有進步加分；與前一天相等也不加分）。\n\n**總積分**：每位選手 `K` 天日積分的總和，加上所有加分、減去所有扣分。請找出總積分最高的選手，輸出他的編號與總積分。\n\n**題目保證**：同一天所有選手的日積分互不相同；所有選手的總積分也互不相同。",
    "input_format": "第 1 行包含兩個正整數 `N` 與 `K`，代表選手人數與比賽天數。\n\n第 2 行包含六個正整數 `X Y Z A B S`：`X, Y, Z` 依序是步行、跑步、騎自行車每滿 `10` 分鐘的分數；`A, B, S` 依序是當天最高加分、當天最低扣分、日積分大於前一天的進步加分。\n\n接下來有 `N` 行，第 `i` 行是第 `i` 位選手的紀錄，共有 `3K` 個整數；每 `3` 個一組，依序是第 `1` 天、第 `2` 天、……、第 `K` 天的紀錄；每組 `3` 個整數依序是當天**步行、跑步、騎自行車**的分鐘數。同一行數字以單一空白隔開。",
    "output_format": "輸出一行兩個整數：總積分最高的選手編號（`1`～`N`）以及他的總積分，中間以一個空白隔開。",
    "constraints_text": "2 <= N <= 20\n1 <= K <= 20\n1 <= X, Y, Z, A, B, S <= 10\n每個分鐘數皆為 0 到 120 之間的整數（含）\n保證同一天所有選手的日積分互不相同，且所有選手的總積分互不相同",
    "samples": [
      {
        "input": "2 3\n2 5 3 4 2 3\n25 10 0 40 0 19 15 30 5\n0 34 12 30 9 0 20 25 30\n",
        "output": "2 56\n",
        "explanation": "每 3 個數字為一天（步行、跑步、騎車），不滿 10 分鐘不計分。\n選手 1 三天日積分：第 1 天 2×2+1×5+0×3=9、第 2 天 4×2+0×5+1×3=11、第 3 天 1×2+3×5+0×3=17；每日加減分依序為 -2（最低）、+4+3（最高與進步）、-2+3（最低與進步），總積分 = 9+11+17-2+4+3-2+3 = 43。\n選手 2 三天日積分：18、6、23；每日加減分依序為 +4（最高）、-2（最低）、+4+3（最高與進步），總積分 = 18+6+23+4-2+4+3 = 56。\n總積分最高的是選手 2，輸出 2 56。"
      },
      {
        "input": "4 3\n3 2 4 6 3 5\n45 27 20 20 5 15 35 5 20\n55 50 20 18 50 55 10 34 12\n40 0 10 34 18 40 20 45 45\n30 0 15 60 5 0 34 18 12\n",
        "output": "3 89\n",
        "explanation": "選手 1 三天日積分 (24, 10, 17)，加減分：—、-3、+5 → 總積分 53。\n選手 2 三天日積分 (33, 33, 13)（第 2 天與第 1 天相同，沒有進步加分），加減分：+6、+6、-3 → 總積分 88。\n選手 3 三天日積分 (16, 27, 30)，加減分：—、+5、+6+5 → 總積分 89。\n選手 4 三天日積分 (13, 18, 15)，加減分：-3、+5、— → 總積分 48。\n選手 2 雖日積分總和 79 最高，但選手 3 加上加減分後 89 最高，輸出 3 89。"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "### 解題思路\n1. 先建立二維陣列 `daily[i][d]`，儲存第 `i` 位選手在第 `d` 天的純日積分：\n   `daily[i][d] = (walk // 10) * X + (run // 10) * Y + (bike // 10) * Z`\n   （切記不要把每日最高／最低／進步加減分混寫回 `daily[i][d]`！）\n2. 初始化每位選手的 `total[i] = sum(daily[i])`。\n3. 逐天 `d = 0..K-1` 掃過所有選手：\n   - 找出當天 `daily[i][d]` 最高者 `best_i`，`total[best_i] += A`。\n   - 找出當天 `daily[i][d]` 最低者 `worst_i`，`total[worst_i] -= B`。\n   - 若 `d >= 1`，對每位滿足 `daily[i][d] > daily[i][d - 1]`（**嚴格大於**）的選手執行 `total[i] += S`。\n4. 最後掃描 `total[0..N-1]`，輸出總積分最高者的 `1-based` 編號與分數。\n\n時間複雜度：`O(NK)`。",
    "sort_order": 64,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 2",
        "subtask_points": 60,
        "is_sample": true,
        "stdin_text": "2 3\n2 5 3 4 2 3\n25 10 0 40 0 19 15 30 5\n0 34 12 30 9 0 20 25 30\n",
        "expected_output": "2 56\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 1\n1 2 3 5 4 2\n19 0 0\n0 10 0\n",
        "expected_output": "2 7\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：N = 2",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 2\n2 2 2 3 1 4\n10 10 10 20 10 10\n20 10 10 0 10 10\n",
        "expected_output": "1 20\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多人多日",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 3\n3 2 4 6 3 5\n45 27 20 20 5 15 35 5 20\n55 50 20 18 50 55 10 34 12\n40 0 10 34 18 40 20 45 45\n30 0 15 60 5 0 34 18 12\n",
        "expected_output": "3 89\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多人多日",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 2\n1 1 1 10 5 3\n10 0 0 20 0 0\n20 0 0 10 0 0\n30 0 0 30 0 0\n",
        "expected_output": "3 26\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：多人多日",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3\n5 4 3 1 2 3\n0 0 0 10 10 10 20 20 20\n10 0 0 0 0 0 10 0 0\n0 10 0 0 20 0 0 30 0\n",
        "expected_output": "1 42\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p065-price-comparison",
    "code": "P065",
    "exam_ym": "2026-11",
    "title": "商品比價",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "最佳化",
      "折扣"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "有 `m` 家店、`n` 項商品，標價為 `p_{i,j}`（`-1` 代表未販售，其餘為 `100` 的倍數）。每家店全店打 `d_i% off`（即乘 `(100 - d_i) / 100`）。每項商品選最便宜的店（同價選編號最小），輸出各商品購買店號與最低總價。",
    "input_format": "第 1 行 `m n`。接著 `m` 行標價。最後一行 `m` 個折扣 `d_1..d_m`。",
    "output_format": "第 1 行 `n` 個店號（1-based）；第 2 行最低總價。",
    "constraints_text": "1 <= m, n <= 50；0 <= d_i <= 100",
    "samples": [
      {
        "input": "3 4\n100 200 -1 300\n100 300 200 -1\n200 -1 300 400\n20 30 50\n",
        "output": "2 1 2 3\n570\n"
      },
      {
        "input": "2 3\n100 400 -1\n200 800 300\n0 50\n",
        "output": "1 1 2\n650\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "因為標價都是 `100` 的倍數，直接用整數 `(p // 100) * (100 - d)` 計算折後價，完全避免浮點誤差！",
    "sort_order": 65,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：每家店皆販售",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 2\n100 200\n100 200\n10 20\n",
        "expected_output": "2 2\n240\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：每家店皆販售",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 2\n500 500\n400 600\n600 400\n0 0 0\n",
        "expected_output": "2 3\n800\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：每家店皆販售",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "2 3\n1000 2000 3000\n1000 2000 3000\n100 50\n",
        "expected_output": "1 1 1\n0\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含缺貨與同價判定",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "3 4\n100 200 -1 300\n100 300 200 -1\n200 -1 300 400\n20 30 50\n",
        "expected_output": "2 1 2 3\n570\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含缺貨與同價判定",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "2 3\n100 400 -1\n200 800 300\n0 50\n",
        "expected_output": "1 1 2\n650\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含缺貨與同價判定",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3\n-1 500 100\n200 -1 100\n200 500 -1\n0 0 0\n",
        "expected_output": "2 1 1\n800\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p066-connect-scoring",
    "code": "P066",
    "exam_ym": "2026-11",
    "title": "連線計分",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "方向枚舉",
      "模擬"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "`R × C` 棋盤（`0`=空、`1`=黑、`2`=白）。選一個空格放黑棋或白棋，檢查橫、直、兩斜共 4 軸的連續同色長度 `L`，凡 `L >= 3` 該軸得 `L^2` 分。輸出最高分位置 `r c`（1-based，同分取列最小再取欄最小）及最高分 `s`。",
    "input_format": "第 1 行 `R C`。接下來 `R` 行棋盤。",
    "output_format": "輸出一行：`r c s`。",
    "constraints_text": "1 <= R, C <= 50",
    "samples": [
      {
        "input": "5 5\n0 0 0 0 0\n0 0 0 0 0\n0 1 1 0 0\n1 0 1 0 0\n0 0 1 0 0\n",
        "output": "2 3 25\n"
      },
      {
        "input": "4 4\n1 0 1 1\n2 1 2 0\n2 0 1 2\n0 2 2 1\n",
        "output": "4 1 18\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "枚舉每個空格與兩種顏色，沿 4 組雙向軸累加同色棋子長度並計算 `L^2` 總分。",
    "sort_order": 66,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 5\n1 1 0 1 1\n",
        "expected_output": "1 3 25\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 4\n0 2 0 1\n",
        "expected_output": "1 1 0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：一維 R = 1",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "1 6\n2 2 0 1 1 0\n",
        "expected_output": "1 3 9\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維四軸連線",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 5\n0 0 0 0 0\n0 0 0 0 0\n0 1 1 0 0\n1 0 1 0 0\n0 0 1 0 0\n",
        "expected_output": "2 3 25\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維四軸連線",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 4\n1 0 1 1\n2 1 2 0\n2 0 1 2\n0 2 2 1\n",
        "expected_output": "4 1 18\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：二維四軸連線",
        "subtask_points": 40,
        "is_sample": false,
        "stdin_text": "3 3\n1 0 2\n0 1 0\n2 0 0\n",
        "expected_output": "3 3 9\n",
        "sort_order": 6
      }
    ]
  },
  {
    "slug": "p067-rotating-maze",
    "code": "P067",
    "exam_ym": "2026-11",
    "title": "轉動迷宮",
    "difficulty": "medium",
    "tags": [
      "二維陣列",
      "模擬",
      "方向旋轉"
    ],
    "time_limit_ms": 2000,
    "memory_limit_mb": 256,
    "statement_md": "`H × W` 彈珠迷宮（`#`=牆、`.`=路、`S`=起點、`E`=終點）。第 `0` 步彈珠先依向下重力滾到底；之後依操作序列 `A`（順時針轉重力：下→右→上→左）與 `C`（逆時針轉）逐步滾動。途中**經過** `E` 即算到達，輸出第一次到達的步數（未到達輸出 `-1`）。",
    "input_format": "第 1 行 `H W`。接著 `H` 行地圖。最後一行操作字串（`A`/`C`）。",
    "output_format": "輸出一行整數：步數或 `-1`。",
    "constraints_text": "1 <= H, W <= 50；1 <= 操作數 <= 1000",
    "samples": [
      {
        "input": "5 3\nS#.\n.#.\n..E\n...\n..#\nAAC\n",
        "output": "3\n"
      },
      {
        "input": "5 5\nS....\n....#\n.#.E.\n.....\n....#\nAACCAACA\n",
        "output": "2\n"
      }
    ],
    "starter_python": "",
    "starter_cpp": "",
    "editorial_md": "維持重力方向陣列 `[(1,0),(0,1),(-1,0),(0,-1)]`（下右左上），**每滾一格**就立即檢查是否到達 `E`，避免彈珠衝過終點而漏判。",
    "sort_order": 67,
    "test_cases": [
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：只有 A 操作",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 3\nS..\n#..\n..E\nAA\n",
        "expected_output": "-1\n",
        "sort_order": 1
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：只有 A 操作",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 1\nS\n.\nE\nA\n",
        "expected_output": "0\n",
        "sort_order": 2
      },
      {
        "subtask_group": 1,
        "subtask_name": "子題 1：只有 A 操作",
        "subtask_points": 60,
        "is_sample": false,
        "stdin_text": "3 3\nS.#\n...\n#E#\nAAA\n",
        "expected_output": "-1\n",
        "sort_order": 3
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含 A 與 C 與不可達",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 3\nS#.\n.#.\n..E\n...\n..#\nAAC\n",
        "expected_output": "3\n",
        "sort_order": 4
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含 A 與 C 與不可達",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "5 5\nS....\n....#\n.#.E.\n.....\n....#\nAACCAACA\n",
        "expected_output": "2\n",
        "sort_order": 5
      },
      {
        "subtask_group": 2,
        "subtask_name": "子題 2：含 A 與 C 與不可達",
        "subtask_points": 40,
        "is_sample": true,
        "stdin_text": "4 4\nS...\n..#.\n.#E#\n..#.\nACAAC\n",
        "expected_output": "-1\n",
        "sort_order": 6
      }
    ]
  }
];
