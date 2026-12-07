import type { SeedQuestionInput } from "./q-control-flow";

export const SEED_MOCK_QUESTIONS_APCS_B: SeedQuestionInput[] = [
  {
    topic_slug: "lists-grid",
    official_ref: "SIM-37",
    title: "ASCII 凱撒密碼尾端字母環狀折返轉換",
    prompt: "執行右側 Python 程式（將大寫字母往後位移 3 格並循環折返）後，螢幕輸出為何？",
    code: `s = "XRAY"
out = ""
for ch in s:
    idx = (ord(ch) - ord("A") + 3) % 26
    out += chr(ord("A") + idx)
print(out)`,
    question_type: "trace",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "[UDB",
        misconception: "忘記 % 26 取餘數折返效果：X(23)+3=26 會被取餘數拉回 0 ('A')，不會變成 ASCII '['。",
      },
      {
        key: "B",
        text: "AUDB",
        misconception:
          "完全正確！X(23)→26%26=0→'A'、R(17)→20→'U'、A(0)→3→'D'、Y(24)→27%26=1→'B'，合成 AUDB。",
      },
      {
        key: "C",
        text: "AVEC",
        misconception: "字母編號換算位移過頭（錯算成 +4 偏移）。",
      },
      {
        key: "D",
        text: "ZUDB",
        misconception: "在 0-based 與 1-based 折返上算錯 1 格，誤把 X(23)+3 折回 Z。",
      },
    ],
    correct_option: "B",
    explanation:
      "將 26 個大寫英文字母對應到 0..25（A=0, R=17, X=23, Y=24）：\n• 'X'：23 + 3 = 26，26 % 26 = 0 → 'A'\n• 'R'：17 + 3 = 20 → 'U'\n• 'A'：0 + 3 = 3 → 'D'\n• 'Y'：24 + 3 = 27，27 % 26 = 1 → 'B'\n輸出 AUDB。",
    trace_steps: [
      { line: 5, vars: { ch: "X", idx: 0, out: "A" }, note: "23 + 3 = 26 → % 26 得 0 → 'A'" },
      { line: 5, vars: { ch: "R", idx: 20, out: "AU" }, note: "17 + 3 = 20 → 'U'" },
      { line: 5, vars: { ch: "A", idx: 3, out: "AUD" }, note: "0 + 3 = 3 → 'D'" },
      { line: 6, vars: { ch: "Y", idx: 1, out: "AUDB" }, output: "AUDB", note: "24 + 3 = 27 → % 26 得 1 → 'B'，印出 AUDB" },
    ],
  },
  {
    topic_slug: "lists-grid",
    official_ref: "SIM-38",
    title: "迴文檢查覆蓋前次結果的反例測試",
    prompt:
      "右側函式 check(s) 想判斷字串 s 是否為「正讀反讀都相同的迴文」，但因寫法有誤，部分非迴文字串也會錯判為 True。傳入哪個測試字串會讓它發生「非迴文卻錯回傳 True」？",
    code: `def check(s):
    ok = True
    n = len(s)
    for i in range(n // 2):
        ok = (s[i] == s[n - 1 - i])
    return ok`,
    question_type: "counterexample",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: '"abba"',
        misconception: '"abba" 本身確實是迴文，回傳 True 是正確的。',
      },
      {
        key: "B",
        text: '"abbc"',
        misconception:
          "完全正確！i=0 時 a == c 為 False，但 i=1 時 b == b 為 True 把 ok 覆蓋回 True，錯判非迴文為 True！",
      },
      {
        key: "C",
        text: '"abca"',
        misconception:
          'i=0 時 a == a (True)，但最後一輪 i=1 時 b == c 為 False 蓋掉 ok，剛好回傳了正確的 False。',
      },
      {
        key: "D",
        text: '"abcd"',
        misconception: "頭尾與中間都不對稱，最後仍回傳 False，沒觸發誤判。",
      },
    ],
    correct_option: "B",
    explanation:
      "這支程式只記住了「最後一次 i = n//2 - 1 比對結果」，前面出現的不相等會被後面的相等覆蓋！\n傳入 \"abbc\"：\n• i = 0：s[0]='a' 與 s[3]='c' 不相等，ok 暫為 False。\n• i = 1：s[1]='b' 與 s[2]='b' 相等，ok 被重新賦值為 True！\n最後錯誤回傳 True。",
    trace_steps: [
      { line: 5, vars: { s: "abbc", i: 0, ok: false }, note: "外層 'a' != 'c'，設 ok = False，但未提早 return/break" },
      { line: 5, vars: { i: 1, ok: true }, note: "內層 'b' == 'b'，把 ok 覆蓋回 True！" },
      { line: 6, vars: { ret: true }, output: "True", note: "對非迴文 abbc 錯誤回傳 True" },
    ],
  },
  {
    topic_slug: "lists-grid",
    official_ref: "SIM-39",
    title: "二維矩陣跑滿整個雙層迴圈對稱交換的還原陷阱",
    prompt: "執行右側 Python 程式後，螢幕上印出的 m[1] 為何？",
    code: `m = [[1, 2, 3, 4],
     [5, 6, 7, 8],
     [9, 10, 11, 12],
     [13, 14, 15, 16]]
for i in range(4):
    for j in range(4):
        m[i][j], m[j][i] = m[j][i], m[i][j]
print(m[1])`,
    question_type: "trace",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "[2, 6, 10, 14]",
        misconception:
          "以為雙層迴圈做了轉置，只取第 1 行；忽略 j 從 0 跑到 3 會把每一對 (i, j) 與 (j, i) 交換兩次又換回原狀。",
      },
      {
        key: "B",
        text: "[5, 6, 7, 8]",
        misconception:
          "完全正確！轉置只該交換上三角 (j > i)；跑滿 range(4) × range(4) 會讓所有對稱位置各交換 2 次，整個矩陣恢復原樣！",
      },
      {
        key: "C",
        text: "[8, 7, 6, 5]",
        misconception: "將主對角線轉置與水平列反轉混為一談。",
      },
      {
        key: "D",
        text: "[13, 9, 5, 1]",
        misconception: "誤以為程式做的是順時針旋轉 90 度。",
      },
    ],
    correct_option: "B",
    explanation:
      "類比一維反轉迴圈跑滿 n 次（0915-Q15）的經典陷阱：\n當 i < j 時，m[i][j] 與 m[j][i] 交換一次；等到後面跑到對應的 (j, i)（此時行索引大於欄索引）時，兩格又再交換一次恢復原位。\n跑完後矩陣 m 絲毫未變，m[1] 仍為 [5, 6, 7, 8]。",
    trace_steps: [
      { line: 7, vars: { pair: "(0,1) <-> (1,0)" }, note: "先跑到 i=0, j=1 時交換 2 與 5" },
      { line: 7, vars: { pair: "(1,0) <-> (0,1)" }, note: "稍後跑到 i=1, j=0 時再次對調，2 與 5 回到原位" },
      { line: 8, vars: { "m[1]": [5, 6, 7, 8] }, output: "[5, 6, 7, 8]", note: "所有非對角元素都被交換 2 次，印出原列 [5, 6, 7, 8]" },
    ],
  },
  {
    topic_slug: "lists-grid",
    official_ref: "SIM-40",
    title: "二維方陣順時針旋轉 90 度的座標對應填空",
    prompt:
      "右側程式欲將 n × n 方陣 a 順時針旋轉 90 度存入 b（例如 [[1,2,3],[4,5,6],[7,8,9]] 轉成 [[7,4,1],[8,5,2],[9,6,3]]），第 5 行的 (?) 應填入下列何者？",
    code: `a = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
n = len(a)
b = [[0] * n for _ in range(n)]
for i in range(n):
    for j in range(n):
        b[?] = a[i][j]`,
    question_type: "fill",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "b[j][i]",
        misconception: "這是轉置矩陣（Transpose），會得到 [[1,4,7],[2,5,8],[3,6,9]]。",
      },
      {
        key: "B",
        text: "b[j][n - 1 - i]",
        misconception:
          "完全正確！原第 0 列 (i=0) 順時針轉 90 度變成最右欄 (col = n - 1)，而原本欄座標 j 變為新列座標。",
      },
      {
        key: "C",
        text: "b[n - 1 - j][i]",
        misconception: "這是逆時針旋轉 90 度（會得到 [[3,6,9],[2,5,8],[1,4,7]]）。",
      },
      {
        key: "D",
        text: "b[n - 1 - i][n - 1 - j]",
        misconception: "這是旋轉 180 度。",
      },
    ],
    correct_option: "B",
    explanation:
      "用單點代入秒殺法檢查角點 a[0][0] = 1 與 a[2][0] = 7：\n• a[0][0] (= 1) 順時針 90 度應落在右上角 b[0][2] → j=0, n-1-i = 2，只有 (B) 符合！\n• 再檢 a[2][0] (= 7) 應落在左上角 b[0][0] → j=0, n-1-2 = 0，完全吻合。",
    trace_steps: [
      { line: 6, vars: { i: 0, j: 0, target: "b[0][2] = 1" }, note: "左上角 1 轉到右上角 b[0][2]" },
      { line: 6, vars: { i: 2, j: 0, target: "b[0][0] = 7" }, note: "左下角 7 轉到左上角 b[0][0]" },
    ],
  },
  {
    topic_slug: "functions-recursion",
    official_ref: "SIM-41",
    title: "由多組回傳值反推遞迴合併運算式",
    prompt:
      "給定右側遞迴函式 g(n)，已知 g(2) = 3、g(4) = 7、g(8) = 15，請問第 4 行 (?) 應填入下列哪個運算式？",
    code: `def g(n):
    if n <= 1:
        return 1
    return ( ? )`,
    question_type: "fill",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "g(n // 2) + 2",
        misconception: "代入 g(4) = g(2) + 2 = 3 + 2 = 5（與題意 7 不合）。",
      },
      {
        key: "B",
        text: "2 * g(n // 2) + 1",
        misconception:
          "完全正確！g(1)=1 → g(2)=2*1+1=3 → g(4)=2*3+1=7 → g(8)=2*7+1=15。",
      },
      {
        key: "C",
        text: "2 * g(n // 2)",
        misconception: "少了常數項 + 1：代入 g(2) = 2 * g(1) = 2，與題意 g(2) = 3 不符。",
      },
      {
        key: "D",
        text: "g(n // 2) * 3",
        misconception: "代入 g(2) = 1 * 3 = 3 雖合，但 g(4) = 3 * 3 = 9 != 7。",
      },
    ],
    correct_option: "B",
    explanation:
      "逐一檢驗已知三點（n=2, 4, 8 回傳 3, 7, 15）：\n• g(1) = 1\n• g(2) = 2 × g(1) + 1 = 3\n• g(4) = 2 × g(2) + 1 = 7\n• g(8) = 2 × g(4) + 1 = 15\n剛好形成 2^k - 1（完美二元樹節點總數）之結構。",
    trace_steps: [
      { line: 4, vars: { n: 2, "g(1)": 1, "g(2)": 3 }, note: "2 * g(1) + 1 = 3" },
      { line: 4, vars: { n: 4, "g(2)": 3, "g(4)": 7 }, note: "2 * g(2) + 1 = 7" },
      { line: 4, vars: { n: 8, "g(4)": 7, "g(8)": 15 }, note: "2 * g(4) + 1 = 15，全數吻合" },
    ],
  },
  {
    topic_slug: "functions-recursion",
    official_ref: "SIM-42",
    title: "二元遞迴呼叫樹的節點數與回傳值分析",
    prompt: "執行右側程式呼叫 h(4) 的過程中，下列敘述何者「錯誤」？",
    code: `def h(n):
    if n <= 1:
        return 1
    return h(n - 1) + h(n - 2)`,
    question_type: "static",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "h(4) 最終回傳值為 5",
        misconception: "h(0)=1, h(1)=1, h(2)=2, h(3)=3, h(4)=5（敘述正確）。",
      },
      {
        key: "B",
        text: "函式 h 含最外層共被呼叫 9 次",
        misconception: "呼叫樹共有 9 個節點：h(4)×1, h(3)×1, h(2)×2, h(1)×3, h(0)×2（敘述正確）。",
      },
      {
        key: "C",
        text: "h(2) 一共被呼叫了 2 次",
        misconception: "分別在 h(3) 的左子呼叫與 h(4) 的右子呼叫各出現 1 次（敘述正確）。",
      },
      {
        key: "D",
        text: "基底條件 n <= 1 一共觸發了 4 次",
        misconception:
          "完全正確！實際葉節點共觸發 5 次基底（h(1) 共 3 次 + h(0) 共 2 次 = 5 次），而非 4 次。",
      },
    ],
    correct_option: "D",
    explanation:
      "展開 h(4) 呼叫樹：\n• h(4) 叫 h(3) 與 h(2)\n• h(3) 叫 h(2) 與 h(1)\n• 兩個 h(2) 各自叫 h(1) 與 h(0)\n統計總共 9 個節點：內部節點 4 個（h(4), h(3), h(2)×2），葉節點（觸發 n <= 1）共有 5 個（h(1)×3 + h(0)×2）！任何二元樹「葉節點數 = 分支結果加總」正好等於回傳值 5。",
    trace_steps: [
      { line: 4, vars: { root: "h(4)", sub: "h(3)+h(2)" }, note: "展開兩個子樹" },
      { line: 3, vars: { "h(1)_cnt": 3, "h(0)_cnt": 2, base_total: 5 }, note: "葉節點合計 5 次，總呼叫 4+5=9 次，回傳 5" },
    ],
  },
  {
    topic_slug: "functions-recursion",
    official_ref: "SIM-43",
    title: "回溯遞迴忘記 pop() 的共享串列污染追蹤",
    prompt:
      "某位同學想用回溯函式產生長度為 2、由 0 與 1 組成的序列，但因為共用同一個 path 串列且忘記在遞迴後還原狀態，執行後螢幕會印出什麼？",
    code: `res = []
def bt(idx, path):
    if idx == 2:
        res.append(path[:])
        return
    path.append(idx)
    bt(idx + 1, path)
    bt(idx + 1, path)

bt(0, [])
print(len(res), res[0], res[-1])`,
    question_type: "debug",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "4 [0, 1] [0, 1]",
        misconception:
          "在第一個 bt(1) 執行時 path 已被加入一次 1；回來後沒做 pop()，進入第二個 bt(1) 又再 append(1) 變成 [0, 1, 1]。",
      },
      {
        key: "B",
        text: "4 [0, 1] [0, 1, 1]",
        misconception:
          "完全正確！第一輪 bt(1) 結束沒做 path.pop()，導致進入第二輪 bt(1) 時在原有 [0, 1] 後面又多接一個 1，最終 res[-1] 成為 [0, 1, 1]。",
      },
      {
        key: "C",
        text: "2 [0, 1] [1, 0]",
        misconception: "兩個 bt(idx+1, path) 共會觸發 2×2=4 次葉節點，不會只有 2 個。",
      },
      {
        key: "D",
        text: "4 [0, 1] [0]",
        misconception: "進到 idx=1 一定還會執行 path.append(1)，且 path 沒還原只會變長不會變短。",
      },
    ],
    correct_option: "B",
    explanation:
      "追蹤共享的 list path：\n1. idx=0 加入 0 → [0]，進入第一個 bt(1)：加入 1 → [0, 1]，接著兩次觸底 idx=2 都複製出 [0, 1]。\n2. 退回 idx=0 後忘記還原 path！進入第二個 bt(1) 時 path 已經殘留為 [0, 1]，再執行一次 path.append(1) 就變成 [0, 1, 1]，兩次觸底皆複製出 [0, 1, 1]。\n因此印出 4 [0, 1] [0, 1, 1]。",
    trace_steps: [
      { line: 4, vars: { "res[0]": [0, 1] }, note: "第一個 bt(1) 的兩次觸底複製出 [0, 1]" },
      { line: 8, vars: { path: [0, 1, 1] }, note: "退回 idx=0 後沒清乾淨，進入第二個 bt(1) 再 append(1) 成 [0, 1, 1]" },
      { line: 11, vars: { len: 4, last: [0, 1, 1] }, output: "4 [0, 1] [0, 1, 1]", note: "最終輸出 4 [0, 1] [0, 1, 1]" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-44",
    title: "含重複元素串列的二分搜尋不變式檢驗",
    prompt:
      "假設 a 為長度 n（n >= 1）的非遞減排序整數串列（允許存在重複數字），執行右側函式 bsearch(a, target) 後，下列哪一個敘述「不一定」永遠正確？",
    code: `def bsearch(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    question_type: "static",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "若 target 存在於串列 a 中，回傳的索引 idx 一定滿足 a[idx] == target",
        misconception: "只要 target 存在，迴圈不變式保證終究能找到其中一個等於 target 的位置並回傳該 mid。",
      },
      {
        key: "B",
        text: "若 target 不存在於串列 a 中，函式一定會正常結束並回傳 -1",
        misconception: "每輪至少縮小搜尋長度 1（lo = mid+1 或 hi = mid-1），必會在 lo > hi 時回傳 -1。",
      },
      {
        key: "C",
        text: "當 target 重複出現多次時，回傳的一定是它第一次出現（最左邊）的索引",
        misconception:
          "完全正確！例如 a = [5, 5, 5, 5, 5]，mid 第一步命中索引 2 就直接 return 2，並不是最左邊的 0！",
      },
      {
        key: "D",
        text: "迴圈執行的總次數不超過 log2(n) + 1 次",
        misconception: "每次區間至少減半，最多約 log2(n) + 1 次即會收斂結束（正確）。",
      },
    ],
    correct_option: "C",
    explanation:
      "標準二分搜尋只要第 5 行發現 a[mid] == target 就會立刻回傳，完全不檢查左邊是否還有相同的值。\n以 a = [5, 5, 5, 5, 5], target = 5 為例，第一輪 mid = 2 直接命中並回傳 2，而非最左索引 0（找最左邊需改寫為 lower_bound）。",
    trace_steps: [
      { line: 4, vars: { a: "[5,5,5,5,5]", lo: 0, hi: 4, mid: 2 }, note: "第一輪算出正中央 mid = 2" },
      { line: 6, vars: { "a[2]": 5, ret: 2 }, note: "直接 return 2，並沒有回傳最左索引 0" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-45",
    title: "雙指標滑動視窗內層 while 的真實執行次數",
    prompt:
      "執行右側滑動視窗（Two Pointers）程式，在整個程式跑完後，內層 while 迴圈的執行次數計數 w_cnt 為何？且對任意長度 N 的正整數串列，w_cnt 最多不超過多少？",
    code: `nums = [2, 3, 1, 2, 4, 3]
l = s = w_cnt = 0
for r in range(len(nums)):
    s += nums[r]
    while s >= 7:
        w_cnt += 1
        s -= nums[l]
        l += 1
print(w_cnt, l)`,
    question_type: "complexity",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "5 5（對長度 N 最多不超過 N 次）",
        misconception:
          "完全正確！l 只會單調向右移動且最多前進 len(nums) 次，因此雖看似巢狀迴圈，總複雜度其實是 O(N) 而非 O(N²)。",
      },
      {
        key: "B",
        text: "5 6（每次外層都把 l 退回 0）",
        misconception: "l 每次進入 while 都遞增且從不倒退，與外層結束時 w_cnt 的值剛好相同（均為 5）。",
      },
      {
        key: "C",
        text: "18 5（外層 6 次 × 平均 3 次）",
        misconception: "誤用相乘法以為外層 6 次各會執行好幾次，忘了 l 是整段共用的單調指標！",
      },
      {
        key: "D",
        text: "4 4",
        misconception: "最後 r=5 加進最後一個 3 時，s 從 4+3=7 還會再進入一次 while（把 4 減掉、l 推到 5）。",
      },
    ],
    correct_option: "A",
    explanation:
      "逐輪追蹤 (s, w_cnt, l)：\n• r=0..2 (2+3+1=6 < 7)\n• r=3 (+2 → 8 >= 7)：減 2, l=1, s=6 (w=1)\n• r=4 (+4 → 10 >= 7)：減 3 → 7 >= 7 → 再減 1 → 6 (w=3, l=3)\n• r=5 (+3 → 9 >= 7)：減 2 → 7 >= 7 → 再減 4 → 3 (w=5, l=5)\n因為每個元素最多被 l 移出視窗 1 次，對任何長度 N 的正整數陣列 w_cnt <= N，均攤複雜度 O(N)。",
    trace_steps: [
      { line: 6, vars: { r: 3, s: 6, w_cnt: 1, l: 1 }, note: "r=3 總和 8 >= 7，踢出 nums[0]=2" },
      { line: 6, vars: { r: 4, s: 6, w_cnt: 3, l: 3 }, note: "r=4 踢出 3 與 1，l 前進到 3" },
      { line: 9, vars: { r: 5, s: 3, w_cnt: 5, l: 5 }, output: "5 5", note: "r=5 再踢出 2 與 4，共進入 while 5 次、l=5" },
    ],
  },
  {
    topic_slug: "algorithms-complexity",
    official_ref: "SIM-46",
    title: "貪心法找零錢失效的最小反例金額",
    prompt:
      "若硬幣面額有 [4, 3, 1] 三種，右側 greedy(m) 函式每次都優先挑目前能拿的最大硬幣，想用最少硬幣湊出金額 m。請問傳入哪個金額 m 時，greedy(m) 回傳的硬幣數「不是」全域最少解？",
    code: `def greedy(m):
    coins = 0
    for c in [4, 3, 1]:
        coins += m // c
        m %= c
    return coins`,
    question_type: "counterexample",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "m = 5",
        misconception: "greedy(5) 取 4 + 1（2 枚），實際最少也是 2 枚，貪心正確。",
      },
      {
        key: "B",
        text: "m = 6",
        misconception:
          "完全正確！greedy(6) 會先搶 4，剩下只能拿兩個 1（4+1+1 共 3 枚）；但其實拿 3 + 3 只需要 2 枚！",
      },
      {
        key: "C",
        text: "m = 7",
        misconception: "greedy(7) 取 4 + 3（2 枚），與最佳解同樣是 2 枚。",
      },
      {
        key: "D",
        text: "m = 8",
        misconception: "greedy(8) 取 4 + 4（2 枚），與最佳解同樣是 2 枚。",
      },
    ],
    correct_option: "B",
    explanation:
      "貪心選擇條件僅對特定倍數體系（如 1, 5, 10, 50）成立。\n當面額為 [4, 3, 1] 且金額 m = 6 時：\n• 貪心法先拿最大面額 4 → 剩餘 2 → 拿 1 + 1，共需 3 枚。\n• 動態規劃（最佳解）為 3 + 3 = 6，僅需 2 枚。",
    trace_steps: [
      { line: 4, vars: { m: 6, take_4: 1, rem: 2 }, note: "先貪心拿走 1 個 4 元，剩 2 元" },
      { line: 6, vars: { greedy_coins: 3, optimal: "3+3 (2枚)" }, output: "3", note: "貪心回傳 3 枚，比最佳 2 枚多出 1 枚！" },
    ],
  },
];
