import type { SeedQuestionInput } from "./q-control-flow";

export const SEED_MOCK_QUESTIONS_SORTING: SeedQuestionInput[] = [
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-21",
    title: "氣泡排序提早終止（swapped 旗標）的執行輪數與交換次數",
    prompt:
      "右側程式實作帶有提早終止旗標 swapped 的氣泡排序。執行後，螢幕上印出的 rounds 與 swaps 分別為何？",
    code: `a = [12, 18, 25, 20, 30]
n = len(a)
rounds = 0
swaps = 0
for i in range(n - 1):
    rounds += 1
    swapped = False
    for j in range(n - 1 - i):
        if a[j] > a[j + 1]:
            a[j], a[j + 1] = a[j + 1], a[j]
            swaps += 1
            swapped = True
    if not swapped:
        break
print(rounds, swaps)`,
    question_type: "trace",
    difficulty: "basic",
    options: [
      {
        key: "A",
        text: "1 1",
        misconception:
          "誤以為第 1 輪完成所有交換後就會直接跳出；實際上第 1 輪 swapped 為 True，必須進第 2 輪確認零交換才會觸發 break。",
      },
      {
        key: "B",
        text: "2 1",
        misconception:
          "完全正確！第 1 輪只交換 25 與 20（swaps=1），第 2 輪全程無交換令 swapped 保持 False 而提早結束（rounds=2）。",
      },
      {
        key: "C",
        text: "4 1",
        misconception:
          "忽略了第 13–14 行的提早終止機制（if not swapped: break），直接用固定的 n - 1 = 4 計算輪數。",
      },
      {
        key: "D",
        text: "2 2",
        misconception:
          "誤以為 20 與前面的 18、12 也會在氣泡排序第 1 輪發生交換；25 > 20 交換後，20 與 18、12 早在 j=0, 1 時比較過了。",
      },
    ],
    correct_option: "B",
    explanation:
      "逐步追蹤氣泡排序：\n- 第 1 輪 (i=0, rounds=1)：只有 j=2 時 a[2]=25 > a[3]=20 交換，陣列變成 [12, 18, 20, 25, 30]（swaps=1, swapped=True）。\n- 第 2 輪 (i=1, rounds=2)：從 j=0..2 比較皆滿足 a[j] <= a[j+1]，swapped 維持 False，因此觸發 break 結束。\n最終印出 2 1。",
    trace_steps: [
      { line: 6, vars: { i: 0, rounds: 1, swaps: 0 }, note: "進入第 1 輪掃描" },
      { line: 10, vars: { j: 2, swaps: 1, a: [12, 18, 20, 25, 30] }, note: "交換 25 與 20，swapped=True" },
      { line: 6, vars: { i: 1, rounds: 2, swaps: 1 }, note: "因上一輪有交換，繼續進入第 2 輪" },
      { line: 14, vars: { rounds: 2, swapped: false, swaps: 1 }, output: "2 1", note: "第 2 輪零交換，提早 break 並印出 2 1" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-22",
    title: "選擇排序執行前兩輪後的陣列狀態與交換次數",
    prompt:
      "右側程式對長度為 5 的串列執行前 2 輪（i = 0, 1）選擇排序，注意僅當 min_idx != i 時才交換並計數。執行後印出的結果為何？",
    code: `a = [34, 15, 22, 9, 18]
swaps = 0
for i in range(2):
    min_idx = i
    for j in range(i + 1, len(a)):
        if a[j] < a[min_idx]:
            min_idx = j
    if min_idx != i:
        a[i], a[min_idx] = a[min_idx], a[i]
        swaps += 1
print(a, swaps)`,
    question_type: "trace",
    difficulty: "basic",
    options: [
      {
        key: "A",
        text: "[9, 15, 22, 34, 18] 1",
        misconception:
          "完全正確！i=0 找到最小 9 與 34 對調（swaps=1）；i=1 時 index 1 的 15 已是剩餘最小，不需交換（swaps 維持 1）。",
      },
      {
        key: "B",
        text: "[9, 15, 22, 34, 18] 2",
        misconception:
          "忽略了第 8 行 if min_idx != i: 的判斷條件，誤把第 2 輪自己跟自己也算成 1 次交換。",
      },
      {
        key: "C",
        text: "[9, 15, 18, 22, 34] 2",
        misconception:
          "誤以為 range(2) 會把整條陣列排完；實際上只執行 i=0, 1，後面的 22、34、18 還沒排序。",
      },
      {
        key: "D",
        text: "[15, 9, 18, 22, 34] 3",
        misconception:
          "混淆了氣泡排序與選擇排序的行為：選擇排序每輪只挑選最小值與 a[i] 互換一次，不會連續相鄰交換。",
      },
    ],
    correct_option: "A",
    explanation:
      "- i = 0：從 index 0..4 找出最小值 9（min_idx=3），與 a[0]=34 交換，得 [9, 15, 22, 34, 18]，swaps=1。\n- i = 1：從 index 1..4 找出最小值 15（min_idx=1），因 min_idx == i 不進 if，陣列與 swaps 都不變。\n印出 [9, 15, 22, 34, 18] 1。",
    trace_steps: [
      { line: 7, vars: { i: 0, min_idx: 3 }, note: "第 1 輪找到全場最小值 a[3]=9" },
      { line: 10, vars: { i: 0, swaps: 1, a: [9, 15, 22, 34, 18] }, note: "交換 a[0] 與 a[3]，swaps 增為 1" },
      { line: 8, vars: { i: 1, min_idx: 1, swaps: 1 }, note: "第 2 輪 a[1]=15 已是剩餘最小，min_idx == 1 不交換" },
      { line: 11, vars: { swaps: 1, a: [9, 15, 22, 34, 18] }, output: "[9, 15, 22, 34, 18] 1", note: "印出前兩輪後陣列與交換次數" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-23",
    title: "合併排序保持「穩定性 (Stability)」的雙指標條件填空",
    prompt:
      "右側程式嘗試依「分數由小到大」合併已排序的左、右兩組紀錄（每個元素為 (分數, 標籤)）。若要求「分數相同時保留原本在左組優先的順序（穩定排序）」，第 5 行 (?) 應填入下列哪一個條件式？",
    code: `L = [(80, "A"), (90, "B")]
R = [(80, "C"), (85, "D")]
res = []
i = j = 0
while i < len(L) and j < len(R):
    if (?):
        res.append(L[i])
        i += 1
    else:
        res.append(R[j])
        j += 1
res.extend(L[i:])
res.extend(R[j:])
print(res)`,
    question_type: "fill",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "L[i][0] < R[j][0]",
        misconception:
          "寫成嚴格小於 < 時，遇到 80 == 80 會走進 else 先取走 R 的 (80, 'C')，破壞原本左組優先的穩定性。",
      },
      {
        key: "B",
        text: "L[i][0] <= R[j][0]",
        misconception:
          "完全正確！使用 <= 讓左半部與右半部同分時優先取出 L[i]，產出 (80, 'A') 在 (80, 'C') 之前，嚴格維持穩定排序。",
      },
      {
        key: "C",
        text: "L[i][0] >= R[j][0]",
        misconception:
          "方向相反，這會先挑走較大的分數（變成遞減且與原始順序錯亂）。",
      },
      {
        key: "D",
        text: "L[i][1] <= R[j][1]",
        misconception:
          "索引 [1] 比到字串標籤而不是索引 [0] 的分數，會造成 85 排在 90 後面完全沒按分數排好。",
      },
    ],
    correct_option: "B",
    explanation:
      "合併排序是否為穩定排序，關鍵就在比較左右兩端前端元素的等號處理：\n- 當 L[i][0] == R[j][0] (= 80) 時，若條件為 L[i][0] <= R[j][0]，會取走原本位置較靠前的 L[i] = (80, 'A')。\n- 之後再取 R[j] = (80, 'C')，輸出 [(80, 'A'), (80, 'C'), (85, 'D'), (90, 'B')]。",
    trace_steps: [
      { line: 6, vars: { i: 0, j: 0, "L[0]": "(80,'A')", "R[0]": "(80,'C')" }, note: "同為 80，<= 成立，優先放入 L[0]" },
      { line: 10, vars: { i: 1, j: 0 }, note: "90 <= 80 不成立，放入 R[0]=(80,'C')" },
      { line: 10, vars: { i: 1, j: 1 }, note: "90 <= 85 不成立，放入 R[1]=(85,'D')" },
      { line: 14, vars: { res: "[(80,'A'),(80,'C'),(85,'D'),(90,'B')]" }, output: "[(80, 'A'), (80, 'C'), (85, 'D'), (90, 'B')]", note: "左組同分元素維持在右組之前" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-24",
    title: "快速排序 Lomuto 分區執行一次後的 pivot 索引與陣列",
    prompt:
      "右側函式取尾端元素當作 pivot 進行一次快速排序分區（Partition）。執行結束後，螢幕會印出什麼？",
    code: `a = [35, 18, 28, 12, 25]
pivot = a[-1]
i = 0
for j in range(len(a) - 1):
    if a[j] <= pivot:
        a[i], a[j] = a[j], a[i]
        i += 1
a[i], a[-1] = a[-1], a[i]
print(i, a)`,
    question_type: "trace",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "2 [18, 12, 25, 35, 28]",
        misconception:
          "完全正確！18 與 12 依序被換到前兩格（i 推到 2），最後把 pivot=25 與 index 2 的 28 對調歸位。",
      },
      {
        key: "B",
        text: "2 [12, 18, 25, 28, 35]",
        misconception:
          "誤以為單次分區就會順便排好左右兩側；Partition 只保證 ≤ pivot 在左、> pivot 在右，不保證兩側內部有序。",
      },
      {
        key: "C",
        text: "1 [18, 25, 28, 12, 35]",
        misconception:
          "漏看了 j=3 的 12 <= 25；12 也會與 a[1]=35 對調並讓 i 推到 2。",
      },
      {
        key: "D",
        text: "2 [18, 12, 25, 28, 35]",
        misconception:
          "搞混最後一步與誰交換：最後是 a[i] (= 35 錯—應注意：j=1 時 18 與 35 對調變 [18, 35, 28, 12, 25]，j=3 時 12 與 a[1]=35 對調變 [18, 12, 28, 35, 25]，因此 a[2] 是 28，換完後是 [18, 12, 25, 35, 28]！)",
      },
    ],
    correct_option: "A",
    explanation:
      "逐輪追蹤 j = 0..3（pivot = 25）：\n- j=0 (35 > 25)：不動，i=0。\n- j=1 (18 <= 25)：a[0] 與 a[1] 對調 → [18, 35, 28, 12, 25]，i=1。\n- j=2 (28 > 25)：不動，i=1。\n- j=3 (12 <= 25)：a[1] 與 a[3] 對調 → [18, 12, 28, 35, 25]，i=2。\n最後第 8 行把 a[2]=28 與 a[-1]=25 對調，得 2 [18, 12, 25, 35, 28]。",
    trace_steps: [
      { line: 6, vars: { j: 1, i: 1, a: [18, 35, 28, 12, 25] }, note: "18 <= 25，與 a[0] 對調並推 i=1" },
      { line: 6, vars: { j: 3, i: 2, a: [18, 12, 28, 35, 25] }, note: "12 <= 25，與 a[1]=35 對調並推 i=2" },
      { line: 8, vars: { i: 2, a: [18, 12, 25, 35, 28] }, note: "將 pivot=25 換到 index 2" },
      { line: 9, vars: { i: 2, a: [18, 12, 25, 35, 28] }, output: "2 [18, 12, 25, 35, 28]", note: "印出 pivot 最終位置 2 與分區後陣列" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-25",
    title: "插入排序遺漏邊界條件造成 Python 負索引越界",
    prompt:
      "某位同學在撰寫插入排序時，忘記在第 5 行加上 j >= 0 的邊界保護，寫成了右側版本。在 Python 3 中執行這段程式會發生什麼結果？",
    code: `a = [20, 10, 15]
for i in range(1, len(a)):
    key = a[i]
    j = i - 1
    while a[j] > key:
        a[j + 1] = a[j]
        j -= 1
    a[j + 1] = key
print(a)`,
    question_type: "debug",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "正常執行完畢，印出 [10, 15, 20]",
        misconception:
          "在 key 比前面所有元素都小時（如 i=1 的 10 < 20），j 會減到 -1 卻沒停止迴圈。",
      },
      {
        key: "B",
        text: "正常結束但結果錯誤，印出 [15, 10, 20]",
        misconception:
          "Python 雖允許負索引 a[-1] 取到尾端，但這題陣列變成 [15, 15, 20] 後 j 仍會繼續減到 -4 而觸發 IndexError。",
      },
      {
        key: "C",
        text: "執行期發生 IndexError（清單索引超出範圍）",
        misconception:
          "完全正確！j 減為 -1 時 Python 會讀到 a[-1] (= 15 > 10) 並繼續左移，一路退到 a[-4] 時超過長度上限拋出 IndexError。",
      },
      {
        key: "D",
        text: "在 j 變成 -1 的那一行立刻發生 IndexError",
        misconception:
          "Python 支援負索引！a[-1]、a[-2]、a[-3] 都是合法存取，所以不會在 -1 就立刻報錯，而是直到 -4 才溢位。",
      },
    ],
    correct_option: "C",
    explanation:
      "Python 負索引陷阱追蹤（i = 1, key = 10）：\n- j = 0：a[0]=20 > 10 → a[1]=20, j=-1，a 成為 [20, 20, 15]。\n- j = -1：檢查 a[-1]=15 > 10 成立！→ a[0]=15, j=-2（[15, 20, 15]）。\n- j = -2：a[-2]=20 > 10 → a[-1]=20, j=-3（[15, 20, 20]）。\n- j = -3：a[-3]=15 > 10 → a[-2]=15, j=-4（[15, 15, 20]）。\n- j = -4：存取 a[-4] 超出長度 3 範圍，拋出 IndexError: list index out of range！\n正解必須補上 while j >= 0 and a[j] > key:。",
    trace_steps: [
      { line: 5, vars: { i: 1, key: 10, j: 0 }, note: "a[0]=20 > 10，將 20 右移後 j 變成 -1" },
      { line: 5, vars: { j: -1, "a[-1]": 15 }, note: "Python 讀負索引 a[-1]=15 > 10 仍進迴圈，持續搬移並往負方向遞減" },
      { line: 5, vars: { j: -4 }, output: "IndexError", note: "j 減到 -4 時存取 a[-4] 發生 IndexError" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-26",
    title: "已排序輸入下插入排序 O(n) 與選擇排序 O(n²) 的比較次數",
    prompt:
      "右側程式對長度 100 的「已升冪排序串列 [0, 1, ..., 99]」分別執行插入排序與選擇排序，並統計各自的數值比較次數 ins_cmp 與 sel_cmp。執行後印出的結果為何？",
    code: `arr = list(range(100))
a = arr[:]
ins_cmp = 0
for i in range(1, len(a)):
    key = a[i]
    j = i - 1
    while j >= 0:
        ins_cmp += 1
        if a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        else:
            break
    a[j + 1] = key

b = arr[:]
sel_cmp = 0
for i in range(len(b) - 1):
    m = i
    for j in range(i + 1, len(b)):
        sel_cmp += 1
        if b[j] < b[m]:
            m = j
    b[i], b[m] = b[m], b[i]
print(ins_cmp, sel_cmp)`,
    question_type: "complexity",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "0 4950",
        misconception:
          "雖然已排序陣列不需要搬移資料（移動 0 次），但每輪仍至少要比較 a[i-1] > key 一次才會觸發 break，因此 ins_cmp 不是 0。",
      },
      {
        key: "B",
        text: "99 4950",
        misconception:
          "完全正確！插入排序每輪只比較 1 次即 break（共 99 次，O(n)）；選擇排序不管資料有無排好，都要掃完右側所有元素（99+98+...+1 = 4950 次，O(n²)）。",
      },
      {
        key: "C",
        text: "99 99",
        misconception:
          "誤以為選擇排序看到比自己大就會提早結束；選擇排序一定要找完整段最小值，無法在已排序時提早跳出。",
      },
      {
        key: "D",
        text: "4950 4950",
        misconception:
          "忽略了插入排序在 a[j] <= key 時會執行 else: break 提早停止內層迴圈。",
      },
    ],
    correct_option: "B",
    explanation:
      "輸入為已排好序的 list(range(100))：\n1. 插入排序：外層 i 從 1 到 99 共 99 輪。每輪先執行 ins_cmp += 1，檢查 a[i-1] > a[i] 為 False 後立刻 break，因此 ins_cmp = 99（最佳時間複雜度 O(n)）。\n2. 選擇排序：外層 i = 0..98，內層固定掃描 (99 + 98 + ... + 1) = 100 * 99 // 2 = 4950 次（最壞與最佳皆為 O(n²)）。",
    trace_steps: [
      { line: 8, vars: { i: 1, ins_cmp: 1 }, note: "i=1 比較 a[0]>a[1] 為 False 即 break" },
      { line: 13, vars: { i: 99, ins_cmp: 99 }, note: "99 輪各只比 1 次，總計 ins_cmp = 99" },
      { line: 21, vars: { sel_cmp: 4950 }, note: "選擇排序內層跑滿 99+98+...+1 = 4950 次" },
      { line: 25, vars: { ins_cmp: 99, sel_cmp: 4950 }, output: "99 4950", note: "印出 99 4950，體現 O(n) vs O(n²) 差距" },
    ],
  },
];
