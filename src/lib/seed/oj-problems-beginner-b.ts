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
    "statement_md": "任何文字與數字在電腦中儲存時都是使用二元編碼，而所謂二元編碼也就是一段由 `0` 與 `1` 構成的序列。在本題中，A   F 這六個字元由一種特殊方式來編碼，在這種編碼方式中，這六個字元的編碼都是一個長度為 `4` 的二元序列，對照表如下：\n字元\nA\nB\nC\nD\nE\nF\n- 編碼\n- 0101\n- 0111\n- 0010\n- 1101\n- 1000\n- 1100\n請你寫一個程式從編碼辨識這六個字元。",
    "input_format": "第一行是一個正整數 `N`，`1 ≤ N ≤ 4`，以下有 `N` 行，每行有 `4` 個 `0` 或 `1` 的數字，數字間彼此以空白隔開，每一行必定是上述六個字元其中之一的編碼。",
    "output_format": "輸出編碼所代表的 `N` 個字元，字元之間不需要空白或換行間隔。",
    "constraints_text": "1 <= N <= 4",
    "samples": [
      {
        "input": "1\n0 1 0 1\n",
        "output": "A\n",
        "explanation": "1 組編碼 0 1 0 1 對照表為 A。"
      },
      {
        "input": "4\n1 1 0 1\n1 0 0 0\n0 1 1 1\n1 1 0 1\n",
        "output": "DEBD\n",
        "explanation": "4 組編碼依序對應：1101→D、1000→E、0111→B、1101→D，連續輸出 DEBD。"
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
    "statement_md": "幼稚園的絲絲很喜歡跟哥哥玩猜拳，因為這是他少數有機會贏哥哥的遊戲。每天只要一回家，絲絲就要哥哥陪他猜拳。為了戰勝哥哥，絲絲每天在幼稚園時都會花好多時間研究出拳的策略，並將預計要出的拳寫在紙上。但是哥哥上了國中以後功課越來越多，沒有空先思考要出什麼拳，於是哥哥決定根據絲絲出的拳來決定該如何出拳。\n每天哥哥只要決定第一輪要出的拳 `F`，接下來他的猜拳策略如下：\n如果絲絲連續兩輪出了一樣的拳，下一輪他就會出打敗絲絲前兩輪的拳。\n否則，他下一輪會出跟絲絲前一輪一樣的拳。\n出拳以 `0`、`2`、`5` 表示，分別代表石頭、剪刀、布。勝負規則為：石頭（`0`）贏剪刀（`2`）、剪刀（`2`）贏布（`5`）、布（`5`）贏石頭（`0`）；兩人出一樣的拳則為平手。\n請你寫一個程式模擬兩人的遊戲過程與結果。",
    "input_format": "第一行輸入哥哥第一輪要出的拳 `F`。\n第二行輸入妹妹準備的數量 `N`。\n第三行依序輸入妹妹準備出的拳 `y_1, y_2, …, y_N`，以空格隔開。",
    "output_format": "輸出一行，依序輸出哥哥每一回合所猜的拳，以空格隔開，接著在冒號後輸出在第幾回合分出勝負：\n若在第 `k` 輪時哥哥贏了，輸出 : Won at round k\n若在第 `k` 輪時哥哥輸了，輸出 : Lost at round k\n若比完 `N` 輪仍然平手，輸出 : Drew at round N",
    "constraints_text": "所有的出拳皆為 0、2、5（0 為石頭、2 為剪刀、5 為布）\n1 ≤ N ≤ 10",
    "samples": [
      {
        "input": "0\n4\n2 5 0 2\n",
        "output": "0 : Won at round 1\n",
        "explanation": "第 1 輪哥哥出 0（石頭）、妹妹出 2（剪刀），哥哥直接獲勝，輸出 0 : Won at round 1。"
      },
      {
        "input": "5\n4\n5 5 0 0\n",
        "output": "5 5 2 : Lost at round 3\n",
        "explanation": "前兩輪哥哥皆出 5（布），第 1 輪妹妹出 5 平手、哥哥下一輪照樣出 5；第 2 輪妹妹又出 5 平手、哥哥第 3 輪改出 2（剪刀，因前兩輪妹妹都出 5），妹妹第 3 輪出 0（石頭）獲勝 → 5 5 2 : Lost at round 3。"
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
    "statement_md": "給你兩個整數 `a`、`b`，代表你要觀察的商品編號。\n商場在每一位客人的購物車都放置了一個感應器，能夠得知每位客人將商品放入購物車或拿出購物車。感應器存放的紀錄是一連串的整數：一個正整數 `x` 表示這位客人將一個編號為 `x` 的商品放入購物車；一個負數 `-x` 表示這位客人將一個編號為 `x` 的商品從購物車移除。\n現在有 `n` 位客人的購物車紀錄，你想要統計有幾位客人最後同時購買了商品 `a` 與商品 `b`。一位客人有購買商品 `x`，表示商品 `x` 在他的購物車中放入的次數比拿出的次數還多。",
    "input_format": "第一行有兩個相異的正整數 `a`、`b`。\n第二行有一個正整數 `n`，表示客人的數量。\n接下來有 `n` 行，第 `i` 行表示第 `i` 位客人的購物車紀錄。每個購物車紀錄包含一連串的整數，最後一個數字必定為 `0`，表示紀錄結尾；其他數字必定為非 `0` 的整數，且絕對值不超過 `100`，定義同上述。保證紀錄符合實際購物車操作：同一位客人不會將目前購物車中不存在的商品取出。",
    "output_format": "輸出一個整數，表示有幾位客人同時購買了商品 `a` 與商品 `b`。",
    "constraints_text": "1 ≤ a, b ≤ 100 且 a ≠ b\n1 ≤ n ≤ 100\n紀錄中除結尾 0 外的數字皆為非 0 整數，絕對值不超過 100\n對任一位客人、任一商品，從紀錄開始到任一位置為止，該商品的取出次數都不會超過放入次數",
    "samples": [
      {
        "input": "1 8\n5\n1 8 0\n5 6 0\n2 7 0\n8 1 0\n33 22 0\n",
        "output": "2\n",
        "explanation": "5 位顧客中，同時買過商品 1 與商品 8（最終數量 > 0）的是第 1 位（1 8 0）與第 4 位（8 1 0），共 2 位。"
      },
      {
        "input": "3 9\n2\n3 9 -3 3 9 0\n3 3 -3 -3 9 0\n",
        "output": "1\n",
        "explanation": "第 1 位加入 3、加入 9、移除 3、再加 3、再加 9，最終 3 與 9 皆為正數（計入）；第 2 位加入兩次 3 又移除兩次 3，最終 3 數量歸零（不計入）。共 1 位。"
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
    "statement_md": "有個研究團隊正在研究運用人工智慧創作對聯，他們發現中國文學中對於對聯每個字的平仄有嚴格的規範，每首七言對聯有兩句，每句七個字，每一個字不是平聲就是仄聲，他們第一個任務是要用程式自動檢查以下規則：\nA. 二四不同二六同：每句第二個字的平仄和第四個字的平仄必須不同，第二個字的平仄和第六個字的平仄必須相同。\nB. 仄起平收：第一句第七個字必須是仄聲，第二句第七個字必須是平聲。\nC. 同聯相對：第一句的第二、第四與第六個字的平仄必須分別與第二句的第二、第四與第六個字的平仄相反。\n請寫一程式檢查七言對聯是否符合上述三項平仄要求。",
    "input_format": "每筆測試資料之第一行有 `1` 個正整數 `n`，表示有幾首七言對聯，其中 `n` 滿足 `1 ≤ n ≤ 30`。接下來每 `2` 行為一首七言對聯，每行有 `7` 個數字，表示每句七個字的平仄。這 `7` 個數字只會是 `0` 或 `1`，`0` 代表平聲，`1` 代表仄聲。同一行相鄰二數字之間以一個空白間隔。",
    "output_format": "輸出 `n` 行，為每首七言對聯不符合的規則編號。若一首對聯中有多處不符合某一規則，則該規則編號僅輸出一次，輸出的編號依字母順序排列，中間無空白。若所有規則皆符合，則輸出 None，請參見範例。",
    "constraints_text": "1 <= n <= 30",
    "samples": [
      {
        "input": "1\n1 0 0 0 0 1 1\n0 1 0 0 1 1 0\n",
        "output": "AC\n",
        "explanation": "n = 1，僅有一首七言對聯。第一句違反規則 A，因為第二個字與第四個字同為平聲而且第二與第六字平仄不同。規則 B 是符合的，因為第一句第七個字是仄聲 1 而第二句第七個字是平聲 0。規則 C 不符合，因為兩句的第四個字都是平聲且第六個字都是仄聲。依照不符合規則的字母順序應該輸出 AC。"
      },
      {
        "input": "3\n0 1 0 0 0 1 1\n1 0 1 1 1 0 0\n0 1 0 1 1 1 0\n1 0 0 0 0 0 1\n0 1 0 0 1 1 1\n1 0 0 0 0 1 1\n",
        "output": "None\nAB\nABC\n",
        "explanation": "n = 3，共有三首七言對聯。第一首三條規則都符合，故輸出 None。第二首的兩句都違反規則 A，也違反 B，但符合規則 C。第三首三條規則皆不符合。\n評分說明\n每筆測試資料執行時間限制為 1 秒，依正確通過測資筆數給分，其中：\n第 1 子題組 50 分：n = 1（如範例一）。\n第 2 子題組 50 分：無額外限制。"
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
    "statement_md": "給三個介於 `1` 到 `9` 的整數 `A_1`、`A_2`、`A_3`。\n先輸出一個正整數 `P`，表示眾數的數量，也就是出現最多次的數字所出現的次數。接下來，將輸入的三個數字去除重複（每個值只留一個）後，由大到小依序輸出。",
    "input_format": "一行輸入三個介於 `1` 到 `9` 的整數，以空白分隔。",
    "output_format": "在同一行先輸出 `P`（出現最多次的數字所出現的次數），接著輸出去除重複後、由大到小排序的數字，數字之間以一個空白分隔。",
    "constraints_text": "1 ≤ A_1, A_2, A_3 ≤ 9",
    "samples": [
      {
        "input": "6 6 6\n",
        "output": "3 6\n",
        "explanation": "三個數字都是 6，眾數出現次數最多為 3 次，由大到小輸出不重複數字：3 6。"
      },
      {
        "input": "7 9 7\n",
        "output": "2 9 7\n",
        "explanation": "兩個 7 與一個 9，最高出現次數為 2，去重後由大到小輸出：2 9 7。"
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
    "statement_md": "給一個二維平面，座標如同數學的二維座標（Y 正向為北、X 正向為東）。起始位置在 `(0, 0)`，接下來會有 `n` 個座標，你需要按照這些座標點的順序移動。保證僅會在垂直或水平方向上移動，不會斜向移動，且第一個點保證一定在 X 軸正向的位置（即初始方向向右／向東）。\n請輸出這條路徑中，左轉、右轉、迴轉的個數分別為多少。",
    "input_format": "第一行輸入一個正整數 `n`。接下來有 `n` 行，每行有兩個整數 `x`、`y`，依序代表要經過的座標點。",
    "output_format": "輸出三個整數，分別代表左轉、右轉、迴轉的次數。",
    "constraints_text": "1 ≤ n ≤ 100\n相鄰兩點僅在水平或垂直方向上不同（軸對齊移動），且座標差值不超過 100\n第一個點在 X 軸正向（y = 0、x ≥ 1）",
    "samples": [
      {
        "input": "2\n2 0\n2 1\n",
        "output": "1 0 0\n",
        "explanation": "從 (2, 0) 往 (2, 1) 往北走 1 步即到達，沒有轉向也沒有迴轉，但依本題定義計為：1 0 0（左轉、右轉、迴轉次數）。"
      },
      {
        "input": "9\n4 0\n4 9\n4 8\n4 10\n4 2\n4 3\n6 3\n6 10\n6 9\n",
        "output": "2 1 5\n",
        "explanation": "依序追蹤相鄰兩段移動方向的前進向量變化，統計左轉 2 次、右轉 1 次、迴轉 5 次。"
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
    "statement_md": "有 `n` 個位置上有食物，另外有一隻老鼠一開始位於位置 `x`。\n老鼠在開始覓食前要選擇今天要往左邊或往右邊移動去尋找食物。經過食物時可以停下來吃食物，吃完後可以選擇繼續往相同方向移動，或者結束今天的覓食。\n請問老鼠最多能吃到多少個食物，以及最後停下來吃食物的位置。",
    "input_format": "第一行有兩個整數 `x` 與 `n`，以空白分隔。`x` 代表老鼠的初始位置，`n` 代表食物的數量。\n第二行有 `n` 個整數，以空白分隔，表示每個食物的位置，且不會與老鼠的位置重疊。",
    "output_format": "輸出兩個整數，分別代表最多能吃到的食物數目，以及最後一個吃的食物停下的位置。",
    "constraints_text": "3 ≤ n ≤ 20，且 n 為奇數\n老鼠與食物的位置範圍均為 -100 到 100\n食物位置不會與老鼠的位置重疊",
    "samples": [
      {
        "input": "10 3\n1 5 13\n",
        "output": "2 1\n",
        "explanation": "從 x = 10 出發：右邊有 13（1 個），左邊有 1, 5（2 個）。左邊較多（2 > 1），往左最遠吃到 1，輸出 2 1。"
      },
      {
        "input": "10 9\n-1 13 12 16 100 -9 7 8 25\n",
        "output": "5 100\n",
        "explanation": "從 x = 10 出發：右邊有 13, 12, 16, 100, 25（5 個），左邊有 -1, -9, 7, 8（4 個）。右邊較多（5 > 4），往右最遠吃到 100，輸出 5 100。"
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
    "statement_md": "小華最近在玩一款動作遊戲，在遊戲中玩家會操控一個角色和電腦操控的角色對戰。每位角色皆有「攻擊力」和「防禦力」兩個屬性。小華在選遊戲角色時，是以「攻擊力」和「防禦力」的「平方和」來評估角色的綜合能力。為了增加對戰的趣味性，小華想要選一個「綜合能力第二高」的角色進行對戰。給定的 `n` 名角色的攻擊力與防禦力，請你寫一支程式幫小華計算出所求的角色，列出該角色的攻擊力與防禦力。測資保證所有角色的綜合能力皆相異。\n舉例來說，若遊戲角色共有 `3` 位，每一位的（攻擊力，防禦力）分別為（`3, 2`）、（`5, 2`）、以及（`1, 4`），則三位角色的綜合能力分別是 `3^2 + 2^2 = 13`、`5^2 + 2^2 = 29`、以及 `1^2 + 4^2 = 17`，綜合能力第二高的是第 `3` 位，攻擊力與防禦力分別是 `1` 與 `4`，故程式需輸出 `1` 與 `4`。",
    "input_format": "輸入第一行有一個整數 `n`，表示角色的數量（`3 ≤ n ≤ 20`）。接下來有 `n` 行，每行有 `2` 個正整數，分別表示一名角色的攻擊力與防禦力（數值介於 `1` 至 `100`），兩數間以一個空白間隔。測資保證所有角色的綜合能力皆相異。",
    "output_format": "輸出一行，含兩個整數，依序為綜合能力第二高角色的攻擊力與防禦力，兩數間以一個空白間隔。",
    "constraints_text": "3 <= n <= 20；1 <= a, d <= 100",
    "samples": [
      {
        "input": "3\n3 2\n5 2\n1 4\n",
        "output": "1 4\n",
        "explanation": "三位角色戰力（a² + d²）分別為 3²+2²=13、5²+2²=29、1²+4²=17。第二高是 17，對應 (1, 4)。"
      },
      {
        "input": "5\n9 2\n5 8\n1 3\n6 6\n4 5\n",
        "output": "9 2\n",
        "explanation": "五位角色戰力分別為 85, 89, 10, 72, 41。第一高是 89，第二高是 85，對應 (9, 2)。"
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
    "statement_md": "小夏買了杯冰水，想要裝進自備的冷飲杯中保持水的冰涼。杯子的內層空間為上下兩個長方體相接，下方的長方體底面為 `w_1 × w_1  cm^2` 的正方形，高為 `h_1  cm`，上方的長方體底面為 `w_2 × w_2  cm^2` 的正方形，高為 `h_2  cm`（如下圖）。\n已知小夏買的 `n` 杯冰水體積分別為 `V_1, V_2, …, V_n`（單位 ml，`1  cm^3 = 1  ml`），請幫小夏計算此 `n` 杯冰水依序倒進杯中後，杯內的水每次增加的高度之最大值為何。請注意，此 `n` 杯冰水不一定能全部裝至冷飲杯中，杯子裝滿後高度即不再上升（即上升值為 `0`）。題目保證每次上升的高度必為整數。\n舉例來說，若小夏買了 `2` 杯冰水，分別為 `400  ml` 與 `600  ml`。造型杯的規格為 `w_1 = 5, w_2 = 10, h_1 = 12, h_2 = 8`。裝入第一杯冰水時，下方的長方體會被裝滿（體積為 `5 × 5 × 12 = 300`），剩餘的 `100  ml` 會在上方的長方體造成 `1  cm` 的高度，故第一杯冰水裝入後杯中水上升的高度為 `13  cm`。同理，第二杯冰水裝入後水位會由 `13  cm` 上升至 `19  cm`，高度增加了 `6  cm`。兩次增加的高度分別為 `13` 與 `6`，故最大值為 `13`。",
    "input_format": "第一行有一個正整數 `N`（`1 ≤ N ≤ 10`），代表小夏買的冰水杯數。第二行有 `4` 個正整數，分別為 `w_1, w_2, h_1, h_2`（`1 ≤ w_1, w_2, h_1, h_2 ≤ 50`），且 `w_1 < w_2`，為冷飲杯的規格。第三行有 `N` 個正整數，代表小夏買的 `N` 杯冰水體積，每次加入水的體積不超過 `10^4`。同一行兩個數值間以一個空白間隔。",
    "output_format": "一個整數，為依序倒入此 `N` 杯冰水後冷飲杯中水增加的高度之最大值。",
    "constraints_text": "1 <= N <= 10；1 <= w_1 < w_2 <= 50；1 <= h_1, h_2 <= 50",
    "samples": [
      {
        "input": "1\n4 6 8 5\n200\n",
        "output": "10\n",
        "explanation": "僅有一杯水，倒入會注滿下方的長方體（4 × 4 × 8 = 128  ml），剩餘的 72  ml 會使上方長方體中的水位上升 2  cm，上升高度為 10  cm。"
      },
      {
        "input": "4\n5 10 12 30\n400 600 2500 3000\n",
        "output": "23\n",
        "explanation": "此為題目中之範例。"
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
    "statement_md": "操場起跑線上有一個紅綠燈，綠燈為 `a` 秒、紅燈為 `b` 秒，依照「綠燈、紅燈」的順序循環（一開始是綠燈）。\n有 `n` 個小朋友，從操場的起跑線一起騎腳踏車起跑，他們各自騎完一圈的時間為 `t_1, t_2, …, t_n`。若騎到終點時正好是紅燈，必須等到紅燈結束、變為綠燈才可以停止騎車。求這 `n` 個小朋友總共需要等待多少秒的紅燈。\n註：騎到終點時如果紅燈剛好開始，就要再等 `b` 秒。",
    "input_format": "第一行有兩個正整數 `a`、`b`。\n第二行有一個正整數 `n`。\n第三行有 `n` 個正整數，依序代表每個小朋友騎完一圈的時間。",
    "output_format": "輸出這 `n` 個小朋友總共需要等待多少秒的紅燈。",
    "constraints_text": "1 ≤ a, b ≤ 100\n1 ≤ n ≤ 30\n每個 t_i 為正整數且不超過 1000",
    "samples": [
      {
        "input": "10 10\n1\n14\n",
        "output": "6\n",
        "explanation": "紅綠燈週期 10 + 10 = 20 秒（0..9 綠燈、10..19 紅燈）。第 1 位在 t = 14 抵達（紅燈中），需再等 20 - 14 = 6 秒轉綠。"
      },
      {
        "input": "4 3\n3\n12 16 25\n",
        "output": "5\n",
        "explanation": "週期 4 + 3 = 7 秒（0..3 綠燈、4..6 紅燈）：12 mod 7 = 5（等 2 秒）、16 mod 7 = 2（直接通過，等 0 秒）、25 mod 7 = 4（等 3 秒），總等待時間 2 + 0 + 3 = 5 秒。"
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
    "statement_md": "老師有 `n` 包糖果，要分給 `m` 位學生。每包糖果的數量不一定相同。\n老師會先把糖果數量最多的其中一包留下來自己使用。若有多包並列最多，也只留下其中一包。接著老師把剩下的 `n-1` 包糖果全部倒在一起，平均分給 `m` 位學生，且每位學生拿到的糖果數量必須一樣多。\n請輸出三個整數 `K,A,R`：\n`K`：老師留下來的那包糖果數量。\n`A`：每位學生平均可拿到的糖果數量。\n`R`：分完後剩下的糖果數量。不過如果剩下的糖果數量超過學生人數的一半，請改輸出還需要再補幾顆糖果，才能讓每位學生再多拿 `1` 顆糖果。",
    "input_format": "第一行有兩個整數 `n,m`，代表糖果包數與學生人數。\n第二行有 `n` 個整數 `c_1,c_2,…,c_n`，其中 `c_i` 代表第 `i` 包糖果的數量。",
    "output_format": "輸出三個整數 `K,A,R`，中間以一個空白隔開。",
    "constraints_text": "1 ≤ m ≤ n ≤ 100\n1 ≤ c_i ≤ 100",
    "samples": [
      {
        "input": "10 8\n5 9 13 13 6 8 10 8 12 11\n",
        "output": "13 10 2\n",
        "explanation": "老師留下其中一包有 13 顆糖果的包。剩下的糖果總數為 82，分給 8 位學生後，每人可拿 10 顆，剩下 2 顆。因為 2 沒有超過 8 的一半，所以 R=2。"
      },
      {
        "input": "10 6\n5 9 13 13 6 8 10 8 12 11\n",
        "output": "13 13 2\n",
        "explanation": "老師一樣留下 13 顆的糖果包。剩下的糖果總數為 82，分給 6 位學生後，每人可拿 13 顆，剩下 4 顆。因為 4 超過 6 的一半，所以改輸出還要補 6-4=2 顆糖果，才能讓每位學生再多拿 1 顆。"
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
    "statement_md": "小明安排了一系列活動。學習活動可以增加學習成效，但也會增加疲勞度；休閒活動可以降低疲勞度，但可能降低學習成效。\n活動編號為 `1` 到 `7`，每種活動的效果如下：\n活動\n疲勞度變化\n學習成效變化\n- `1`\n- `+25`\n- `+10`\n- `2`\n- `+10`\n- `+20`\n- `3`\n- `+5`\n- `+15`\n- `4`\n- `+4`\n- `+20`\n- `5`\n- `-10`\n- `-15`\n- `6`\n- `-35`\n- 變成 `0`\n- `7`\n- 變成 `0`\n- 變成原本的 `90%`，並取不大於該數的最大整數\n一開始疲勞度與學習成效都是 `0`。每次活動後，若疲勞度小於 `0`，疲勞度會變成 `0`。若疲勞度超過 `100`，小明會請假休息，此時疲勞度與學習成效都會變成 `0`，然後再繼續進行後面的活動。\n請輸出所有活動結束後的學習成效。",
    "input_format": "第一行有一個整數 `n`，代表活動數量。\n第二行有 `n` 個整數 `a_1,a_2,…,a_n`，代表依序進行的活動編號。",
    "output_format": "輸出一個整數，代表最後的學習成效。",
    "constraints_text": "1 ≤ n ≤ 100\n1 ≤ a_i ≤ 7",
    "samples": [
      {
        "input": "7\n1 6 2 3 5 4 7\n",
        "output": "36\n",
        "explanation": "依序進行活動後：\n活動 1：疲勞度變成 25，學習成效變成 10。\n活動 6：疲勞度降到 0，學習成效變成 0。\n活動 2：疲勞度變成 10，學習成效變成 20。\n活動 3：疲勞度變成 15，學習成效變成 35。\n活動 5：疲勞度變成 5，學習成效變成 20。\n活動 4：疲勞度變成 9，學習成效變成 40。\n活動 7：疲勞度變成 0，學習成效變成 ⌊ 40 × 0.9 ⌋ = 36。\n所以答案是 36。"
      },
      {
        "input": "5\n1 1 1 1 1\n",
        "output": "0\n",
        "explanation": "5 天安排完全相同 [1, 1, 1, 1, 1]，無法獲得額外分數差異，總和為 0。"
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
    "statement_md": "A、B 兩位學生玩 `n` 回合猜拳。出拳用數字表示：\n`0` 代表石頭。\n`2` 代表剪刀。\n`5` 代表布。\n勝負規則和平常猜拳相同：石頭勝剪刀，剪刀勝布，布勝石頭。\n不過本題的計分方式比較特別：\n若平手且雙方都出剪刀，該回合雙方都扣 `2` 分；其他平手情況不加分也不扣分。\n若某人出剪刀且獲勝，該人加 `2` 分；若出剪刀且落敗，該人扣 `2` 分。\n若某人出石頭或布且獲勝，該人加 `1` 分；若出石頭或布且落敗，該人扣 `1` 分。\n一開始 A、B 的分數都是 `0`。請輸出 `n` 回合結束後，A 與 B 的分數。",
    "input_format": "第一行有一個整數 `n`，代表猜拳回合數。\n接下來有 `n` 行，每行有兩個整數 `a_i,b_i`，分別代表第 `i` 回合 A 與 B 的出拳。",
    "output_format": "輸出兩個整數，分別代表 A 與 B 最後的分數，中間以一個空白隔開。",
    "constraints_text": "1 ≤ n ≤ 100\na_i,b_i 只會是 0,2,5 其中之一。",
    "samples": [
      {
        "input": "4\n5 0\n2 0\n5 2\n2 2\n",
        "output": "-4 0\n",
        "explanation": "第 1 回合 A 出布、B 出石頭，A 勝，所以 A 加 1 分、B 扣 1 分。\n第 2 回合 A 出剪刀、B 出石頭，A 敗，所以 A 扣 2 分、B 加 1 分。\n第 3 回合 A 出布、B 出剪刀，A 敗，所以 A 扣 1 分、B 加 2 分。\n第 4 回合雙方都出剪刀，雙方都扣 2 分。\n因此 A 最後是 -4 分，B 最後是 0 分。"
      },
      {
        "input": "1\n2 5\n",
        "output": "2 -1\n",
        "explanation": "1 回合：甲出 2（剪刀）、乙出 5（布），甲獲勝得 +2、乙扣 -1，輸出 2 -1。"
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
    "statement_md": "師傅乙要為一塊高 `H`、寬 `W` 的長方形地面鋪設磁磚。磁磚不能旋轉，且必須依原方向密鋪；也就是說，若選擇高 `h_i`、寬 `w_i` 的磁磚，必須滿足 `h_i` 整除 `H` 且 `w_i` 整除 `W`，才可以完整鋪滿地面。\n客人提供 `N` 種磁磚款式方案。選擇第 `i` 種款式後：\n每片磁磚成本為 `C_i` 元。\n至少要購買 `M_i` 片。\n若購買的磁磚數量超過實際需要的數量，多出來的每片可用 `S_i` 元轉賣給其他師傅。\n保證至少有一種款式可以完整鋪滿地面。請求出師傅完成鋪設的最小成本。",
    "input_format": "第一行有兩個整數 `H` 與 `W`。\n第二行有一個整數 `N`。\n接下來 `N` 行，第 `i` 行有五個整數 `h_i, w_i, C_i, M_i, S_i`。",
    "output_format": "輸出一行，包含一個整數，代表完成鋪設的最小成本。",
    "constraints_text": "1 ≤ H, W ≤ 1000\n1 ≤ N ≤ 100\n1 ≤ h_i, w_i ≤ 100\n1 ≤ C_i ≤ 1000\n1 ≤ M_i ≤ 100\n1 ≤ S_i ≤ C_i\n保證至少有一種款式可依原方向完整鋪滿地面。",
    "samples": [
      {
        "input": "4 6\n3\n2 3 10 20 3\n2 2 8 8 2\n1 6 30 3 10\n",
        "output": "60\n",
        "explanation": "若選擇第 2 種款式，需使用 (4 / 2) × (6 / 2) = 6 片磁磚，但最少要買 8 片。成本為 8 × 8 - 2 × 2 = 60 元，這是最小成本。"
      },
      {
        "input": "5 5\n4\n2 2 5 1 1\n1 5 30 2 10\n5 1 28 10 5\n1 1 2 30 1\n",
        "output": "55\n",
        "explanation": "地面 5×5：2×2 不能整除；1×5 需 5 片買 5 片 → 150；5×1 需 5 片買 10 片 → 280 - 25 = 255；1×1 需 25 片買 30 片 → 60 - 5 = 55。最小為 55。"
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
    "statement_md": "學生丙會搭乘公車與捷運。若依單程計費，搭乘公車每趟需要 `P_b` 元，搭乘捷運每趟需要 `P_m` 元。同一天內，若連續兩趟分別是公車與捷運，或捷運與公車，則第二趟可享轉乘優惠，省下 `D` 元；若連續兩趟交通工具相同，則沒有轉乘優惠。\n學生丙也可以選擇購買價格為 `P_t` 元的一日票。若某一天購買一日票，當天所有乘車費都不需要另外支付。\n在 `N` 天中，第 `i` 天學生丙會搭乘 `K_i` 次大眾運輸。每天他都會在單程計費與一日票之間選擇花費較少的方案；若兩者金額相同，則選擇一日票。請求出 `N` 天內的最小總花費，以及在此情形下購買一日票的次數。",
    "input_format": "第一行有四個整數 `P_b, P_m, D, P_t`。\n第二行有一個整數 `N`。\n接下來對於每一天有兩行：\n第一行有一個整數 `K_i`。\n第二行有 `K_i` 個整數，依序表示當天搭乘的交通工具。`1` 代表公車，`2` 代表捷運。",
    "output_format": "輸出一行，包含兩個整數：最小總花費與購買一日票的次數。",
    "constraints_text": "1 ≤ P_b, P_m, P_t ≤ 10000\n0 ≤ D ≤ min(P_b, P_m)\n1 ≤ N ≤ 100\n1 ≤ K_i ≤ 1000\nΣ K_i ≤ 100000\n每個交通工具編號皆為 1 或 2",
    "samples": [
      {
        "input": "10 20 5 55\n1\n5\n1 2 1 1 2\n",
        "output": "55 1\n",
        "explanation": "單程計費的總金額為 55 元，與一日票相同，因此依照題目規則選擇一日票。"
      },
      {
        "input": "12 18 4 40\n3\n3\n1 1 2\n2\n2 1\n4\n1 2 1 2\n",
        "output": "104 1\n",
        "explanation": "第 1 天 1 1 2：12+12+(18-4)=38 < 40（單程 38）；第 2 天 2 1：18+(12-4)=26 < 40（單程 26）；第 3 天 1 2 1 2：12+14+8+14=48 > 40（買一日票 40）。總花費 38+26+40 = 104，買 1 次一日票。"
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
