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
    "statement_md": "九位球員固定依 `1,2,…,9,1,2,…` 的順序打擊。輸入分別記錄每位球員歷次打擊結果，請依實際打擊順序模擬得分。\n打出 1B、2B、3B 時，打者及所有壘上跑者分別前進 `1`、`2`、`3` 個壘位；打出 HR 時，打者與所有跑者都回本壘。每位回本壘者得 `1` 分。SO、FO、GO 都只增加一個出局數，跑者不移動。每累積三次出局，清空所有壘上跑者，再繼續由下一位球員打擊。起初壘上無人、得分與出局數皆為零。\n給定目標出局數 `b`，求第 `b` 次出局發生時的總得分；後續打擊不計入。",
    "input_format": "輸入固定十行。前九行依球員順序，每行先給他的打擊次數 `a_i`，再給 `a_i` 個依時間排列的打擊結果字串。第十行為 `b`。",
    "output_format": "輸出第 `b` 次出局發生時的總得分。",
    "constraints_text": "1≤ a_i≤5，1≤ b≤27。每個結果為 1B、2B、3B、HR、SO、FO、GO 之一。紀錄符合輪流打擊順序，不會缺漏，且至少包含 b 次出局。",
    "samples": [
      {
        "input": "5 1B 1B FO GO 1B\n5 1B 2B FO FO SO\n4 SO HR SO 1B\n4 FO FO FO HR\n4 1B 1B 1B 1B\n4 GO GO 3B GO\n4 1B GO GO SO\n4 SO GO 2B 2B\n4 3B GO GO FO\n3\n",
        "output": "0\n",
        "explanation": "前 3 次出局分別發生在第 1 局前半段（依 1→2→…→9 輪流打擊，途中 FO、GO、SO 皆未帶回跑者），第 3 次出局時得分為 0。"
      },
      {
        "input": "5 1B 1B FO GO 1B\n5 1B 2B FO FO SO\n4 SO HR SO 1B\n4 FO FO FO HR\n4 1B 1B 1B 1B\n4 GO GO 3B GO\n4 1B GO GO SO\n4 SO GO 2B 2B\n4 3B GO GO FO\n6\n",
        "output": "5\n",
        "explanation": "模擬至第 6 次出局（含兩次三出局清壘），期間所有回本壘跑者合計得到 5 分。"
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
    "statement_md": "給定一個 `N*N` 的二維陣列，其中 `N` 是奇數，我們可以從正中間的位置開始順時針旋轉的方式走訪每個陣列元素恰好一次。對於給定的陣列內容與起始方向，請輸出走訪順序之內容。下面的例子顯示了 `N=5` 且第一步往左的走訪順序：\n依此順序輸出陣列內容則可以得到「9123857324243421496834621」。\n類似地，如果是第一步向上則走訪順序如下：\n依此順序輸出陣列內容則可以得到「9385732124214968346214243」。",
    "input_format": "輸入第一行是整數 `N`，`N` 為奇數且不小於 `3`。第二行是一個 `0 ～ 3` 的整數代表起始方向，其中 `0` 代表左、`1` 代表上、`2` 代表右、`3` 代表下。第三行開始 `N` 行是陣列內容，順序是由上而下，由左至右，陣列的內容為 `0 ～ 9` 的整數，同一行數字中間以一個空白間隔。",
    "output_format": "請輸出走訪順序的陣列內容，該答案會是一連串的陣列內容，數字之間不要輸出空白，結尾有換行符號。",
    "constraints_text": "3 <= N <= 49（奇數）；0 <= d <= 3",
    "samples": [
      {
        "input": "5\n0\n3 4 2 1 4\n4 2 3 8 9\n2 1 9 5 6\n4 2 3 7 8\n1 2 6 4 3\n",
        "output": "9123857324243421496834621\n",
        "explanation": "從中心 (2, 2) 數字 9 出發，起始方向 0（左），依步長 1, 1, 2, 2, 3, 3, 4, 4, 4 順時針螺旋走訪並串接所有數字，得到 9123857324243421496834621。"
      },
      {
        "input": "3\n1\n4 1 2\n3 0 5\n6 7 8\n",
        "output": "012587634\n",
        "explanation": "從中心 (1, 1) 數字 0 出發，起始方向 1（上），依序走訪 0 → 1 → 2 → 5 → 8 → 7 → 6 → 3 → 4，輸出 012587634。"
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
    "statement_md": "地面被劃分成一個 `n` 列、`m` 行的方格地圖。第 `r` 列、第 `c` 行的格子記為 `(r,c)`，其中寫著整數 `a_{r,c}`。地圖中的所有數值都不相同。\n一台機器人會按照以下規則移動：\n在整張地圖中找出數值最小的格子，將它作為起點。起點立刻標記為「已走過」，它的數值也要計入總和。\n假設機器人目前位於 `(r,c)`。它只會查看與 `(r,c)` 共用一條邊的格子，也就是上、下、左、右四個方向；斜對角不算相鄰。\n在這些相鄰格子中，先排除超出地圖邊界或已經走過的格子。\n如果還有候選格，機器人移動到其中數值最小的一格，將新格子標記為已走過，並把它的數值加入總和，接著回到步驟 2。\n如果沒有任何候選格，機器人立刻停止。\n由於所有格子的數值互不相同，所以起點與每一步要走的格子都是唯一的。請計算機器人整條路徑上所有數值的總和。\n請注意：機器人停止時，地圖上可能仍有沒走過的格子；它不會跳到不相鄰的格子重新出發。\n下圖展示第二筆範例。格子左上角的小圓圈是走訪順序；綠框是起點、藍框是途中經過的格子、紅框是終點，灰色虛線框則表示沒有走到的格子。\n機器人的路徑依序為\n`1arrow2arrow3arrow4arrow5arrow8arrow14arrow13arrow12.`\n到達數值 `12` 的格子後，它的上方 `13` 與左方 `4` 都已走過，右方與下方又超出邊界，因此停止。數值 `9,7,6` 雖然尚未走過，也不會被加入總和。",
    "input_format": "第一行包含兩個整數 `n`、`m`，分別表示地圖的列數與行數。\n接下來 `n` 行，每行包含 `m` 個整數。第 `r` 行的第 `c` 個整數為 `a_{r,c}`。",
    "output_format": "輸出一個整數，表示機器人走過的所有格子數值總和。起點與終點都要計入。\n答案可能超過 `32` 位元有號整數的範圍。",
    "constraints_text": "1≤ n,m≤100\n0≤ a_{r,c}<1000000\n所有 a_{r,c} 互不相同。\n所有輸入都是整數。",
    "samples": [
      {
        "input": "1 7\n1 2 3 4 5 6 7\n",
        "output": "28\n",
        "explanation": "起點是數值 1 的格子。機器人只能一路向右走，依序走過 1,2,3,4,5,6,7，總和為 28。"
      },
      {
        "input": "3 4\n9 1 8 14\n7 2 5 13\n6 3 4 12\n",
        "output": "62\n",
        "explanation": "移動順序如上圖。路徑總和為\n1+2+3+4+5+8+14+13+12=62."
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
    "statement_md": "有 `n` 顆外觀相同的骰子，由左到右排成一列，位置編號為 `1` 到 `n`。\n每顆骰子的初始方向都相同：\n上面是 `1`，下面是 `6`；\n前面是 `4`，後面是 `3`；\n右面是 `2`，左面是 `5`。\n下圖以三顆骰子示意初始排列。每顆骰子顯示的上面是 `1`、前面是 `4`、右面是 `2`；紅色圓點只用來強調上面與前面的移動，點數本身仍以圓點數量為準。\n下圖是同一顆骰子的展開圖。中央紅色單點面是上面，與它相鄰的紅色四點面是前面；兩點面位於右側。由展開圖也可看出三組相對面分別是 `1` 與 `6`、`4` 與 `3`、`2` 與 `5`。\n接下來會依序執行 `m` 次操作。每次操作給定兩個整數 `a,b`：\n若 `b>0`，交換目前位於位置 `a` 與位置 `b` 的兩顆骰子。兩顆骰子的完整方向會一起交換。\n若 `b=-1`，把目前位於位置 `a` 的骰子向前滾一次。滾動後：\n新上面是原本的後面；\n新前面是原本的上面；\n新下面是原本的前面；\n新後面是原本的下面。\n下圖左邊是初始方向，右邊是向前滾一次後的方向：原本的後面 `3` 來到上方，原本的上面 `1` 來到前方，而右面 `2` 不變。\n若 `b=-2`，把目前位於位置 `a` 的骰子向右滾一次。滾動後：\n新上面是原本的左面；\n新右面是原本的上面；\n新下面是原本的右面；\n新左面是原本的下面。\n下圖左邊是初始方向，右邊是向右滾一次後的方向：原本的左面 `5` 來到上方，原本的上面 `1` 來到右方，而前面 `4` 不變。\n「位置」是目前排列中的位置。例如交換位置 `1` 和 `3` 後，下一個作用在位置 `1` 的操作，會作用在剛剛從位置 `3` 換過來的那顆骰子。\n請輸出所有操作完成後，各位置骰子的頂面點數。",
    "input_format": "第一行包含兩個正整數 `n,m`，分別表示骰子數量與操作次數。\n接下來 `m` 行，每行包含兩個整數 `a,b`，表示一個操作。輸入保證：\n`1≤ a≤ n`；\n`b` 是 `-1`、`-2`，或滿足 `1≤ b≤ n` 的正整數。",
    "output_format": "輸出一行 `n` 個整數。第 `i` 個整數是所有操作完成後，位置 `i` 的骰子頂面點數。相鄰整數以一個空白分隔。",
    "constraints_text": "1≤ n≤20\n1≤ m≤100\n所有輸入都是整數。",
    "samples": [
      {
        "input": "1 2\n1 -2\n1 -1\n",
        "output": "3\n",
        "explanation": "骰子先向右滾，方向變成上面 5、下面 2、前面 4、後面 3、右面 1、左面 6。接著向前滾，新上面是原本的後面，所以最後頂面是 3。"
      },
      {
        "input": "3 3\n2 -1\n3 -2\n3 1\n",
        "output": "5 3 1\n",
        "explanation": "位置 2 的骰子向前滾後，頂面是 3；位置 3 的骰子向右滾後，頂面是 5。最後交換位置 3 與位置 1 的兩顆骰子，因此三個位置的頂面依序為 5,3,1。"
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
    "statement_md": "一個 `R` 列、`C` 行的方格平面上分布著若干城市。第 `r` 列、第 `c` 行的位置記為 `(r,c)`；若該位置是城市，便有一個非負整數表示城市目前的人口，否則以 `-1` 表示。\n兩座城市只有在共用一條邊時才相鄰，也就是只考慮上、下、左、右四個方向；斜對角不算相鄰。\n每天的遷移規則如下：\n假設某座城市在這一天開始時有 `p` 人，令 `q=⌊ p/k⌋`。\n這座城市會向它的每一座相鄰城市各遷出 `q` 人。若某個方向超出平面，或相鄰位置是 `-1`，該方向不發生遷移，也不會扣除人口。\n所有城市都使用這一天開始時的人口計算遷移量，所有遷移視為同時發生。同一天中稍早收到的人，不能立刻再次遷出。\n請模擬 `m` 天，並找出第 `m` 天遷移完成後，人口最少與最多的城市人口。\n下圖以第一筆範例說明一天的變化。箭頭上的數字表示該方向遷移的人數；叉號格不是城市。\n例如左上角城市一天開始時有 `10` 人，所以向右、向下各遷出 `⌊10/4⌋=2` 人；同時，它從下方城市收到 `⌊5/4⌋=1` 人，因此隔天人口為 `10-2-2+1=7`。",
    "input_format": "第一行包含四個正整數 `R,C,k,m`。\n接下來有 `R` 行，每行包含 `C` 個整數。第 `r` 行第 `c` 個整數為 `a_{r,c}`：\n`a_{r,c}=-1` 表示該位置不是城市。\n`a_{r,c}≥0` 表示該城市在第 `1` 天遷移開始前的人口。",
    "output_format": "第一行輸出 `m` 天後，人口最少的城市人口。\n第二行輸出 `m` 天後，人口最多的城市人口。",
    "constraints_text": "1≤ R,C,m≤50\n4≤ k≤50\n-1≤ a_{r,c}≤100\n平面上至少有一座城市。\n所有輸入都是整數。",
    "samples": [
      {
        "input": "2 3 4 1\n10 2 -1\n5 -1 2\n",
        "output": "2\n7\n",
        "explanation": "一天後，四座城市的人口分別為 7,4,6,2。因此最少人口為 2，最多人口為 7。"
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
    "statement_md": "有 `n` 台伺服器，編號為 `0` 到 `n-1`；另有 `m` 座城市，編號為\n`0` 到 `m-1`。\n伺服器 `i` 必須傳送資料到每一座城市。已知 `Q[i][j]` 表示伺服器 `i`\n要傳送到城市 `j` 的流量。\n工程師提出了 `k` 個伺服器配置方案。每個方案包含\n`c_0,c_1,…,c_{n-1},`\n其中 `c_i` 表示伺服器 `i` 放在城市 `c_i`。伺服器放置的城市就是資料傳輸\n的起點，資料要送達的城市則是終點。\n對一個方案計算費用時，必須先把起點城市與終點城市都相同的流量加總。\n也就是說，從城市 `u` 傳到城市 `v` 的總流量為\n`F[u][v]=Σ_{i:c_i=u}Q[i][v].`\n不同起點的流量不能合併。得到 `F[u][v]` 後，再依下列規則計算這一批流量\n的費用：\n若 `u=v`，每單位流量費用為 `1`，因此費用是 `F[u][v]`。\n若 `u≠ v` 且 `F[u][v]≤1000`，每單位流量費用為 `3`。\n若 `u≠ v` 且 `F[u][v]>1000`，前 `1000` 單位每單位仍為 `3`，\n只有超過 `1000` 的部分每單位為 `2`。此時費用為\n`3000+2(F[u][v]-1000).`\n一個方案的總費用，是所有城市對 `(u,v)` 的費用總和。請找出 `k` 個方案\n之中的最低總費用。",
    "input_format": "第一行包含三個整數 `n,m,k`。\n接下來 `n` 行，每行包含 `m` 個整數。第 `i` 行的第 `j` 個整數是\n`Q[i][j]`。\n再接下來 `k` 行，每行包含 `n` 個整數\n`c_0,c_1,…,c_{n-1}`，表示一個配置方案。",
    "output_format": "輸出一個整數，表示所有方案中的最低總費用。",
    "constraints_text": "1≤ n,m,k≤50\n0≤ Q[i][j]≤1000\n0≤ c_i<m\n所有輸入都是整數。",
    "samples": [
      {
        "input": "2 3 3\n30 23 23\n5 25 3\n0 0\n0 1\n0 2\n",
        "output": "217\n",
        "explanation": "三個方案的總費用依序為 257、217、261，因此答案是 217。\n以第二個方案 (0,1) 為例，伺服器 0 在城市 0，伺服器 1 在城市\n1。六筆傳輸的費用為\n30+3·23+3·23+3·5+25+3·3=217."
      },
      {
        "input": "3 4 5\n500 400 800 200\n500 400 100 600\n450 420 800 790\n0 0 0\n0 1 2\n0 2 2\n2 1 2\n1 1 1\n",
        "output": "13470\n",
        "explanation": "3 個城市、4 台伺服器、5 種配置方案分別套用計費公式，最小總費用為 13470。"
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
    "statement_md": "有一個 `n× m` 的棋盤，列編號為 `0` 到 `n-1`，行編號為 `0` 到\n`m-1`。棋盤上一開始有 `k` 隻魔王。\n第 `i` 隻魔王的起點是 `(r_i,c_i)`，固定移動向量是 `(s_i,t_i)`。若它\n目前位於 `(x,y)`，移動後會到達\n`(x+s_i,\\ y+t_i).`\n每一回合都依照以下順序進行：\n所有仍在棋盤上的魔王，同時在自己目前所在的格子放下一顆炸彈。\n所有仍在棋盤上的魔王，同時依各自的移動向量移動一次。\n移動後超出棋盤範圍的魔王立刻消失。\n其餘魔王中，凡是移動到已有炸彈的格子，都會引爆該格的炸彈。該格\n的所有魔王和所有炸彈同時消失。\n第 `4` 步是同時判定的。例如，若兩隻魔王在同一回合移動到同一個\n有炸彈的格子，兩隻都會消失；不能因為先處理其中一隻並清除炸彈，就讓\n另一隻存活。同一格即使有多顆炸彈，答案仍只把這格算作一個有炸彈的\n格子。\n每隻魔王的四元組 `(r_i,c_i,s_i,t_i)` 互不相同。遊戲持續進行，直到\n棋盤上沒有任何魔王為止。請計算此時還有多少個格子放有至少一顆炸彈。",
    "input_format": "第一行包含三個整數 `n,m,k`。\n接下來 `k` 行，第 `i` 行包含四個整數\n`r_i,c_i,s_i,t_i`，表示第 `i` 隻魔王的起點與固定移動向量。",
    "output_format": "輸出一個整數，表示所有魔王消失後，仍放有至少一顆炸彈的格子數。",
    "constraints_text": "1≤ n,m≤100\n1≤ k≤500\n0≤ r_i<n\n0≤ c_i<m\n-100≤ s_i,t_i≤100\n所有 (r_i,c_i,s_i,t_i) 互不相同。\n所有輸入都是整數。",
    "samples": [
      {
        "input": "1 6 3\n0 0 0 0\n0 2 0 -1\n0 4 0 2\n",
        "output": "4\n",
        "explanation": "第一隻魔王第一回合在位置 0 放下炸彈後沒有移動，因此踩到自己剛放的\n炸彈，魔王和該炸彈一起消失。\n第二隻魔王依序在位置 2,1,0 放下炸彈，接著移出棋盤；第三隻魔王在\n位置 4 放下炸彈後便移出棋盤。因此最後位置 0,1,2,4 共四格有炸彈。"
      },
      {
        "input": "5 5 2\n0 0 3 2\n0 0 2 3\n",
        "output": "3\n",
        "explanation": "第一回合，兩隻魔王都在 (0,0) 放炸彈，再分別移到 (3,2) 與\n(2,3)。第二回合，它們在這兩格放炸彈後都移出棋盤。\n最後有炸彈的格子是 (0,0)、(3,2)、(2,3)，共三格。雖然第一回合\n在 (0,0) 放了兩顆炸彈，這個位置仍只算一格。"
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
    "statement_md": "你是遊樂園展場的管理員。展場可以視為一個 `m× n` 的方格，列編號\n為 `0` 到 `m-1`，行編號為 `0` 到 `n-1`。你可以在格子中放置木樁，\n並用水平或垂直的線安排參觀動線。\n共有兩種操作：\nr c 0：在 `(r,c)` 加入一根木樁。該格保證原本沒有木樁，但可能有\n線經過。若有線經過，先拆掉經過該格的線，再放入木樁。接著分別向\n上、下、左、右尋找該方向最近的木樁；若某方向找得到，就用線連接\n新木樁與該木樁之間的所有格子。\nr c 1：移除 `(r,c)` 的木樁。該格保證原本有木樁。木樁在上、下、\n左、右四個方向連出的線段也一併拆除。\n移除木樁後，不會自動把它兩側的木樁重新連起來。\n水平線與垂直線可以在同一格交叉。拆除其中一個方向的線時，另一個方向\n的線仍要保留。一格只要有木樁或至少一個方向的線，就占據一格面積；\n交叉線也只算一格。\n一開始展場中沒有木樁或線。給定 `h` 次操作，請求出：\n整個操作過程中，曾出現的最大占用面積。\n完成全部操作後的占用面積。",
    "input_format": "第一行包含三個整數 `m,n,h`，表示展場大小與操作次數。\n接下來 `h` 行，每行包含三個整數 `r,c,t`，表示在 `(r,c)` 執行類型\n`t` 的操作。",
    "output_format": "輸出兩行：\n第一行輸出操作過程中曾出現的最大占用面積。\n第二行輸出完成全部操作後的占用面積。",
    "constraints_text": "1≤ m,n≤100\n1≤ h≤200\n0≤ r<m\n0≤ c<n\nt∈{0,1}\n若 t=0，則 (r,c) 原本沒有木樁。\n若 t=1，則 (r,c) 原本有木樁。\n所有輸入都是整數。",
    "samples": [
      {
        "input": "3 5 6\n0 0 0\n0 2 0\n2 2 0\n2 0 0\n2 4 0\n2 2 1\n",
        "output": "10\n6\n",
        "explanation": "下圖中，橘色圓點表示木樁，藍線表示動線，灰色格線表示展場格子。請先\n由左至右閱讀上排，再依箭頭往下，最後由右至左閱讀下排；六個小圖依序\n對應六次操作。\n每次操作後的占用面積依序為 1,3,5,8,10,6。第五次操作後面積達到\n最大值 10。最後移除 (2,2) 的木樁時，與它相連的上、左、右三段線\n都被拆除；(2,0) 與 (2,4) 不會自動重接，因此最後面積為 6。"
      },
      {
        "input": "5 5 7\n2 2 0\n2 4 0\n4 4 0\n4 0 0\n0 3 0\n4 3 0\n4 3 1\n",
        "output": "12\n7\n",
        "explanation": "下圖使用相同符號與閱讀方式。七個小圖依序對應七次操作。\n每次操作後的占用面積依序為 1,3,5,9,10,12,7。第六次操作把木樁\n加入原本有水平線的 (4,3)，並向上連到 (0,3)。新增的垂直線在\n(2,3) 與既有水平線交叉，但該格只計算一次，所以面積為 12。\n最後移除 (4,3) 時，只拆除與這根木樁相連的線；(2,2) 到 (2,4)\n的水平線，以及 (2,4) 到 (4,4) 的垂直線仍保留，因此最後面積為\n7。"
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
    "statement_md": "有 `n` 位選手參加一場反覆進行多輪比賽的競賽。選手編號為 `1` 到 `n`，\n選手 `i` 的戰力為 `S_i`，應變力為 `T_i`。這兩項能力會在每場比賽後\n改變。\n第一輪開始前，選手依序排成\n`idx_1,idx_2,…,idx_n`。每一輪從隊列前端開始，依序將相鄰的兩位\n選手配成一組進行比賽。若該輪人數為奇數，最後一位沒有對手的選手直接\n晉級下一輪；他的戰力與應變力在這一輪都不改變。\n考慮一場比賽。比賽前，排在前面的選手戰力為 `a`、應變力為 `b`，\n排在後面的選手戰力為 `c`、應變力為 `d`：\n若 `ab≥ cd`，前面的選手獲勝。比賽後四項能力變為：\n`a+⌊(cd/2b)⌋,\nb+⌊(cd/2a)⌋,\nc+⌊(c/2)⌋,\nd+⌊(d/2)⌋.`\n若 `ab<cd`，後面的選手獲勝。比賽後四項能力變為：\n`a+⌊(a/2)⌋,\nb+⌊(b/2)⌋,\nc+⌊(ab/2d)⌋,\nd+⌊(ab/2c)⌋.`\n上式中的 `a,b,c,d` 都是這場比賽開始前的數值；四個新值必須由舊值\n計算。所有除法都直接捨去小數部分。\n每輪全部比賽結束後，依照下列規則排出下一輪的隊列：\n先放入本輪所有勝者，保持他們在本輪隊列中的相對順序；\n輪空者也放在勝者隊列的最後；\n再放入本輪所有尚未淘汰的敗者，保持敗者的相對順序。\n每位選手的累積失敗次數起初都是 `0`。一位選手累積第 `m` 次失敗時立即\n淘汰，不會進入下一輪。競賽持續到隊列只剩一位選手；請輸出他的編號。",
    "input_format": "第一行有兩個正整數 `n`、`m`，分別代表選手人數與淘汰所需的失敗次數。\n第二行有 `n` 個正整數 `S_1,S_2,…,S_n`，代表各選手的初始戰力。\n第三行有 `n` 個正整數 `T_1,T_2,…,T_n`，代表各選手的初始應變力。\n第四行有 `n` 個互不相同的整數\n`idx_1,idx_2,…,idx_n`，代表第一輪的選手順序；它們是 `1` 到 `n`\n的一個排列。",
    "output_format": "輸出最後勝利者的編號。",
    "constraints_text": "2≤ n≤1000\n1≤ m≤5\n1≤ S_i,T_i≤100\n計算過程中任兩項能力相乘的結果可能超過 2^{32}，但保證不超過\n2^{60}。",
    "samples": [
      {
        "input": "4 1\n4 2 5 3\n2 5 1 5\n1 2 3 4\n",
        "output": "4\n",
        "explanation": "第一輪的兩場比賽分別由選手 2 與選手 4 獲勝。因為 m=1，兩位\n敗者立刻淘汰，下一輪隊列是 [2,4]。第二輪由選手 4 獲勝，因此答案\n是 4。"
      },
      {
        "input": "4 5\n4 1 5 3\n6 5 1 6\n4 1 3 2\n",
        "output": "1\n",
        "explanation": "第一輪由選手 4 與選手 1 獲勝，選手 3 與選手 2 都只累積一敗，\n尚未淘汰，因此下一輪隊列是 [4,1,3,2]。依相同規則繼續模擬，最後\n留下選手 1。"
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
    "statement_md": "小虎對資訊隱藏很有興趣，他設計了一個編碼方式將一個字串中的字元順序調換，產生一個和原字串不相同的字串，藉以隱藏原本的資訊。首先，小虎定義了一個轉換操作 `t = f(s, e)`，即根據 `s` 與 `e` 計算出另一個字串 `t`，其中 `s` 是一個由大寫英文字母組成的字串，`e` 是一個 `0/1` 字串（由 `0` 與 `1` 組成），兩者長度均為 `n`。轉換方式有兩大步驟：\n若 `e` 中的 `1` 的個數為奇數，則將 `s` 平分成兩半，然後將前半段與後半段交換，若 `s` 的長度為奇數，則正中間的字元不變。若 `e` 中的 `1` 的個數為偶數，則 `s` 不改變。\n從 `i = 0` 到 `n - 1`，依序根據 `e` 的第 `i` 個字元 `e[i]` 與 `s` 來決定 `t` 的第 `i` 個字元 `t[i]`：若 `e[i] = 0`，則取出 `s` 的第一個字元給 `t[i]`，並刪除 `s` 的第一個字元；若 `e[i] = 1`，則取出 `s` 的最後一個字元給 `t[i]`，並刪除 `s` 的最後一個字元。\n以 `s = BCAAD` 與 `e = 10110` 為例，因為 `e` 中有 `3` 個 `1`，所以第一步將 `s` 的前半段 `BC` 與後半段 `AD` 交換，`s` 變成 `ADABC`。第二步驟共有 `5` 次操作，詳細如下表，每次操作參考的字元 `e[i]` 以及操作後的 `s` 與 `t` 記錄於表的第 `i` 個直欄。\ni\n- 0\n- 1\n- 2\n- 3\n- 4\ne[i]\n- 1\n- 0\n- 1\n- 1\n- 0\ns\n- ADAB\n- DAB\n- DA\n- D\n- 空\nt\n- C\n- CA\n- CAB\n- CABA\n- CABAD\n小虎選定了 `m` 個 `0/1` 字串（`e_0, e_1, …, e_{m-1}`）做為編碼表，針對原始字串 `s_0` 的編碼方式為進行上述的轉換 `m` 次，第 `j` 次轉換的結果為 `s_j = f(s_{j-1}, e_{j-1})`，最後得到的 `s_m` 就是編碼結果。\n請寫一支程式，幫助小虎進行訊息的解碼，意即針對一個轉換後的字串，參考小虎的編碼表，計算出原始字串。",
    "input_format": "輸入的第一行有 `2` 個不超過 `100` 的正整數 `m` 與 `n`，分別為編碼表中 `0/1` 字串的個數以及每個 `0/1` 字串的長度。接下來 `m` 行，依序是 `e_0, e_1, …, e_{m-1}`。最後一行是一個長度為 `n` 的字串，表示小虎收到的訊息，該字串由英文大寫字母組成。",
    "output_format": "一個字串，為編碼前的原始字串。",
    "constraints_text": "1 <= m, n <= 100",
    "samples": [
      {
        "input": "1 5\n10110\nCABAD\n",
        "output": "BCAAD\n",
        "explanation": "此為題目中所述之範例。"
      },
      {
        "input": "3 6\n111110\n101101\n000000\nRETYWQ\n",
        "output": "QWERTY\n",
        "explanation": "e_2 = 000000 有 0 個 1，可知 s_2 轉換為 s_3 的過程中不做前後半對調，且由左而右依序取字母後可得 s_3 = RETYWQ，故 s_2 = RETYWQ。e_1 = 101101 有 4 個 1，故 s_1 轉換為 s_2 的過程中不需前後半對調，直接進行轉換的第二步驟可得 s_2，故 s_1 = EWQYTR。e_0 = 111110 有 5 個 1，故 s_0 轉換為 s_1 的過程中需要前後半對調，對調後的結果再由右而左取字母得到 s_1，故原始字串 s_0 = QWERTY。\n評分說明\n輸入包含若干筆測試資料，每一筆測試資料的執行時間限制均為 1 秒，依正確通過測資筆數給分。其中：\n第 1 子題組 60 分：m = 1。\n第 2 子題組 40 分：無額外限制。"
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
    "statement_md": "運貨站有一個 `R` 列、`C` 行的長方形倉庫。列座標由上到下是\n`0` 到 `R-1`，行座標由左到右是 `0` 到 `C-1`。一開始每一格都是\n空的。\n運貨站依序收到 `n` 件貨物。每件貨物由數個正方形方格組成，形狀分為\nA、B、C、D、E 五種。下圖由左到右依序是 A、B、C、D、E；所有貨物的\n方向固定，放入時不能旋轉或翻面。\n若以 # 表示貨物佔用的方格、. 表示其外接矩形內沒有方格的位置，\n五種形狀也可完整寫成：\nA    B      C     D     E\n#    ###    ##    ..#   .#\n#           ##    ###   ##\n#                       ##\n#\n第 `i` 件貨物的種類是 `t_i`，其頂端和倉庫頂端之間相隔 `y_i` 列，\n因此貨物最上方的方格位於第 `y_i` 列。貨物的垂直位置在移動過程中\n保持不變。\n貨物會先從倉庫右側嘗試完全進入倉庫，再沿水平方向逐格向左推：\n先嘗試把整件貨物放在「剛好完全進入倉庫」的最右位置。\n如果這個位置超出倉庫或和已放入的貨物重疊，這件貨物無法進入，\n會被丟棄。\n否則，只要再向左一格仍不會超出倉庫或碰到其他貨物，就繼續向左。\n當下一步無法移動時，貨物固定在目前位置。\n貨物不能穿過其他貨物，也不能繞到障礙物左側的空洞。下圖示意一件\nB 類貨物，最上方位於距離倉庫頂端兩列的位置，並由右向左推入。\n如果一件貨物被丟棄，倉庫狀態不會改變。請依輸入順序處理所有貨物，\n輸出最後倉庫內的空格數，以及被丟棄的貨物數。",
    "input_format": "第一行有三個整數 `R`、`C`、`n`，代表倉庫列數、行數與貨物數。\n接下來 `n` 行，每行有一個大寫英文字母 `t_i` 與一個整數 `y_i`，\n代表第 `i` 件貨物的種類與其最上方列座標。",
    "output_format": "輸出一行兩個以空格分隔的整數，依序為：\n剩餘空格數 被丟棄貨物數",
    "constraints_text": "1≤ R≤30\n1≤ C≤50\n1≤ n≤200\nt_i 是 A、B、C、D、E 其中之一\n0≤ y_i\n保證貨物不會超出倉庫底部，也就是\ny_i+height(t_i)≤ R\n各形狀高度如下：\n類型\nA\nB\nC\nD\nE\n- 高度\n- 4\n- 1\n- 2\n- 2\n- 3",
    "samples": [
      {
        "input": "5 4 6\nB 0\nB 3\nB 1\nB 3\nB 1\nB 2\n",
        "output": "8 2\n",
        "explanation": "每件 B 類貨物都由三個水平相鄰方格組成。\nB 0 放在第 0 列的第 0～2 行。\nB 3 放在第 3 列的第 0～2 行。\nB 1 放在第 1 列的第 0～2 行。\n第二件 B 3 需要再佔三格，但倉庫寬度只有 4，因此被丟棄。\n第二件 B 1 同樣被丟棄。\nB 2 放在第 2 列的第 0～2 行。\n最後的倉庫如下，# 是貨物、. 是空格：\n###.\n###.\n###.\n###.\n....\n共有 8 個空格、2 件貨物被丟棄。"
      },
      {
        "input": "5 6 6\nC 1\nA 1\nE 0\nE 0\nB 0\nA 0\n",
        "output": "13 2\n",
        "explanation": "下方動圖依序模擬六件貨物。碰撞符號表示貨物無法完整進入倉庫，\n隨後被丟棄。\nC 1 佔用第 1～2 列、第 0～1 行。\nA 1 向左推到不能移動，佔用第 1～4 列的第 2 行。\n第一件 E 0 被下方既有貨物擋住，停止後佔用\n(0,4)、(1,3)、(1,4)、(2,3)、(2,4)。\n第二件 E 0 無法完全進入倉庫，因此被丟棄。\nB 0 在入口位置會碰到 (0,4)，無法穿到左側空洞，因此被丟棄。\nA 0 可以放入第 0～3 列的第 5 行。\n最後的倉庫如下：\n....##\n######\n######\n..#..#\n..#...\n共放入 4+4+5+4=17 格貨物，所以剩下 5×6-17=13 格空間；\n共有 2 件貨物被丟棄。"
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
    "statement_md": "給定一個長度為 `K`、只包含小寫英文字母的字串 `S`。造字程式會依照一個 `1` 到 `K` 的排列 `P_1,P_2,…,P_K`，重新排列字串中的字元。\n一次操作中，舊字串第 `i` 個位置的字元會被複製到新字串第 `P_i` 個位置。也就是：\n`新字串[P_i]=舊字串[i]   (1≤ i≤ K)`\n因為 `P` 是 `1` 到 `K` 的排列，所以新字串的每個位置恰好會收到一個字元。操作完成後，新字串會成為下一次操作的舊字串。\n下圖以 abac 和排列 `(4,1,3,2)` 示意位置的搬移。舊字串的第 `1,2,3,4` 個字元分別移到新字串的第 `4,1,3,2` 個位置，因此得到 bcaa。\n程式會依序執行 `Q` 次操作，每次都有一個新的排列。給定整數 `R`，請對新字串的前 `R` 個位置分別輸出一行：第 `j` 行由第 `1` 次到第 `Q` 次操作後，新字串第 `j` 個位置的字元依序串接而成。",
    "input_format": "第一行包含三個整數 `K,Q,R`。\n第二行包含一個長度為 `K` 的小寫英文字串 `S`。\n接下來 `Q` 行，每行包含 `K` 個整數 `P_1,P_2,…,P_K`，表示該次操作使用的排列。",
    "output_format": "輸出 `R` 行。\n第 `j` 行包含一個長度為 `Q` 的字串，依序表示每次操作完成後，新字串第 `j` 個位置的字元。",
    "constraints_text": "1≤ R≤ K≤ 20\n1≤ Q≤ 20\nS 只包含小寫英文字母。\n每次操作的 P_1,P_2,…,P_K 都是 1 到 K 的排列。",
    "samples": [
      {
        "input": "5 4 1\nabcde\n2 1 3 5 4\n5 1 2 4 3\n4 1 2 3 5\n3 1 4 5 2\n",
        "output": "bacd\n",
        "explanation": "四次操作後的字串依序為 baced、acdeb、cdeab、dbcea。因為 R=1，只需記錄每次操作後的第 1 個字元，依序得到 b、a、c、d，所以輸出 bacd。"
      },
      {
        "input": "4 3 4\nabac\n4 1 3 2\n1 2 3 4\n2 3 4 1\n",
        "output": "bba\nccb\naac\naaa\n",
        "explanation": "三次操作後的字串依序為 bcaa、bcaa、abca。由上到下逐一查看四個位置在三次操作後的字元，就得到四行輸出 bba、ccb、aac、aaa。"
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
    "statement_md": "考慮一個二維正整數陣列 `A`，有 `n` 列（row）及 `m` 行（column）。陣列 `A` 中第 `i` 列第 `j` 行的元素 `A[i][j]`。兩個元素 `A[i][j]` 與 `A[s][t]` 的距離定為 `|i - s| + |j - t|`，也就是列註標差的絕對值加上與行註標差的絕對值。\n對於一個元素 `A[i][j] = x`，若與其距離不超過 `x` 的元素總和（包含 `A[i][j]`）除以 `10` 的餘數與 `x` 除以 `10` 的餘數相同，則我們稱 `(i, j)` 為一特殊位置；注意，在計算此總和時，超出陣列範圍的元素不予計算。今給定一陣列，你的任務要找出陣列 `A` 中特殊位置的總數以及每個特殊位置；一個位置以兩個數字表示，分別代表其列註標與行註標。\n舉例來說，考慮下列陣列 `A`：\n其中 `A[0][0] = 1`，與其距離 `1` 以內的只有三個元素：其本身、右方的 `3` 與下方的 `1`，其總和為 `1 + 3 + 1 = 5`，其除以 `10` 的餘數與 `A[0][0]` 除以 `10` 的餘數不同，故 `(0, 0)` 並非一特殊位置。而 `A[2][3] = 2`，與其距離 `2` 以內有 `13` 個元素，如圖中陰影處所示，其元素總和為 32，除以 `10` 的餘數為 `2`，與 `A[2][3]` 除以 `10` 的餘數相同，故 `(2, 3)` 為一特殊位置。此例之特殊位置共有 `4` 個，分別為 `(0, 2)`、`(1, 3)`、`(2, 3)` 以及 `(3, 3)`。",
    "input_format": "輸入第一行有兩個正整數 `n` 與 `m`，`1 ≤ n, m ≤ 50`，代表陣列的列數與行數。接下去有 `n` 行，每行有 `m` 個整數，表示陣列的內容，其順序為由上而下，由左至右。同一行的兩數字之間以一個空白間隔。陣列內的數字均為小於 `10` 的正整數。",
    "output_format": "第一行是一個整數 `k`，表示所求之特殊位置總數。接下來 `k` 行，每行有兩個整數，依序表示一個特殊位置的列註標與行註標。輸出時，列註標較小的特殊位置先輸出，若兩個特殊位置的列註標相同，則先輸出行註標較小者。",
    "constraints_text": "1 <= n, m <= 50；1 <= A[i][j] <= 9",
    "samples": [
      {
        "input": "1 5\n3 1 4 5 1\n",
        "output": "2\n0 0\n0 2\n",
        "explanation": "1×5 陣列 3 1 4 5 1：(0,0) 值 3，曼哈頓距離 ≤ 3 總和 3+1+4+5=13、13 mod 10 = 3（符合）；(0,2) 值 4，距離 ≤ 4 總和 14、14 mod 10 = 4（符合）。共 2 個。"
      },
      {
        "input": "5 6\n1 3 4 1 3 1\n1 1 4 1 3 1\n1 1 3 2 5 3\n4 3 3 1 4 1\n5 2 1 1 1 1\n",
        "output": "4\n0 2\n1 3\n2 3\n3 3\n",
        "explanation": "5×6 陣列中依序檢查每一格周圍曼哈頓距離 ≤ x 的元素總和是否 ≡ x (mod 10)，符合的共有 4 格：(0,2)、(1,3)、(2,3)、(3,3)。"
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
    "statement_md": "有一個 `n` 列、`m` 欄的表格，每個格子上都放著一張具有整數數值的\n卡牌。每一個在表格中出現的數值都恰好出現兩次。\n若兩張數值同為 `x` 的卡牌位於同一列或同一欄，而且它們之間沒有任何\n尚未移除的卡牌，你就可以移除這兩張卡牌，並獲得 `x` 分。移除後的格子\n會變成空格；空格不會阻擋其他卡牌。\n你可以重複進行以上操作，也可以自行選擇每次要移除的牌對。請求出最多\n可以獲得多少分。",
    "input_format": "第一列包含兩個整數 `n`、`m`，分別表示表格的列數與欄數。\n接下來 `n` 列，每列包含 `m` 個整數，表示表格中的卡牌數值。",
    "output_format": "輸出一個整數，表示可以獲得的最大總分。",
    "constraints_text": "1≤ n≤20\n1≤ m≤40\n每張卡牌的數值介於 0 到 1000 之間\n每一個出現的數值都恰好出現兩次\nnm 為偶數",
    "samples": [
      {
        "input": "1 8\n0 2 3 3 0 2 5 5\n",
        "output": "8\n",
        "explanation": "數值為 3 與 5 的兩組卡牌都可以移除，因此最多得到 3+5=8 分。"
      },
      {
        "input": "3 6\n0 2 3 8 0 2\n1 1 4 4 5 7\n5 6 3 8 6 7\n",
        "output": "29\n",
        "explanation": "可以依序移除數值為 1、4、7、3、8、6 的牌對，總分為\n1+4+7+3+8+6=29。"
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
    "statement_md": "蜜蜂 Bob 位在一個大小為 `m × n` 的蜂巢中。蜂巢的每一格都寫著一個大寫或小寫英文字母。\nBob 一開始位於蜂巢的左下角。以輸入中的列由上到下、欄由左到右來看，六種移動方向如下：\n方向編號\n移動方式\n- `0`\n- 右上（上一列、同一欄）\n- `1`\n- 右（同一列、下一欄）\n- `2`\n- 右下（下一列、下一欄）\n- `3`\n- 左下（下一列、同一欄）\n- `4`\n- 左（同一列、上一欄）\n- `5`\n- 左上（上一列、上一欄）\n依序執行每一步移動。如果該步會使 Bob 離開蜂巢，Bob 會留在原地，但這一步仍算執行完成。\n請輸出 Bob 每一步執行後所在格子的字母所組成的字串，以及這些字母中共有多少種不同字元。大寫與小寫字母視為不同字元。",
    "input_format": "第一行包含三個整數 `m`、`n`、`k`，分別表示蜂巢的列數、欄數，以及移動步數。\n接下來 `m` 行，每行包含一個長度為 `n` 的字串，表示蜂巢由上到下的各列。\n最後一行包含 `k` 個整數 `d_1,d_2,…,d_k`，表示 Bob 依序移動的方向。",
    "output_format": "輸出兩行：\n第一行輸出一個長度為 `k` 的字串，依序記錄 Bob 每一步執行後所在格子的字母。\n第二行輸出一個整數，表示第一行字串中不同字元的種類數。",
    "constraints_text": "1 ≤ m,n ≤ 20\n1 ≤ k ≤ 100\n蜂巢中的每個字元都是大寫或小寫英文字母。\n0 ≤ d_i ≤ 5",
    "samples": [
      {
        "input": "2 4 5\nTyuI\nABaB\n0 1 2 3 0\n",
        "output": "Tyaau\n4\n",
        "explanation": "圖中的 S 是起點，數字表示完成該步後 Bob 所在的位置；× 表示該步撞牆並留在原地。"
      },
      {
        "input": "4 6 11\nrMmnis\nLRveEX\nZexDoc\nHAdbHA\n0 1 5 1 1 0 3 0 0 1 0\n",
        "output": "ZeLRvmvmmnn\n7\n",
        "explanation": "Bob 在第 9 步與第 11 步撞到上方牆壁，所以分別留在字母 m 與 n。"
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
    "statement_md": "有一張由 `H` 列、`W` 欄組成的電子畫布。畫布上的每一格起初都是\n`0`，表示尚未填入任何顏色。\n接下來會進行 `N` 次畫筆操作。一次操作會讓畫筆停在座標 `(r,c)`\n`t` 秒，並把所有與 `(r,c)` 的曼哈頓距離不超過 `t` 的格子加上顏色值\n`x`。也就是說，格子 `(i,j)` 會在\n`|i-r|+|j-c|≤ t`\n時受到這次操作影響。\n如果同一格受到多次操作，所有顏色值都要累加。請輸出完成全部操作後的\n畫布。",
    "input_format": "第一行包含三個正整數 `H,W,N`，依序表示畫布的列數、欄數與畫筆操作\n次數。\n接下來 `N` 行，每行包含四個整數 `r,c,t,x`，表示一次畫筆操作。\n畫布的列與欄皆從 `0` 開始編號。",
    "output_format": "輸出 `H` 行，每行包含 `W` 個以空白分隔的整數，表示完成全部操作後的\n畫布。",
    "constraints_text": "1≤ H,W≤20\n1≤ N≤100\n0≤ r<H\n0≤ c<W\n0≤ t≤20\n1≤ x≤10",
    "samples": [
      {
        "input": "1 20 3\n0 13 5 7\n0 6 4 4\n0 13 12 6\n",
        "output": "0 6 10 10 10 10 10 10 17 17 17 13 13 13 13 13 13 13 13 6\n",
        "explanation": "1×20 畫布依序套用 3 次筆刷（皆以曼哈頓距離 ≤ t 著色並累加顏料值），得到輸出序列。"
      },
      {
        "input": "6 7 3\n3 2 2 1\n1 6 1 2\n1 3 2 5\n",
        "output": "0 0 5 5 5 0 2\n0 5 6 5 5 7 2\n0 1 6 6 5 0 2\n1 1 1 6 1 0 0\n0 1 1 1 0 0 0\n0 0 1 0 0 0 0\n",
        "explanation": "6×7 畫布分別在 (3,2)、t=2、c=1；(1,6)、t=1、c=2；(1,3)、t=2、c=5 累加顏色值後輸出 6×7 結果。"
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
