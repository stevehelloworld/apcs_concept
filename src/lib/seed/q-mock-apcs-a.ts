import type { SeedQuestionInput } from "./q-control-flow";

export const SEED_MOCK_QUESTIONS_APCS_A: SeedQuestionInput[] = [
  {
    topic_slug: "control-flow",
    official_ref: "SIM-27",
    title: "階梯運費區間遮蔽的錯誤金額數量",
    prompt:
      "右側程式依據訂單金額 p（0~100 的整數）計算運費，正確規格應為：\n80~100 元運費 0 元\n50~79 元運費 30 元\n30~49 元運費 60 元\n0~29 元運費 100 元\n請問對 0~100 的整數金額 p，這段程式共有幾個金額會輸出錯誤運費？",
    code: `if p >= 50:
    print(30)
elif p >= 80:
    print(0)
elif p > 30:
    print(60)
else:
    print(100)`,
    question_type: "debug",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "21",
        misconception:
          "只算到 80~100 共 21 個金額被前面的 p >= 50 攔截誤判為 30，漏算了第 5 行寫成 > 30 造成邊界 p = 30 掉進 else。",
      },
      {
        key: "B",
        text: "22",
        misconception:
          "完全正確！80~100（21 個金額）全被 elif 前方的 p >= 50 攔截印 30，且 p = 30 因嚴格大於 > 30 掉進 else 誤印 100，合計 21 + 1 = 22 個。",
      },
      {
        key: "C",
        text: "41",
        misconception:
          "誤以為 31~49 也錯了；其實 31~49 不滿足 p >= 50 與 p >= 80，進到 elif p > 30 仍會正確印出 60。",
      },
      {
        key: "D",
        text: "2",
        misconception:
          "只注意順序錯誤與漏寫等號兩處 Bug 本身，未統計 80~100 所有整數共有 21 個都受影響。",
      },
    ],
    correct_option: "B",
    explanation:
      "逐區間比對 0~100 整數：\n• 80~100（共 21 個）：本應 0 元，但先撞到第 1 行 p >= 50，全部誤印 30。\n• 50~79（共 30 個）：正確印 30。\n• 31~49（共 19 個）：正確印 60。\n• 30（1 個）：本應 60 元，但第 5 行寫 p > 30 沒含等號，掉進 else 誤印 100。\n• 0~29（共 30 個）：正確印 100。\n合計 21 + 1 = 22 個金額判錯。",
    trace_steps: [
      { line: 1, vars: { p: 85 }, output: "30", note: "p=85 在第一行就被 p >= 50 攔截，80~100 共 21 個全錯" },
      { line: 5, vars: { p: 30 }, note: "p=30 測邊界：30 > 30 為 False" },
      { line: 8, vars: { p: 30 }, output: "100", note: "掉進 else 誤印 100，總計 21 + 1 = 22 個" },
    ],
  },
  {
    topic_slug: "control-flow",
    official_ref: "SIM-28",
    title: "while 迴圈後置條件與靜態不可達死碼",
    prompt:
      "給定右側函式 G(x)，無論呼叫時傳入任何整數 x，哪一行程式碼永遠不可能被執行到？",
    code: `def G(x):
    while x < 20:
        x = x + 6
    if x < 24:
        x = x + 4
    if x < 23:
        x = 0
    return x`,
    question_type: "static",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "第 3 行",
        misconception: "只要傳入 x < 20（如 x = 10），第 3 行就會進入執行。",
      },
      {
        key: "B",
        text: "第 5 行",
        misconception:
          "當 x 從 while 跳出時落在 20, 21, 22, 23（例如輸入 x = 20），第 4 行 x < 24 成立，會執行第 5 行。",
      },
      {
        key: "C",
        text: "第 7 行",
        misconception:
          "完全正確！跳出 while 後 x >= 20；若 20 <= x <= 23 會在第 5 行被加 4 變成 24..27；若原本 x >= 24 則同樣 >= 23。故到達第 6 行時恆有 x >= 24，x < 23 永不成立。",
      },
      {
        key: "D",
        text: "所有行都有可能被執行到",
        misconception:
          "忽略了第 4–5 行的區間補洞效果：凡是小於 24 且大於等於 20 的 x 都會先被加上 4。",
      },
    ],
    correct_option: "C",
    explanation:
      "做靜態區間不變式推理：\n1. 第 2–3 行 while x < 20 結束時，必定滿足後置條件 x >= 20。\n2. 第 4–5 行對 20 <= x <= 23 加上 4，變成 24 <= x <= 27；而原本 x >= 24 者不動。\n3. 因此程式走到第 6 行前，不論原本輸入什麼整數，必有 x >= 24，所以 if x < 23: 恆為 False，第 7 行是不可達死碼。",
    trace_steps: [
      { line: 2, vars: { "post-while": "x >= 20" }, note: "離開 while 迴圈必定有 x >= 20" },
      { line: 5, vars: { case1: "20..23 -> 24..27", case2: ">=24 -> >=24" }, note: "經第 4–5 行處理後所有可能值皆 >= 24" },
      { line: 6, vars: { check: "x < 23 is False" }, note: "第 6 行條件永假，第 7 行永遠無法抵達" },
    ],
  },
  {
    topic_slug: "control-flow",
    official_ref: "SIM-29",
    title: "位元左移與加減運算子優先順序追蹤",
    prompt: "執行右側 Python 程式後，螢幕上印出的結果為何？",
    code: `a = 5
b = a << 1 + 1
c = (b & 12) | 3
d = c ^ 5
print(b, c, d)`,
    question_type: "trace",
    difficulty: "basic",
    options: [
      {
        key: "A",
        text: "11 11 14",
        misconception:
          "誤以為左移 << 的優先順序高於加法 +（算成 (5 << 1) + 1 = 11）；其實算術加法 + 優先於位元位移 <<。",
      },
      {
        key: "B",
        text: "20 7 2",
        misconception:
          "完全正確！先算 1 + 1 = 2 再做 5 << 2 = 20；接著 (20 & 12) | 3 = 4 | 3 = 7；最後 7 ^ 5 = 2。",
      },
      {
        key: "C",
        text: "20 15 10",
        misconception:
          "誤把 20 & 12（0b10100 & 0b01100 = 0b00100 = 4）算成 12。",
      },
      {
        key: "D",
        text: "10 11 14",
        misconception: "漏掉了 + 1 的效果，誤把 a << 1 + 1 算成 10。",
      },
    ],
    correct_option: "B",
    explanation:
      "依 Python 運算子優先順序逐步化簡：\n1. + 優先於 <<：b = 5 << (1 + 1) = 5 << 2 = 20（二進位 10100）。\n2. 20 & 12 = 10100₂ & 01100₂ = 00100₂ = 4；再做 4 | 3 = 00100₂ | 00011₂ = 00111₂ = 7。\n3. XOR：d = 7 ^ 5 = 111₂ ^ 101₂ = 010₂ = 2。\n印出 20 7 2。",
    trace_steps: [
      { line: 2, vars: { a: 5, "1+1": 2, b: 20 }, note: "先加後移：5 << 2 = 20 (0b10100)" },
      { line: 3, vars: { "b&12": 4, c: 7 }, note: "(20 & 12) = 4，4 | 3 = 7 (0b111)" },
      { line: 4, vars: { d: 2 }, note: "7 ^ 5 = 0b111 ^ 0b101 = 2" },
      { line: 5, vars: { b: 20, c: 7, d: 2 }, output: "20 7 2", note: "輸出 20 7 2" },
    ],
  },
  {
    topic_slug: "control-flow",
    official_ref: "SIM-30",
    title: "n & (n - 1) 消除最低位元 1 的執行次數",
    prompt: "執行右側 Python 程式後，螢幕上印出的 cnt 與 mid 分別為何？",
    code: `n = 54
cnt = 0
mid = 0
while n > 0:
    n = n & (n - 1)
    cnt += 1
    if cnt == 2:
        mid = n
print(cnt, mid)`,
    question_type: "trace",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "6 52",
        misconception:
          "把 54 的總位元數當成迴圈次數，忘了 n & (n - 1) 每次跳過 0 位元、直接消掉最右邊的 1。",
      },
      {
        key: "B",
        text: "4 48",
        misconception:
          "完全正確！54 = 110110₂ 共有 4 個 1，第 1 次變成 52 (110100₂)、第 2 次變成 48 (110000₂)。",
      },
      {
        key: "C",
        text: "4 32",
        misconception:
          "算錯次數位置：32 (100000₂) 是執行第 3 次（cnt == 3）後的數值，而非 cnt == 2。",
      },
      {
        key: "D",
        text: "3 48",
        misconception:
          "將 54 的二進位錯算為三個 1；54 = 32 + 16 + 4 + 2 = 110110₂，共四個 1。",
      },
    ],
    correct_option: "B",
    explanation:
      "n & (n - 1) 會把 n 二進位中「最右邊的那一個 1」清成 0：\n54 = 32 + 16 + 4 + 2 = 0b110110：\n• cnt=1：54 & 53 = 0b110110 & 0b110101 = 0b110100 (52)\n• cnt=2：52 & 51 = 0b110100 & 0b110011 = 0b110000 (48) → mid = 48\n• cnt=3：48 & 47 = 0b100000 (32)\n• cnt=4：32 & 31 = 0b000000 (0) → 結束。\n因此輸出 4 48。",
    trace_steps: [
      { line: 5, vars: { cnt: 1, n: 52 }, note: "第 1 次：54 & 53 = 52 (消掉 2^1 的 1)" },
      { line: 8, vars: { cnt: 2, n: 48, mid: 48 }, note: "第 2 次：52 & 51 = 48 (消掉 2^2 的 1)，紀錄 mid = 48" },
      { line: 5, vars: { cnt: 3, n: 32 }, note: "第 3 次：48 & 47 = 32" },
      { line: 9, vars: { cnt: 4, n: 0, mid: 48 }, output: "4 48", note: "第 4 次：32 & 31 = 0 離開迴圈，輸出 4 48" },
    ],
  },
  {
    topic_slug: "control-flow",
    official_ref: "SIM-31",
    title: "三數取中位數嚴格不等號邏輯缺陷反例",
    prompt:
      "右側函式 mid3(a, b, c) 想回傳三個整數的中位數（排序後的第二大值），但實作存在邏輯缺陷。下列哪一組測試呼叫會回傳錯誤的中位數？",
    code: `def mid3(a, b, c):
    if (a < b and b < c) or (c < b and b < a):
        return b
    if (b < a and a < c) or (c < a and a < b):
        return a
    return c`,
    question_type: "counterexample",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "mid3(3, 9, 5)",
        misconception: "三數互異時條件正常：第 4 行成立並正確回傳 5（其實對互異數字都會成立—不，5 是 c，前兩條 False 走第 6 行回傳 c=5 正確）。",
      },
      {
        key: "B",
        text: "mid3(5, 5, 2)",
        misconception:
          "完全正確！(5, 5, 2) 排序為 [2, 5, 5]，中位數應為 5；但因使用嚴格小於 <，前兩個 if 皆為 False，最後錯回傳 c = 2。",
      },
      {
        key: "C",
        text: "mid3(2, 5, 5)",
        misconception:
          "在 (2, 5, 5) 恰巧因為最後預設 return c 而蒙對回傳 5，未能觸發錯誤輸出。",
      },
      {
        key: "D",
        text: "mid3(7, 7, 7)",
        misconception: "三數皆為 7 時任何一個都是 7，回傳 c = 7 仍然正確。",
      },
    ],
    correct_option: "B",
    explanation:
      "函式僅使用嚴格不等號 <，當有兩數相等（且該重複值就是中位數、又不在最後一個參數 c 時）：\n測 (5, 5, 2)：排序後為 [2, 5, 5]，正確中位數是 5。\n但 a == b == 5，使得 a < b、b < a 全為 False，前兩個 if 都不成立，最後執行 return c 回傳 2（最小值）！",
    trace_steps: [
      { line: 2, vars: { a: 5, b: 5, c: 2 }, note: "a == b 導致第 2 行嚴格不等號皆為 False" },
      { line: 4, vars: { a: 5, b: 5, c: 2 }, note: "第 4 行嚴格不等號同樣為 False" },
      { line: 6, vars: { ret: 2 }, output: "2", note: "落入預設 return c 回傳 2（應為 5），抓出缺陷反例" },
    ],
  },
  {
    topic_slug: "loops-range",
    official_ref: "SIM-32",
    title: "從輸出 97531 反推 while 迴圈填空參數",
    prompt:
      "給定右側函式 show(n)，若要求呼叫 show(5) 輸出 97531，則 (a), (b), (c) 三處依序應填入哪些數字？",
    code: `def show(n):
    i = n
    while i >= (a):
        p = (b) * i - 1
        print(p, end='')
        i = i - (c)`,
    question_type: "fill",
    difficulty: "basic",
    options: [
      {
        key: "A",
        text: "0, 2, 1",
        misconception: "i=0 仍滿足 i >= 0，最後會多印出 p = 2*0 - 1 = -1，變成 97531-1。",
      },
      {
        key: "B",
        text: "1, 2, 1",
        misconception:
          "完全正確！i 依序為 5, 4, 3, 2, 1，計算 2*i - 1 依序得到 9, 7, 5, 3, 1。",
      },
      {
        key: "C",
        text: "1, 2, 2",
        misconception: "每次減 2 使 i 只經過 5, 3, 1，輸出變成 951。",
      },
      {
        key: "D",
        text: "2, 2, 1",
        misconception: "i >= 2 到 i = 2 就停了，漏掉最後一個數字 1（只印出 9753）。",
      },
    ],
    correct_option: "B",
    explanation:
      "共需輸出 5 個數字（9, 7, 5, 3, 1），公差為 -2，且傳入 n = 5：\n• 若步進 c = 1、下界 a = 1，則 i = 5, 4, 3, 2, 1 剛好執行 5 輪。\n• 代入 b = 2：2*5-1=9、2*4-1=7、2*3-1=5、2*2-1=3、2*1-1=1，恰好印出 97531。",
    trace_steps: [
      { line: 4, vars: { i: 5, p: 9 }, output: "9", note: "i=5: 2*5 - 1 = 9" },
      { line: 4, vars: { i: 4, p: 7 }, output: "97", note: "i=4: 2*4 - 1 = 7" },
      { line: 4, vars: { i: 1, p: 1 }, output: "97531", note: "跑到 i=1 印出 1 后 i=0 結束" },
    ],
  },
  {
    topic_slug: "loops-range",
    official_ref: "SIM-33",
    title: "相依上下界雙層迴圈執行次數建模",
    prompt: "執行右側 Python 程式後，螢幕上印出的 cnt 數值為何？",
    code: `n = 12
cnt = 0
for i in range(n):
    for j in range(i, n):
        cnt += 1
print(cnt)`,
    question_type: "complexity",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "66",
        misconception: "算成不含對角線 i == j 的 11+10+...+1 = 66；range(i, n) 包含 i 本身，第 1 輪會跑 12 次。",
      },
      {
        key: "B",
        text: "78",
        misconception:
          "完全正確！內層執行次數依序為 12 + 11 + ... + 1 = 12 * 13 // 2 = 78。",
      },
      {
        key: "C",
        text: "144",
        misconception: "把內層 range(i, n) 誤看成固定跑 n 次的 range(n)。",
      },
      {
        key: "D",
        text: "72",
        misconception: "錯把公式記成 n * (n // 2) 而少算對角線一半的元素。",
      },
    ],
    correct_option: "B",
    explanation:
      "統計各外層 i 對應的內層 range(i, 12) 次數：\n• i=0：j = 0..11（12 次）\n• i=1：j = 1..11（11 次）\n...\n• i=11：j = 11（1 次）\n總和為等差級數 12 + 11 + ... + 1 = 12 × (12 + 1) / 2 = 78。",
    trace_steps: [
      { line: 4, vars: { i: 0, inner: "12 次" }, note: "i=0 內層跑 0..11 共 12 次" },
      { line: 4, vars: { i: 1, inner: "11 次" }, note: "i=1 內層跑 1..11 共 11 次" },
      { line: 6, vars: { total: "12+11+...+1 = 78" }, output: "78", note: "等差級數加總印出 78" },
    ],
  },
  {
    topic_slug: "loops-range",
    official_ref: "SIM-34",
    title: "倒數對齊星號列印的最少修改行數",
    prompt:
      "右側程式正確目標應該印出第 1 列 0 空格 + 7 顆星、第 2 列 1 空格 + 5 顆星、第 3 列 2 空格 + 3 顆星、第 4 列 3 空格 + 1 顆星。在不修改第 4、5 行 print 敘述的前提下，最少需修改幾行程式碼即可得到正確輸出？",
    code: `s = 0
w = 7
for i in range(4):
    print(' ' * s, end='')
    print('*' * w)
    s = s + 2
    w = w - 2`,
    question_type: "debug",
    difficulty: "basic",
    options: [
      {
        key: "A",
        text: "0 行，原本就完全正確",
        misconception: "原第 6 行寫 s = s + 2，導致前導空格變成 0, 2, 4, 6（斜率不對），無法排出正對稱倒三角形。",
      },
      {
        key: "B",
        text: "1 行",
        misconception: "完全正確！只需要把第 6 行 s = s + 2 改為 s = s + 1 即可，其餘各行完全正確。",
      },
      {
        key: "C",
        text: "2 行",
        misconception: "多算了第 7 行的 w = w - 2；7, 5, 3, 1 每列本來就減少 2 顆星。",
      },
      {
        key: "D",
        text: "3 行",
        misconception: "初值 s=0, w=7 及 range(4) 共 4 列皆完全符合規格，不需大改。",
      },
    ],
    correct_option: "B",
    explanation:
      "逐列檢查規格需求：\n• 列數：共 4 列 → range(4) 正確。\n• 初始值：第 1 列 0 空格 + 7 星 → s = 0, w = 7 正確。\n• 每列變化：星號 w 每次少 2（7→5→3→1）→ 第 7 行 w = w - 2 正確。\n• 唯一錯誤在第 6 行：前導空格每列應只增加 1 格（0, 1, 2, 3），原碼卻寫成 s = s + 2。故最少只需修改 1 行。",
    trace_steps: [
      { line: 4, vars: { i: 0, s: 0, w: 7 }, note: "第 1 列 0 空格 + 7 星正確" },
      { line: 6, vars: { i: 0, s: 2, expected_s: 1 }, note: "第 6 行 s = s + 2 使第 2 列多空 1 格；改成 s = s + 1 即全部正確" },
    ],
  },
  {
    topic_slug: "loops-range",
    official_ref: "SIM-35",
    title: "外層線性搭配內層指數倍增迴圈總次數",
    prompt: "執行右側 Python 程式後，螢幕上印出的 cnt 數值為何？",
    code: `cnt = 0
for i in range(1, 17):
    j = 1
    while j <= i:
        cnt += 1
        j *= 2
print(cnt)`,
    question_type: "complexity",
    difficulty: "advanced",
    options: [
      {
        key: "A",
        text: "48",
        misconception: "誤以為每次 while 都固定只進 3 次，漏算 i = 8..15 會跑 4 次、i = 16 會跑 5 次。",
      },
      {
        key: "B",
        text: "54",
        misconception:
          "完全正確！分段加總：i=1 跑 1 次；i=2..3 跑 2 次；i=4..7 跑 3 次；i=8..15 跑 4 次；i=16 跑 5 次，合計 1 + 4 + 12 + 32 + 5 = 54。",
      },
      {
        key: "C",
        text: "64",
        misconception: "錯用近似式 16 × log2(16) = 64 直接相乘，未分段計算各區間真實的執行次數。",
      },
      {
        key: "D",
        text: "136",
        misconception: "誤將內層看成 j += 1 的等差級數 1+2+...+16 = 136。",
      },
    ],
    correct_option: "B",
    explanation:
      "內層 j = 1, 2, 4, 8, 16 倍增，因此對不同區間的 i 跑的次數分段如下：\n• i = 1 (1 個)：1 次 → 1\n• i = 2..3 (2 個)：j = 1, 2 各 2 次 → 2 × 2 = 4\n• i = 4..7 (4 個)：j = 1, 2, 4 各 3 次 → 4 × 3 = 12\n• i = 8..15 (8 個)：j = 1, 2, 4, 8 各 4 次 → 8 × 4 = 32\n• i = 16 (1 個)：j = 1, 2, 4, 8, 16 共 5 次 → 5\n總和：1 + 4 + 12 + 32 + 5 = 54。",
    trace_steps: [
      { line: 4, vars: { "i=1": "1次", "i=2..3": "2*2=4" }, note: "前 3 輪累計 1 + 4 = 5 次" },
      { line: 4, vars: { "i=4..7": "4*3=12", "i=8..15": "8*4=32" }, note: "i=4..15 累計新增 12 + 32 = 44（合計 49）" },
      { line: 7, vars: { "i=16": "5次", cnt: 54 }, output: "54", note: "最後 i=16 進 5 次，輸出總計 54" },
    ],
  },
  {
    topic_slug: "lists-grid",
    official_ref: "SIM-36",
    title: "利用 XOR 消除配對找出串列唯一落單值",
    prompt: "執行右側 Python 程式後，螢幕上印出的結果為何？",
    code: `nums = [14, 27, 9, 14, 33, 27, 9]
ans = 0
for x in nums:
    ans ^= x
print(ans)`,
    question_type: "trace",
    difficulty: "medium",
    options: [
      {
        key: "A",
        text: "0",
        misconception: "誤以為成對消除完會變 0，忽略了 33 只出現過 1 次。",
      },
      {
        key: "B",
        text: "33",
        misconception:
          "完全正確！根據 XOR 交換律與結合律，14^14=0、27^27=0、9^9=0，最後只剩 0 ^ 33 = 33。",
      },
      {
        key: "C",
        text: "105",
        misconception: "把 XOR 累加 ^= 誤當成普通數值總和或聯集（不應是加法或 OR）。",
      },
      {
        key: "D",
        text: "18",
        misconception: "手算 14 ^ 27 ^ 9 時進位／對齊錯誤，未先善用 XOR 交換律消去成對元素。",
      },
    ],
    correct_option: "B",
    explanation:
      "XOR (^ ) 具備三條黃金性質：a ^ a = 0、a ^ 0 = a，且滿足交換律與結合律。\n因此整個迴圈等價於 (14 ^ 14) ^ (27 ^ 27) ^ (9 ^ 9) ^ 33 = 0 ^ 0 ^ 0 ^ 33 = 33。",
    trace_steps: [
      { line: 4, vars: { step: "14^27^9^14", ans: "27^9" }, note: "前後兩個 14 互相抵銷歸 0" },
      { line: 4, vars: { step: "全消成對值", ans: 33 }, note: "27 與 9 也各自抵銷，最終 ans = 33" },
      { line: 5, vars: { ans: 33 }, output: "33", note: "印出唯一落單數值 33" },
    ],
  },
];
