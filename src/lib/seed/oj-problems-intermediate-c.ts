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
    "statement_md": "小田設計了一個機器人來玩蒐集寶石的遊戲，遊戲的場地是一個 `M × N` 的二維陣列，每個元素 `(i, j)` 對應在第 `i` 橫列第 `j` 直行的格子，其中橫列由上而下，直行由左往右，皆由 `0` 開始編號。某些格子是牆壁，機器人無法進入，其他的格子機器人可以進入，這些格子內有若干寶石，但某些格子的寶石數量可能是 `0`，場地四周視為被牆壁包圍，也就是機器人不能走出界外。遊戲開始時，機器人從編號 `(r, c)` 的格子開始，初始的方向為面向東方（右方），初始得分與擁有的寶石數量皆為 `0`。機器人會記錄目前的得分以及行進的方向。機器人的行動規則如下，請計算出機器人在停止時所獲得的寶石數量，其中 `K` 是一個輸入的正整數：\n如果走到的格子內無寶石，則停止遊戲；否則\n將得分加上該格子目前的寶石數量，並取得一顆寶石。該格子的剩餘寶石數量就會減少一顆；\n如果總得分是 `K` 的倍數，則向右轉（順時針轉 `90` 度）；\n若前方是牆壁或者前方是界外，則向右轉；持續本步驟直到前方的格子在場地範圍內且非牆壁；\n進入前方的格子，並回到步驟 1 繼續。\n請注意，在原地右轉時並不算再次走到該格子。\n以下圖為例，場地是一個 `4 × 5` 的二維陣列，起點在 `(2, 1)`，起始方向朝東，假設 `K = 4`。機器人一開始會行經 `(2, 1) arrow (2, 2) arrow (2, 3)`，此時得分為 `3 + 2 + 3 = 8`，為 `K` 的倍數，因此會右轉，方向改為朝南。接下來往南一步走到 `(3, 3)`，此時得分為 `11`，但往前是界外，因此會右轉朝西，此時前方 `(3, 2)` 的位置為牆壁，所以繼續右轉朝北。\n再前進時到達 `(2, 3)`，這個格子一開始有 `3` 顆寶石，但之前經過一次拿走一顆，所以只剩下 `2` 顆，故總得分為 `11 + 2 = 13`。接著會往北走兩次，總得分分別為 `15` 與 `16`，在 `(0, 3)` 時右轉到 `(0, 4)`，然後會右轉兩次朝西，最後走到 `(0, 3)` 時，該格子的寶石已被取走，剩下 `0` 顆寶石，遊戲停止。總共獲得的寶石的數量即是停止前所走的總步數（`7` 步）加上起始位置的 `1` 顆，一共是 `8` 顆。",
    "input_format": "第一行有五個整數 `M, N, K, r, c`（`1 ≤ M ≤ 100, 2 ≤ N ≤ 100, 2 ≤ K ≤ 20`），其中 `(r, c)` 為起始位置。接下來 `M` 行，每行有 `N` 個整數，為每一個格子由上而下，由左而右的值，其中 `-1` 表示牆壁，否則為寶石數量，寶石數量介於 `0` 到 `K - 1` 之間，同一行兩個數值間以一個空白間隔。起始點 `(r, c)` 的位置保證不是牆，且起始點不會四周均無路可走，機器人最終一定會停下來。",
    "output_format": "輸出一個整數，為機器人所蒐集到的寶石數。",
    "constraints_text": "1 <= M <= 100；2 <= N <= 100；2 <= K <= 20",
    "samples": [
      {
        "input": "1 7 3 0 4\n1 -1 2 1 2 1 0\n",
        "output": "5\n",
        "explanation": "經過的格子依序為 (0, 4)、(0, 5)、(0, 4)、(0, 3)、(0, 2)，接下來到達 (0, 3) 已無寶石。共取得 5 顆寶石。"
      },
      {
        "input": "4 5 4 2 1\n2 0 1 1 1\n2 -1 0 2 -1\n0 3 2 3 0\n-1 1 -1 3 0\n",
        "output": "8\n",
        "explanation": "此為題目中之範例。\n評分說明\n輸入包含若干筆測試資料，每一筆測試資料的執行時間限制均為 1 秒，依正確通過測資筆數給分。其中：\n第 1 子題組 60 分：M = 1。請留意 M = 1 時，如遇到右轉必然會連續轉兩次，也就是說右轉即是迴轉。\n第 2 子題組 40 分：無額外限制。"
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
    "statement_md": "給定一個長度為偶數的字串 `S`。字串只包含小寫英文字母，並有以下三種\n操作：\n操作 0：兩兩交換\n從左到右把相鄰兩個字元分成一組，交換每組中的兩個字元。\n例如 apcsntnu 分成 (ap)(cs)(nt)(nu) 後會變成\n(pa)(sc)(tn)(un)，結果為 pasctnun。\n操作 1：兩兩排序\n從左到右把相鄰兩個字元分成一組，按照\n`a<b<…<z` 的字典序排列每一組。注意，不同組之間不會互相\n排序。例如 family 分成 (fa)(mi)(ly) 後，結果為\n(af)(im)(ly)，也就是 afimly。\n操作 2：完美重排\n設字串長度為 `n`。先把字串分成長度相同的前半段與後半段，再依序\n交錯取出前半段第 `i` 個字元、後半段第 `i` 個字元。\n換句話說，原本索引\n`0,1,…,(n/2)-1`\n與\n`(n/2),(n/2)+1,…,n-1`\n的字元，會按照\n`0,(n/2),1,(n/2)+1,…,(n/2)-1,n-1`\n的順序重新排列。例如 apcsntnu 會先拆成 apcs 與 ntnu，\n再交錯成 anptcnsu。\n接下來會給定 `k` 個操作。請依照輸入順序執行所有操作，並輸出最後的\n字串。",
    "input_format": "第一行包含字串 `S`。\n第二行包含一個正整數 `k`，表示操作次數。\n接下來 `k` 行，每行包含一個整數 `op`，表示操作編號\n`0`、`1` 或 `2`。",
    "output_format": "輸出執行完全部操作後的字串。",
    "constraints_text": "2≤ |S|≤100\n|S| 為偶數\nS 只包含小寫英文字母 a 到 z\n1≤ k≤100\nop∈{0,1,2}",
    "samples": [
      {
        "input": "apcsntnu\n1\n2\n",
        "output": "anptcnsu\n",
        "explanation": "操作 2（完美重排）：將 apcsntnu 對半拆成 apcs 與 ntnu，依序交錯取出得到 anptcnsu。"
      },
      {
        "input": "facebook\n4\n2\n0\n2\n1\n",
        "output": "bocfkoae\n",
        "explanation": "facebook 依序經過四次操作：\n操作 2：facebook 變成 fbaocoek。\n操作 0：fbaocoek 變成 bfoaocke。\n操作 2：bfoaocke 變成 bofcokae。\n操作 1：bofcokae 變成 bocfkoae。"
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
    "statement_md": "你有 `m` 個輪盤，每個輪盤有 `n` 個位置，每個位置上寫著一個小寫英文字母。輸入中的每個長度為 `n` 的字串，依序表示一個輪盤目前從上到下的 `n` 個字元。\n遊戲共有 `k` 個回合。每個回合中，每個輪盤都會依指定的整數距離轉動：\n距離為正數 `d` 時，輪盤順時針轉動 `d` 格，也就是字串向右循環位移 `d` 格。\n距離為負數 `d` 時，輪盤逆時針轉動 `-d` 格，也就是字串向左循環位移 `-d` 格。\n距離為 0 時，輪盤不轉動。\n例如，長度為 6 的輪盤 apcsie：\n順時針轉動 1 格後成為 eapcsi。\n逆時針轉動 2 格後成為 csieap。\n轉動距離可能超過一整圈，應視為循環轉動。更重要的是，每回合都從上一回合結束時的狀態繼續轉動，不會回到最初的字串。\n當一個回合的所有輪盤都轉完後，對每個位置分別計分。在某個位置上，觀察所有 `m` 個輪盤對齊的字元，找出同一個字元的最大出現次數，作為該位置的分數。該回合的分數是 `n` 個位置分數的總和。\n請輸出全部 `k` 個回合分數的總和。",
    "input_format": "第一行有三個正整數 `m`、`n`、`k`，分別代表輪盤數量、每個輪盤的位置數，以及遊戲回合數。\n接下來 `m` 行，每行是一個恰有 `n` 個小寫英文字母的字串，表示一個輪盤的初始狀態。\n接下來 `k` 行，每行有 `m` 個整數。第 `r` 行的第 `j` 個整數表示第 `r` 回合中，第 `j` 個輪盤的轉動距離。",
    "output_format": "輸出一個整數，表示全部 `k` 個回合的分數總和。",
    "constraints_text": "1≤ m,n,k≤30\n每個輪盤字串恰有 n 個字元，且皆為 a 到 z\n-100≤ d≤100，其中 d 為任一轉動距離",
    "samples": [
      {
        "input": "3 6 2\napcsie\ntaiwan\nicpeda\n1 0 -4\n7 -3 2\n",
        "output": "17\n",
        "explanation": "第 1 回合從三個初始字串開始：\napcsie 順時針轉 1 格，成為 eapcsi。\ntaiwan 不轉，仍是 taiwan。\nicpeda 逆時針轉 4 格，成為 daicpe。\n逐一計算六個位置：\n位置\n對齊字元\n最大出現次數\n- 0\n- e, t, d\n- 1\n- 1\n- a, a, a\n- 3\n- 2\n- p, i, i\n- 2\n- 3\n- c, w, c\n- 2\n- 4\n- s, a, p\n- 1\n- 5\n- i, n, e\n- 1\n第 1 回合得分為 1+3+2+2+1+1=10。\n第 2 回合必須從第 1 回合結束後的三個字串繼續轉：\neapcsi 順時針轉 7 格；因為每轉 6 格會回到原狀，所以順時針轉 7 格等同於順時針轉 1 格，成為 ieapcs。\ntaiwan 逆時針轉 3 格，成為 wantai。\ndaicpe 順時針轉 2 格，成為 pedaic。\n位置\n對齊字元\n最大出現次數\n- 0\n- i, w, p\n- 1\n- 1\n- e, a, e\n- 2\n- 2\n- a, n, d\n- 1\n- 3\n- p, t, a\n- 1\n- 4\n- c, a, i\n- 1\n- 5\n- s, i, c\n- 1\n第 2 回合得分為 1+2+1+1+1+1=7，所以總分為 10+7=17。"
      },
      {
        "input": "4 3 3\nabc\nbab\ncbc\nabc\n-1 -6 -6 -7\n5 -3 4 0\n-7 4 2 8\n",
        "output": "21\n",
        "explanation": "每回合轉動後的狀態與得分如下；每一列都承接上一列的狀態：\n回合\n四個輪盤轉動後的狀態\n三個位置的分數\n回合得分\n- 1\n- bca, bab, cbc, bca\n- 3, 2, 2\n- 7\n- 2\n- cab, bab, ccb, bca\n- 2, 2, 3\n- 7\n- 3\n- abc, bba, cbc, cab\n- 2, 3, 2\n- 7\n因此總分為 7+7+7=21。"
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
    "statement_md": "你正在研究一個恐龍棲息地。棲息地是一個有 `R` 列、`C` 行的矩形\n網格，列座標為 `0` 到 `R-1`，行座標為 `0` 到 `C-1`。最初每一格的\n地面高度都是 `D`。\n地圖上最初有 `K` 隻清醒的恐龍。每隻恐龍都有一個所在座標，而且\n同一個座標可能有多隻恐龍。\n接著會發生 `M` 次彗星撞擊。一次撞擊由中心 `(a,b)`、奇數邊長 `S`\n以及深度 `d` 描述。令 `h=⌊ S/2⌋`，撞擊的原始正方形範圍為\n`a-h≤ r≤ a+h,  b-h≤ c≤ b+h.`\n真正受影響的格子，是這個正方形與地圖範圍的交集。超出地圖的部分直接\n忽略。\n每次撞擊依照撞擊當下的狀態，套用以下其中一條規則：\n如果影響範圍內至少有一隻仍清醒的恐龍：\n範圍內所有清醒恐龍都會變為暈眩。\n本次撞擊不會改變任何地面高度。\n如果影響範圍內沒有清醒的恐龍：\n範圍內每一格的地面高度都減少 `d`。\n恐龍暈眩後不會再恢復清醒，因此之後的撞擊不應再把牠視為清醒恐龍。\n地面可以被重複撞擊，高度也可能變成負數。\n請輸出所有撞擊結束後的最高地面高度、最低地面高度，以及仍清醒的\n恐龍隻數。",
    "input_format": "第一行有三個整數 `R`、`C`、`D`，代表地圖的列數、行數與初始高度。\n第二行有一個整數 `K`，代表初始清醒恐龍數。\n接下來 `K` 行，每行有兩個整數 `r_i`、`c_i`，代表一隻恐龍的初始\n座標。座標可以重複。\n接下來一行有一個整數 `M`，代表撞擊次數。\n接下來 `M` 行，每行有四個整數 `a_j`、`b_j`、`S_j`、`d_j`，依序\n代表第 `j` 次撞擊的中心、正方形邊長與深度。",
    "output_format": "輸出一行三個以空格分隔的整數：\n最高地面高度 最低地面高度 清醒恐龍隻數",
    "constraints_text": "1≤ R,C,D≤100\n0≤ K≤100\n0≤ r_i<R\n0≤ c_i<C\n1≤ M≤100\n0≤ a_j<R\n0≤ b_j<C\n1≤ S_j≤19，且 S_j 為奇數\n1≤ d_j≤10",
    "samples": [
      {
        "input": "1 10 5\n5\n0 5\n0 4\n0 4\n0 1\n0 1\n2\n0 0 1 4\n0 3 3 1\n",
        "output": "5 1 3\n",
        "explanation": "地圖只有第 0 列，共有 10 格，初始高度皆為 5。五隻恐龍中，兩隻在\n(0,1)、兩隻在 (0,4)、一隻在 (0,5)。\n第 1 次撞擊的中心是 (0,0)，邊長為 1，因此只影響 (0,0)。這一格\n沒有清醒恐龍，所以高度從 5 減少 4，變成 1。\n此時各格高度為：\n1 5 5 5 5 5 5 5 5 5\n第 2 次撞擊的中心是 (0,3)，邊長為 3。原正方形的列範圍是\n[-1,1]、行範圍是 [2,4]；和地圖取交集後，影響\n(0,2)、(0,3)、(0,4)。\n(0,4) 有兩隻清醒恐龍，因此這兩隻恐龍都變為暈眩，而且本次所有地面\n高度都不變。最後仍清醒的是 (0,1) 的兩隻與 (0,5) 的一隻，共 3 隻。\n最高高度是 5，最低高度是 1，所以輸出 5 1 3。"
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
    "statement_md": "某地區在不同時間由飛機拍攝了兩張灰階空拍照片。每張照片可表示為一個\n`R` 列、`C` 欄的二維陣列；每個元素是該位置的灰階值。\n為了比較兩張照片，你可以分別將每張照片順時針旋轉\n`0°`、`90°`、`180°` 或 `270°`。\n若旋轉後兩張照片的列數或欄數不同，這組旋轉方式的相似度為 `0%`。\n否則，設兩張照片在相同位置具有相同灰階值的格子數為 `S`，則相似度為\n`⌊ (100S/RC) ⌋%.`\n請求出所有旋轉方式中最高的相似度。",
    "input_format": "第一列包含兩個整數 `R`、`C`，表示每張照片的列數與欄數。\n接下來 `R` 列，每列包含 `C` 個整數，表示照片 A。\n再接下來 `R` 列，每列包含 `C` 個整數，表示照片 B。",
    "output_format": "輸出最高相似度的整數值，並在後方接上一個百分比符號 %。",
    "constraints_text": "1≤ R,C≤200\n0≤ A_{i,j},B_{i,j}≤255",
    "samples": [
      {
        "input": "6 5\n0 1 1 1 1\n0 2 2 2 2\n0 3 3 3 3\n0 4 4 4 4\n0 5 5 5 5\n0 6 6 6 6\n6 6 6 6 6\n5 5 5 5 5\n4 4 4 4 4\n7 7 7 7 0\n8 8 8 8 0\n9 9 9 9 0\n",
        "output": "50%\n",
        "explanation": "將照片 B 旋轉 180° 後，共有 15 個位置與照片 A 的灰階值相同。\n照片共有 6×5=30 個位置，因此相似度為\n⌊100×15/30⌋=50%，且其他旋轉方式\n不會得到更高的相似度。"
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
    "statement_md": "給定 `N` 筆長度為 `13` 的商品條碼。條碼的前 `3` 碼代表商品的產地，第 `13`\n碼是檢驗碼 `C`。\n對於一筆條碼，令：\n`S_{odd}` 為前 `12` 位中，奇數位置\n`1,3,5,7,9,11` 的數字總和。\n`S_{even}` 為前 `12` 位中，偶數位置\n`2,4,6,8,10,12` 的數字總和。\n若條碼滿足\n`((S_{odd}+3S_{even})mod 10)+C=0\n或  10,`\n則這筆條碼是合法條碼。\n式子裡的 `mod` 是取餘數：`x mod 10` 代表 `x` 除以 `10` 的餘數，也就是 `x` 的個位數。例如 `38 mod 10 = 8`、`40 mod 10 = 0`。\n這個條件也等價於\n`(S_{odd}+3S_{even}+C)mod 10=0.`\n下圖標出條碼的產地、奇偶位置權重與檢驗碼。請注意，題目中的位置從 `1` 開始\n編號。\n請只統計合法條碼，找出出現次數最多的產地，並輸出該產地及其合法條碼數量。\n保證至少有一筆合法條碼，而且答案唯一。",
    "input_format": "第一行包含一個整數 `N`。\n接下來 `N` 行，每行包含一個恰好由 `13` 個數字組成的商品條碼。",
    "output_format": "輸出一行，包含出現次數最多的產地與其合法條碼數量，兩者之間以一個空格分隔。\n產地必須輸出為原本的 `3` 位字串；例如產地 030 不可輸出成 30。",
    "constraints_text": "1 ≤ N ≤ 100\n每筆條碼的長度都是 13，且每一位都是 0 到 9。\n至少有一筆合法條碼。\n合法條碼中，出現次數最多的產地唯一。",
    "samples": [
      {
        "input": "4\n4710018000102\n0309876543216\n4711234560012\n3001111111118\n",
        "output": "471 2\n",
        "explanation": "四筆條碼都合法。產地 471 出現 2 次，產地 030 與 300 各出現 1 次，\n所以輸出 471 2。"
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
    "statement_md": "班上有 `N` 位學生，編號 `1`～`N`。這學期每位學生參加練習賽的次數不一定一樣：第 `i` 位學生參加了 `k_i` 次，每次都有一個成績。\n為了不讓一兩次特別好或特別差的成績影響太大，老師這樣計算每位學生的總成績：\n把這位學生的 `k_i` 個成績由小到大排好。\n去掉排在最後面的 `x` 個成績（也就是最高的 `x` 個），再去掉排在最前面的 `y` 個成績（也就是最低的 `y` 個）。\n剩下的 `k_i - x - y` 個成績取平均，小數部分直接捨去，得到的整數就是總成績。例如剩下 `85`、`86` 兩個成績，平均是 `85.5`，總成績是 `85`。\n請找出總成績最高的學生，輸出他的編號與總成績。如果有好幾位學生的總成績一樣高，輸出編號最小的那一位。",
    "input_format": "第一行有一個正整數 `N`，代表學生人數。\n接下來有 `N` 行，其中第 `i` 行先是一個正整數 `k_i`，接著是 `k_i` 個整數，依序是第 `i` 位學生每次練習賽的成績。\n最後一行有兩個整數 `x` 與 `y`：`x` 是要去掉的最高成績個數，`y` 是要去掉的最低成績個數。\n同一行的數字之間以一個空白隔開。",
    "output_format": "輸出一行兩個整數，以一個空白隔開：總成績最高的學生編號，以及他的總成績。",
    "constraints_text": "1 ≤ N ≤ 100\n3 ≤ k_i ≤ 10\n每個成績都是 0 到 100 之間的整數（含 0 與 100）。\n0 ≤ x ≤ 1，0 ≤ y ≤ 1",
    "samples": [
      {
        "input": "3\n5 80 90 70 100 60\n4 88 92 76 84\n3 100 100 90\n1 1\n",
        "output": "3 100\n",
        "explanation": "x = 1、y = 1：每位學生去掉一個最高的成績、一個最低的成績。\n第 1 位：排好是 60, 70, 80, 90, 100，去掉最高的 100 和最低的 60，剩下 70, 80, 90，總成績 240 ÷ 3 = 80。\n第 2 位：排好是 76, 84, 88, 92，去掉最高的 92 和最低的 76，剩下 84, 88，總成績 172 ÷ 2 = 86。\n第 3 位：排好是 90, 100, 100，去掉最高的 100 和最低的 90，剩下 100，總成績 100 ÷ 1 = 100。\n第 3 位學生有兩個 100，只去掉其中一個，剩下的成績是 100。總成績最高的是第 3 位學生，總成績 100。"
      },
      {
        "input": "4\n3 60 70 80\n5 90 90 80 70 60\n4 100 50 50 100\n3 85 85 85\n0 0\n",
        "output": "4 85\n",
        "explanation": "x = 0、y = 0：不去掉任何成績，總成績就是全部成績的平均（小數部分捨去）。\n第 1 位：成績 60, 70, 80，總和 210，總成績 210 ÷ 3 = 70。\n第 2 位：成績 90, 90, 80, 70, 60，總和 390，總成績 390 ÷ 5 = 78。\n第 3 位：成績 100, 50, 50, 100，總和 300，總成績 300 ÷ 4 = 75。\n第 4 位：成績 85, 85, 85，總和 255，總成績 255 ÷ 3 = 85。\n總成績最高的是第 4 位學生，總成績 85。"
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
    "statement_md": "學校有一塊花圃，劃成 `N` 列、`M` 欄的方格。列由上而下編號為 `0 ～ N - 1`，欄由左而右編號為 `0 ～ M - 1`，第 `i` 列第 `j` 欄的格子記為 `(i, j)`，所以左上角是 `(0, 0)`。每一格有一個整數 `A_{i,j}`：\n`A_{i,j} = -1`：這一格有障礙物，不能種花；\n`A_{i,j}` 是正整數：這一格種的是第 `A_{i,j}` 種花。\n校長要在花圃裡圈出一塊 `R` 列、`C` 欄的長方形區域。區域的位置用它的左上角 `(i, j)` 表示：它包含第 `i ～ i + R - 1` 列、第 `j ～ j + C - 1` 欄的每一格，而且整塊都要在花圃裡面。\n校長挑選區域的規則依序是：\n區域裡不能有任何障礙物。\n符合第 1 條的區域中，花的種類數越多越好。同一種花不論在區域裡出現幾格，都只算一種。\n種類數一樣多時，選左上角 `i + j` 最小的。\n`i + j` 也一樣時，選左上角 `i` 最小的。\n請輸出校長選中的區域的左上角 `(i, j)`，以及這塊區域裡花的種類數。題目保證至少有一塊區域裡沒有障礙物。",
    "input_format": "第一行有四個正整數 `N`、`M`、`R`、`C`。\n接下來有 `N` 行，依序是第 `0 ～ N - 1` 列；每行有 `M` 個整數，依序是這一列第 `0 ～ M - 1` 欄的 `A_{i,j}`。\n同一行的整數之間以一個空白隔開。",
    "output_format": "輸出一行，包含三個整數 `i`、`j`、`k`，以一個空白隔開：校長選中的區域左上角是 `(i, j)`，區域裡有 `k` 種花。",
    "constraints_text": "1 ≤ R ≤ N ≤ 50\n1 ≤ C ≤ M ≤ 50\nA_{i,j} = -1 或 1 ≤ A_{i,j} ≤ N × M\n至少有一塊 R × C 的區域裡沒有障礙物。",
    "samples": [
      {
        "input": "3 4 2 2\n1 2 3 4\n2 3 -1 5\n1 2 4 5\n",
        "output": "0 0 3\n",
        "explanation": "花圃有 3 列 4 欄，要圈 2 × 2 的區域，左上角可以是 i = 0, 1、j = 0, 1, 2，共 6 個位置。下圖深色的格子是障礙物，粗框是校長選中的區域。\n左上角\n有障礙物\n種類數\ni + j\n- (0, 0)\n- 沒有\n- 3\n- 0\n- (0, 1)\n- 有\n- —\n- —\n- (0, 2)\n- 有\n- —\n- —\n- (1, 0)\n- 沒有\n- 3\n- 1\n- (1, 1)\n- 有\n- —\n- —\n- (1, 2)\n- 有\n- —\n- —\n沒有障礙物的區域只有左上角 (0, 0) 和 (1, 0) 兩塊。(0, 0) 那塊的花是 1, 2, 2, 3，第 2 種花出現兩格只算一種，共 3 種；(1, 0) 那塊也是 3 種。種類數一樣多，選 i + j 比較小的 (0, 0)。"
      },
      {
        "input": "4 5 2 3\n1 2 3 4 5\n2 3 4 5 6\n-1 1 2 3 4\n7 8 9 1 2\n",
        "output": "1 1 5\n",
        "explanation": "要圈 2 × 3 的區域，左上角可以是 i = 0, 1, 2、j = 0, 1, 2，共 9 個位置。\n左上角\n有障礙物\n種類數\ni + j\n- (0, 0)\n- 沒有\n- 4\n- 0\n- (0, 1)\n- 沒有\n- 4\n- 1\n- (0, 2)\n- 沒有\n- 4\n- 2\n- (1, 0)\n- 有\n- —\n- —\n- (1, 1)\n- 沒有\n- 5\n- 2\n- (1, 2)\n- 沒有\n- 5\n- 3\n- (2, 0)\n- 有\n- —\n- —\n- (2, 1)\n- 沒有\n- 5\n- 3\n- (2, 2)\n- 沒有\n- 5\n- 4\n最多有 5 種花，左上角 (1, 1)、(1, 2)、(2, 1)、(2, 2) 這四塊都是，其中 i + j 最小的是 (1, 1)。\n如果 (1, 1) 那塊不能選，剩下的 (1, 2) 和 (2, 1) 的 i + j 都是 3，就要選 i 比較小的 (1, 2)。"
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
    "statement_md": "有一塊 `N` 列、`M` 欄的 LED 螢幕，每一格顯示一個字元：. 或大寫英文字母。螢幕正常時應該顯示畫面 `a`，可是設定出了錯，整個畫面循環偏移，變成了畫面 `b`。\n畫面有兩種移動方式：\n向右移動一次：每一列的字元都往右移一格，原本在最右邊一欄的字元，繞回同一列的最左邊。\n向下移動一次：每一欄的字元都往下移一格，原本在最下面一列的字元，繞回同一欄的最上面。\n下圖是一個 `3` 列 `4` 欄的畫面：上面一排是把它向右移動一次，下面一排是把它向下移動一次，淺綠色的格子是從另一邊繞回來的字元，. 畫成灰色小點。例如第一列 AB.C 向右移動一次會變成 CAB.。\n請算出畫面 `b` 要先向右移動 `r` 次、再向下移動 `d` 次（`0 ≤ r < M`，`0 ≤ d < N`），才能變回正常畫面 `a`。\n可能有好幾組 `(r, d)` 都可以，這時先選總移動次數 `r + d` 最少的；總次數也一樣，再選向下移動次數 `d` 最少的。例如 `(r, d) = (1, 2)` 和 `(3, 0)` 都可以把 `b` 變回 `a` 時，兩組都移動 `3` 次，要選 `d` 比較少的 `(3, 0)`。",
    "input_format": "第一行有兩個正整數 `N` 和 `M`，代表螢幕有 `N` 列、`M` 欄。\n接下來 `N` 行是正常畫面 `a`，再接下來 `N` 行是偏移後的畫面 `b`。每一行恰好有 `M` 個字元，由左而右依序是那一列每一欄的字元，字元之間沒有空白。",
    "output_format": "輸出一行，包含兩個整數 `r` 和 `d`，以一個空白隔開：先輸出向右移動的次數，再輸出向下移動的次數。",
    "constraints_text": "1 ≤ N ≤ 50\n1 ≤ M ≤ 50\n畫面上的字元只有 . 和大寫英文字母 A～Z。\n保證 b 可以經過向右、向下移動變回 a。",
    "samples": [
      {
        "input": "3 3\n.B.\nADA\n.C.\n..B\nAAD\n..C\n",
        "output": "2 0\n",
        "explanation": "把 b 向右移動 1 次、2 次，畫面依序變成：\nB..\nDAA\nC.."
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
    "statement_md": "小華在玩尋寶遊戲。藏寶地圖是一個 `R` 列、`C` 欄的方格，由上而下第 `r` 列、由左而右第 `c` 欄的格子記為 `(r, c)`，列、欄都從 `1` 開始編號。每一格都藏有寶藏，寶藏價值 `y` 是 `0`～`10^4` 的整數，但小華一開始不知道任何一格的 `y`。\n小華可以探勘。每次探勘選一個中心格子 `(r, c)` 和兩個整數 `s`、`t`，從中心往上、往下各延伸 `s` 列，往左、往右各延伸 `t` 欄，探勘這個 `2s + 1` 列、`2t + 1` 欄的長方形。長方形裡的每一格都會回傳一個探勘值 `x`；長方形超出地圖的格子，探勘值是 `-1`。\n地圖內的格子，探勘值 `x` 和寶藏價值 `y` 的關係如下表：\n在第 `1` 列或第 `R` 列\n在其他列\n- 這次探勘的中心格子\n- `x = 2(y + 1)`\n- `x = 2y`\n- 這次探勘的其他格子\n- `x = y + 1`\n- `x = y`\n第 `1` 列、第 `R` 列指的是整張地圖最上面和最下面的一列，不是探勘範圍的最上、最下列。\n`R = 1` 時，地圖只有一列，它同時是第 `1` 列和第 `R` 列，探勘值仍然照上表「在第 `1` 列或第 `R` 列」那一欄計算，只加一次 `1`。\n是不是中心格子只看這一次探勘：同一格可能在某一次探勘是中心，在另一次探勘不是。\n小華一共探勘了 `K` 次。請根據這 `K` 次的探勘值，算出每一格的寶藏價值；從沒被探勘到的格子無法得知寶藏價值，輸出 `-1`。",
    "input_format": "第一行有兩個整數 `R` 和 `C`，代表地圖有 `R` 列、`C` 欄。第二行有一個整數 `K`，代表探勘的次數。\n接下來依序是 `K` 次探勘的結果。每一次先有一行四個整數 `r`、`c`、`s`、`t`，代表這次探勘的中心格子是 `(r, c)`，往上、往下各延伸 `s` 列，往左、往右各延伸 `t` 欄；接著有 `2s + 1` 行，每行有 `2t + 1` 個整數，由上而下、由左而右依序是探勘範圍裡每一格的探勘值。\n同一行的整數之間以一個空白隔開。",
    "output_format": "輸出 `R` 行，第 `r` 行有 `C` 個整數，依序是第 `r` 列第 `1`～`C` 欄的寶藏價值；從沒被探勘到的格子輸出 `-1`。同一行的整數之間以一個空白隔開。",
    "constraints_text": "1 ≤ R ≤ 100\n1 ≤ C ≤ 100\n1 ≤ K ≤ 50\n1 ≤ r ≤ R，1 ≤ c ≤ C\n0 ≤ s ≤ 10，0 ≤ t ≤ 10\n每一格的寶藏價值 y 都是整數，0 ≤ y ≤ 10^4。\n探勘範圍超出地圖的格子，探勘值是 -1；地圖內的格子，探勘值依上表由那一格的寶藏價值算出。\n同一格被探勘好幾次時，每一次的探勘值都由同一個寶藏價值算出，探勘結果互不矛盾。",
    "samples": [
      {
        "input": "1 4\n1\n1 3 0 1\n1 4 1\n",
        "output": "-1 0 1 0\n",
        "explanation": "地圖只有 1 列，這一列同時是第 1 列和第 R 列。唯一的一次探勘以 (1, 3) 為中心、s = 0、t = 1，探勘範圍是 (1, 2)、(1, 3)、(1, 4) 三格：\n格子\n探勘值 x\n這次的中心\n寶藏價值 y\n- (1, 2)\n- 1\n- 否\n- 0\n- (1, 3)\n- 4\n- 是\n- 1\n- (1, 4)\n- 1\n- 否\n- 0\n(1, 2)、(1, 4) 不是中心，y + 1 = 1，所以 y = 0；(1, 3) 是中心，2(y + 1) = 4，所以 y = 1。(1, 1) 沒被探勘到，輸出 -1。"
      },
      {
        "input": "4 3\n2\n1 2 1 1\n-1 -1 -1\n1 42 1\n1 7 13\n2 2 1 0\n21\n14\n37\n",
        "output": "0 20 0\n1 7 13\n-1 37 -1\n-1 -1 -1\n",
        "explanation": "第 1 次探勘以 (1, 2) 為中心、s = 1、t = 1，範圍是 3 列 3 欄，最上面那一列在地圖外（第 1 列的上面），探勘值都是 -1。第 2 次探勘以 (2, 2) 為中心、s = 1、t = 0，範圍是 (1, 2)、(2, 2)、(3, 2) 三格。\n下圖左邊是兩次探勘的範圍和探勘值：標 1 的綠框是第 1 次、標 2 的橘框是第 2 次，實心底的數字是那一次的中心格子，虛線格在地圖外。右邊是答案。\n地圖有 4 列，第 1 列和第 4 列是最上、最下的列。探勘到的每一格如下表，「探勘」是第幾次探勘，「中心」是那一次是不是以這一格為中心：\n格子\n探勘\nx\n中心\n第 1 或第 R 列\ny\n- (1, 1)\n- 1\n- 1\n- 否\n- 是\n- 0\n- (1, 2)\n- 1\n- 42\n- 是\n- 是\n- 20\n- (1, 2)\n- 2\n- 21\n- 否\n- 是\n- 20\n- (1, 3)\n- 1\n- 1\n- 否\n- 是\n- 0\n- (2, 1)\n- 1\n- 1\n- 否\n- 否\n- 1\n- (2, 2)\n- 1\n- 7\n- 否\n- 否\n- 7\n- (2, 2)\n- 2\n- 14\n- 是\n- 否\n- 7\n- (2, 3)\n- 1\n- 13\n- 否\n- 否\n- 13\n- (3, 2)\n- 2\n- 37\n- 否\n- 否\n- 37\n(1, 2) 和 (2, 2) 各被探勘兩次，一次是中心、一次不是，兩次算出的寶藏價值相同。(1, 1) 和 (2, 1) 的探勘值都是 1，但 (1, 1) 在第 1 列，寶藏價值是 0；(2, 1) 在其他列，寶藏價值是 1。其餘格子沒被探勘到，輸出 -1。"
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
    "statement_md": "小美在寫一個產生字謎盤面的程式。盤面有 `R` 列 `C` 欄，由上而下第 `r` 列、由左而右第 `c` 欄的格子記為 `(r, c)`，列、欄都從 `1` 開始編號。一開始每一格都是空的。\n程式依序處理 `K` 個由大寫英文字母組成的單字。每個單字有一個起點 `(r, c)` 和方向 `D`：`D = 0` 是水平，從起點往右放；`D = 1` 是垂直，從起點往下放。放一個單字，就是從起點開始沿著方向，一格放一個字母。例如從 `(2, 3)` 水平放 CAT，C、A、T 會依序放在 `(2, 3)`、`(2, 4)`、`(2, 5)`。\n單字經過的格子如果已經有字母，而且和這個單字在那一格的字母相同，兩個單字就共用這一格。只要有下列任何一種情形，這個單字就整個不放，一個字母都不放，盤面維持原樣，接著處理下一個單字：\n單字有字母會超出盤面。\n單字經過的某一格已經有字母，而且和這個單字在那一格的字母不同。這裡比的是格子裡實際放的字母，也包括下面輸出時顯示成 _ 的格子。\n全部處理完之後輸出盤面，每一格顯示一個字元：\n沒有任何放上去的單字經過的格子，顯示 *。\n是某個放上去的單字的第一個或最後一個字母的格子，顯示那個字母；即使這一格同時是另一個單字中間的字母，也顯示字母。\n其他被經過的格子（只當過單字中間的字母），顯示 _。\n舉例來說，在 `2` 列 `5` 欄的盤面上，先從 `(2, 1)` 水平放 PAPER，再從 `(1, 3)` 垂直放 UP。UP 的 P 落在 `(2, 3)`，和 PAPER 在這一格的字母相同，所以 UP 放得上去。`(2, 3)` 是 PAPER 中間的字母，但也是 UP 的最後一個字母，所以顯示 P；PAPER 的 A、E 只當過中間的字母，顯示 _。輸出的盤面是：\n**U**\nP_P_R\n如果改成先放 UP、再放 PAPER，輸出也一樣。",
    "input_format": "第一行有三個正整數 `R`、`C`、`K`，代表盤面有 `R` 列、`C` 欄，共有 `K` 個單字。\n接下來 `K` 行依處理的順序描述每個單字，每行有三個整數 `r`、`c`、`D` 和一個單字 `w`，代表從 `(r, c)` 往方向 `D` 放單字 `w`。\n同一行的資料之間以一個空白隔開。",
    "output_format": "輸出 `R` 行，第 `r` 行有 `C` 個字元，依序是第 `r` 列第 `1`～`C` 欄的格子顯示的字元（*、_ 或大寫英文字母），字元之間不加空白。",
    "constraints_text": "1 ≤ R ≤ 200\n1 ≤ C ≤ 200\n1 ≤ K ≤ 100\n1 ≤ r ≤ R，1 ≤ c ≤ C\nD 是 0 或 1。\n每個單字由 2～200 個大寫英文字母（A～Z）組成。",
    "samples": [
      {
        "input": "1 15 2\n1 1 0 PYTHON\n1 9 0 JAVA\n",
        "output": "P____N**J__A***\n",
        "explanation": "PYTHON 從 (1, 1) 放到 (1, 6)：第一個字母 P 和最後一個字母 N 顯示字母，中間的 Y、T、H、O 顯示 _。JAVA 從 (1, 9) 放到 (1, 12)，顯示 J__A。第 7、8 欄和第 13～15 欄沒有單字經過，顯示 *。"
      },
      {
        "input": "5 5 5\n1 3 1 HELLO\n1 3 0 HOLO\n3 1 0 SALES\n5 3 0 OAK\n2 2 1 TEA\n",
        "output": "**H**\n**_**\nS___S\n**_**\n**O_K\n",
        "explanation": "依序處理五個單字：\nHELLO 從 (1, 3) 往下放到 (5, 3)，放上。\nHOLO 從 (1, 3) 往右放，要用到 (1, 3)～(1, 6)，但盤面只有 5 欄，最後一個字母 O 超出盤面，所以整個不放。雖然第一個字母 H 和 (1, 3) 原本的 H 相同，(1, 4)、(1, 5) 也是空的，還是一個字母都不放。\nSALES 從 (3, 1) 往右放到 (3, 5)。(3, 3) 已經有 HELLO 的 L，SALES 在這一格也是 L，共用這一格，放上。\nOAK 從 (5, 3) 往右放到 (5, 5)。(5, 3) 已經有 HELLO 的 O，相同，放上。\nTEA 從 (2, 2) 往下放，要用到 (2, 2)、(3, 2)、(4, 2)。(3, 2) 已經有 SALES 的 A（輸出時顯示成 _），TEA 在這一格卻是 E，不同，所以整個不放，(2, 2)、(4, 2) 也維持空的。\n下圖是處理完之後格子裡實際的字母。綠底的格子是某個單字的第一個或最後一個字母，輸出時顯示字母；灰色字母的格子只當過中間的字母，輸出時顯示 _。紅色虛線框是沒有放上去的 HOLO 和 TEA，第 6 欄在盤面外，(3, 2) 是 TEA 衝突的格子。\n(5, 3) 是 HELLO 的最後一個字母，也是 OAK 的第一個字母，顯示 O；(3, 3) 在 HELLO 和 SALES 裡都是中間的字母，顯示 _。"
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
    "statement_md": "小美要買齊 `n` 項商品，附近共有 `m` 家店。店家編號 `1`～`m`，商品編號 `1`～`n`。\n每家店對每項商品各有一個標價，不過有些店沒有賣某些商品：第 `i` 家店第 `j` 項商品的標價是 `p_{i,j}`，`p_{i,j} = -1` 表示這家店沒有賣這項商品。\n每家店都有一個固定的折扣，全店商品都適用。第 `i` 家店的折扣是 `d_i`，表示全店商品打 `d_i`% off，也就是售價是標價乘以 `(100 - d_i) / 100`。例如折扣是 `20`、`30`、`50` 的店，售價分別是標價乘以 `0.8`、`0.7`、`0.5`。\n每一項商品，小美都會到售價最便宜的店購買；如果有好幾家店的售價一樣便宜，就選編號最小的那一家。請算出每一項商品要到哪一家店購買，以及買齊 `n` 項商品的最低總價。\n舉例來說，有 `3` 家店、`4` 項商品，三家店的折扣依序是 `20`、`30`、`50`，標價如下表（`-1` 表示沒賣）：\n商品 1\n商品 2\n商品 3\n商品 4\n折扣\n- 店 1\n- 100\n- 200\n- `-1`\n- 300\n- 20\n- 店 2\n- 100\n- 300\n- 200\n- `-1`\n- 30\n- 店 3\n- 200\n- `-1`\n- 300\n- 400\n- 50\n打折後的售價如下表，每項商品最便宜的售價用粗體標示：\n商品 1\n商品 2\n商品 3\n商品 4\n- 店 1（× 0.8）\n- 80\n- 160\n- 沒賣\n- 240\n- 店 2（× 0.7）\n- 70\n- 210\n- 140\n- 沒賣\n- 店 3（× 0.5）\n- 100\n- 沒賣\n- 150\n- 200\n商品 1 在店 2 最便宜（`70`），商品 2 在店 1 最便宜（`160`），商品 3 在店 2 最便宜（`140`），商品 4 在店 3 最便宜（`200`）。所以四項商品依序到店 `2`、`1`、`2`、`3` 購買，總價是 `70 + 160 + 140 + 200 = 570`。",
    "input_format": "第一行有兩個整數 `m` 與 `n`，代表店家數與商品數。\n接下來有 `m` 行，第 `i` 行有 `n` 個整數 `p_{i,1}, p_{i,2}, …, p_{i,n}`，依序是第 `i` 家店第 `1`～`n` 項商品的標價。\n最後一行有 `m` 個整數 `d_1, d_2, …, d_m`，依序是每家店的折扣。\n同一行的數字之間以一個空白隔開。",
    "output_format": "輸出兩行。第一行有 `n` 個整數，第 `j` 個整數是第 `j` 項商品要到哪一家店購買，數字之間以一個空白隔開。第二行有一個整數，是買齊 `n` 項商品的最低總價。",
    "constraints_text": "1 ≤ m, n ≤ 50\np_{i,j} = -1，或是 0 ≤ p_{i,j} ≤ 50000 且 p_{i,j} 是 100 的倍數。\n每一項商品都至少有一家店有賣。\n0 ≤ d_i ≤ 100",
    "samples": [
      {
        "input": "3 4\n100 200 -1 300\n100 300 200 -1\n200 -1 300 400\n20 30 50\n",
        "output": "2 1 2 3\n570\n",
        "explanation": "就是題目敘述中的例子：四項商品依序到店 2、1、2、3 購買，總價 570。"
      },
      {
        "input": "2 3\n100 400 -1\n200 800 300\n0 50\n",
        "output": "1 1 2\n650\n",
        "explanation": "店 1 的折扣是 0，售價就是標價；店 2 的折扣是 50，售價是標價的一半。\n商品 1\n商品 2\n商品 3\n- 店 1（× 1）\n- 100\n- 400\n- 沒賣\n- 店 2（× 0.5）\n- 100\n- 400\n- 150\n商品 1、商品 2 在兩家店的售價一樣，選編號較小的店 1；商品 3 只有店 2 有賣。總價是 100 + 400 + 150 = 650。"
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
    "statement_md": "小明在一個 `R × C` 的棋盤上玩連線計分遊戲。棋盤由上而下第 `r` 列、由左而右第 `c` 欄的格子記為 `(r, c)`，列、欄都從 `1` 開始編號。每一格是空格、黑棋或白棋。\n小明要挑一個空格，在那裡下一顆黑棋或一顆白棋。下完之後，以這顆新棋子為中心，看橫、直、左上到右下的斜線、右上到左下的斜線這四個方向：在每個方向上，從新棋子往兩邊數和它同色、而且連在一起的棋子，連同新棋子自己一共有 `L` 顆，`L` 就是這個方向的連線長度。連線必須是連續的同色棋子，中間只要隔著空格或另一種顏色的棋子就斷了。\n某個方向的連線長度 `L` 如果至少是 `3`，這個方向得到 `L^2` 分；`L` 只有 `1` 或 `2` 就不得分。四個方向的分數加起來，就是這一步的得分。新棋子只有一種顏色，四個方向都用它的顏色來數。\n請找出這一步最高能得幾分、要下在哪一格。如果有好幾格都能得到最高分，選列編號最小的；列編號也相同，就選欄編號最小的。\n舉例來說，下圖的棋盤上已經有三顆黑棋：`(3, 2)`、`(3, 4)`、`(4, 3)`。在紅框的 `(3, 3)` 下一顆黑棋，橫的方向 `(3, 2)`、`(3, 3)`、`(3, 4)` 三顆相連，得 `3^2 = 9` 分；直的方向 `(3, 3)`、`(4, 3)` 只有兩顆，不得分；兩條斜線上都只有新棋子自己一顆，也不得分。這一步共得 `9` 分。圖中穿過棋子的線，是有得分的方向。\n方向\n連續幾顆\n分數\n- 橫\n- 3\n- `3^2 = 9`\n- 直\n- 2\n- 0\n- 左上到右下\n- 1\n- 0\n- 右上到左下\n- 1\n- 0\n- 合計\n- 9",
    "input_format": "第一行有兩個正整數 `R` 和 `C`，代表棋盤有 `R` 列、`C` 欄。\n接下來有 `R` 行，其中第 `r` 行有 `C` 個整數，依序是第 `r` 列第 `1`～`C` 欄的格子：`0` 是空格、`1` 是黑棋、`2` 是白棋。\n同一行的整數之間以一個空白隔開。",
    "output_format": "輸出一行，包含三個整數 `r`、`c`、`s`，以一個空白隔開，代表下在 `(r, c)` 可以得到最高分 `s`。如果每個空格的得分都是 `0`，就輸出列編號最小（列編號相同時欄編號最小）的空格與 `0`。",
    "constraints_text": "1 ≤ R ≤ 50\n1 ≤ C ≤ 50\n棋盤上至少有一個空格。",
    "samples": [
      {
        "input": "5 5\n0 0 0 0 0\n0 0 0 0 0\n0 1 1 0 0\n1 0 1 0 0\n0 0 1 0 0\n",
        "output": "2 3 25\n",
        "explanation": "在紅框的 (2, 3) 下黑棋：直的方向 (2, 3)、(3, 3)、(4, 3)、(5, 3) 四顆相連，得 4^2 = 16 分；右上到左下的斜線 (2, 3)、(3, 2)、(4, 1) 三顆相連，得 3^2 = 9 分；橫的和左上到右下的斜線都只有一顆，不得分。共 25 分，是全盤最高分。\n方向\n連續幾顆\n分數\n- 橫\n- 1\n- 0\n- 直\n- 4\n- 4^2 = 16\n- 左上到右下\n- 1\n- 0\n- 右上到左下\n- 3\n- 3^2 = 9\n- 合計\n- 25"
      },
      {
        "input": "4 4\n1 0 1 1\n2 1 2 0\n2 0 1 2\n0 2 2 1\n",
        "output": "4 1 18\n",
        "explanation": "在紅框的 (4, 1) 下白棋：橫的方向 (4, 1)、(4, 2)、(4, 3) 三顆相連，得 9 分；直的方向 (2, 1)、(3, 1)、(4, 1) 三顆相連，也得 9 分；兩條斜線都不得分。共 18 分。\n方向\n連續幾顆\n分數\n- 橫\n- 3\n- 3^2 = 9\n- 直\n- 3\n- 3^2 = 9\n- 左上到右下\n- 1\n- 0\n- 右上到左下\n- 1\n- 0\n- 合計\n- 18\n如果改在 (3, 2) 下白棋，左上到右下的斜線 (2, 1)、(3, 2)、(4, 3) 三顆相連，得 9 分，但另外三個方向都只有兩顆，不得分，這一步只有 9 分。"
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
    "statement_md": "小華有一個彈珠迷宮玩具。迷宮是一張 `H × W` 的地圖，第 `r` 列第 `c` 欄的格子記為 `(r, c)`，列由上往下、欄由左往右，都從 `1` 開始編號。每一格是牆壁 #、路 .、起點 S 或終點 E，起點和終點各恰好有一個。起點和終點也算是路，彈珠可以從上面經過。地圖的外圍都當成牆壁，彈珠不會滾出地圖。\n彈珠一開始放在起點，受重力往下滾：彈珠沿著重力的方向一格一格前進，直到前方是牆壁或地圖外才停下來。接著小華依序做一連串的操作，每個操作都把整個迷宮轉 `90` 度：A 是順時針轉，C 是逆時針轉。每轉一次，彈珠就沿著新的重力方向滾動，停下來之後才做下一個操作。\n以原本地圖的方向來看，重力一開始朝下，之後依「下 → 右 → 上 → 左」循環：做一次 A，重力換成循環中的下一個方向（朝左的下一個是朝下）；做一次 C，重力換回上一個方向（朝下的上一個是朝左）。\n放好彈珠後的第一次滾動稱為第 `0` 步，做完第 `i` 個操作後的滾動稱為第 `i` 步。如果轉動後彈珠的前方立刻就是牆壁或地圖外，彈珠不會移動，但這一步仍然要算。彈珠只要在滾動途中進入終點那一格，就算到達終點，不需要停在終點上。\n請算出彈珠在第幾步第一次到達終點。\n以範例 1 為例：地圖是 `5 × 3`，起點在 `(1, 1)`、終點在 `(3, 3)`，操作依序是 AAC。下圖畫出第 `0` 步到第 `3` 步，每一張小圖都照原本地圖的方向畫：左上角的數字是步數，旁邊方框裡的字母是這一步之前做的操作，右上角的箭頭是這一步的重力方向；空心圓是這一步開始時彈珠的位置，實心圓是停下來的位置，線是滾過的路徑。第 `3` 步彈珠進入終點，這一步的小圖和終點那一格都用粗框標出來。",
    "input_format": "第一行有兩個正整數 `H` 與 `W`，代表地圖有 `H` 列、`W` 欄。\n接下來有 `H` 行，每行是一個長度為 `W` 的字串，由上往下依序是地圖的第 `1` 列到第 `H` 列；字串的第 `c` 個字元是那一列第 `c` 欄的格子。\n最後一行是一個只由 A 和 C 組成的字串，依序是每一個操作。",
    "output_format": "輸出一個整數，代表彈珠第一次到達終點是第幾步。如果第 `0` 步就到達，輸出 `0`；如果所有操作都做完，彈珠都沒有到達過終點，輸出 `-1`。",
    "constraints_text": "1 ≤ H ≤ 50\n1 ≤ W ≤ 50\n地圖只由 #、.、S、E 組成，S 和 E 各恰好出現一次。\n操作字串的長度介於 1 到 1000 之間（含），只由 A 和 C 組成。",
    "samples": [
      {
        "input": "5 3\nS#.\n.#.\n..E\n...\n..#\nAAC\n",
        "output": "3\n",
        "explanation": "步\n操作\n重力方向\n彈珠\n- 0\n- —\n- 下\n- (1, 1) → (5, 1)\n- 1\n- A\n- 右\n- (5, 1) → (5, 2)\n- 2\n- A\n- 上\n- (5, 2) → (3, 2)\n- 3\n- C\n- 右\n- (3, 2) → (3, 3)，進入終點\n第 1 步往右只滾一格，因為 (5, 3) 是牆壁；第 2 步往上停在 (3, 2)，因為 (2, 2) 是牆壁。第 3 步的操作是 C，重力從朝上換回朝右，彈珠往右滾一格就進入終點 (3, 3)，所以答案是 3。"
      },
      {
        "input": "5 5\nS....\n....#\n.#.E.\n.....\n....#\nAACCAACA\n",
        "output": "2\n",
        "explanation": "第 0 步：重力朝下，(1, 1) → (5, 1)。\n第 1 步：做 A，重力朝右，(5, 1) → (5, 4)，因為 (5, 5) 是牆壁。\n第 2 步：做 A，重力朝上，(5, 4) → (1, 4)，途中經過終點 (3, 4)。\n彈珠沒有停在終點上，但第 2 步已經進入過終點，所以答案是 2，後面的 6 個操作不用再做。"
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
