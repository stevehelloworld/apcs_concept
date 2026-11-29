import type { TraceStep } from "./types";

export interface ConceptPredictOption {
  label: string;
  isCorrect: boolean;
  why: string;
}

export interface ConceptVisualCard {
  heading: string;
  badge: string;
  tone: "good" | "bad" | "accent" | "neutral";
  diagram: string[];
  caption: string;
}

export interface ConceptTeachSlide {
  bigIdea: string;
  plainPoints: string[];
  compareTitle: string;
  visuals: [ConceptVisualCard, ConceptVisualCard];
  exampleBridge: string;
  relatedRef?: string;
}

export interface ConceptLesson {
  id: string;
  syllabusTag: string;
  title: string;
  mentalModel: [string, string, string];
  teachSlide: ConceptTeachSlide;
  code: string;
  rule: string;
  predictQuestion: string;
  predictOptions: ConceptPredictOption[];
  steps: TraceStep[];
}

export const TOPIC_SYLLABUS_TAGS: Record<string, string[]> = {
  "control-flow": ["資料型態", "常數變數", "指定表達式", "選擇控制結構"],
  "loops-range": ["重複控制結構", "range 邊界", "迴圈流程", "執行次數分析"],
  "lists-grid": ["陣列與串列", "參考與切片", "二維索引"],
  "functions-recursion": ["函式與模組化", "區域作用域", "遞迴結構", "呼叫堆疊"],
  "algorithms-complexity": ["堆疊與佇列", "自訂資料型態", "排序與搜尋", "效能分析"],
};

export const CONCEPT_LESSONS_BY_TOPIC: Record<string, ConceptLesson[]> = {
  "control-flow": [
    {
      id: "cf-floor-shortcircuit",
      syllabusTag: "資料型態・表達式",
      title: "負數 // 與 % ＋ 邏輯短路",
      mentalModel: ["// 向負無窮取整", "a = q*b + r 餘數與除數同號", "and 左偽 / or 左真即跳過右側"],
      teachSlide: {
        bigIdea: "負數地板除法會往數線「左邊」取整；邏輯判斷確定勝負就會立刻停手，不執行右邊函式。",
        plainPoints: [
          "算 -7 ÷ 3 = -2.333... 時，C 語言會截尾成 -2，但 Python 永遠「往下（數線左邊）」取整得到 -3。",
          "因為商數變成 -3，反推餘數 r = -7 - (-3)×3 = +2（餘數正負號永遠跟著除數 3）。",
          "邏輯短路：and 左邊 False 就全盤皆輸、or 左邊 True 就直接過關，右邊若有呼叫函式會直接跳過！",
        ],
        compareTitle: "常見直覺誤區 vs Python 真實行為",
        visuals: [
          {
            heading: "直覺截尾（C / 手算易錯）",
            badge: "陷阱",
            tone: "bad",
            diagram: [
              "數線：  -3 ◄─── (-2.33) ───▶ -2",
              "錯寫：  -7 // 3 = -2 ,  -7 % 3 = -1",
              "短路：  False and bump() → 仍以為會執行",
            ],
            caption: "錯把商數往 0 靠，還會誤計右邊函式的副作用次數。",
          },
          {
            heading: "Python 數線向左取整＋短路",
            badge: "正解模型",
            tone: "good",
            diagram: [
              "商數：  -7 // 3 = -3   (往更小整數靠)",
              "餘數：  -7 = (-3)*3 + 2  ⇒  -7 % 3 = 2",
              "短路：  False and [不執行] / True or [不執行]",
            ],
            caption: "永遠先畫數線確認 q，再用 a = q×b + r 反算餘數。",
          },
        ],
        exampleBridge: "下一步用程式碼單步看 q, r 如何算出 (-3, 2) 且 calls 維持 0。",
        relatedRef: "SIM-01",
      },
      code: `calls = 0
def bump():
    global calls
    calls += 1
    return True
q = -7 // 3
r = -7 % 3
x = (q + r > 0) and bump()
y = (r == 2) or bump()
print(q, r, calls)`,
      rule: "Python 的 // 永遠往更小的整數取（-7 // 3 = -3），且短路時右邊函式不會被呼叫。",
      predictQuestion: "執行後印出的 q, r, calls 為何？",
      predictOptions: [
        { label: "-2 -1 2", isCorrect: false, why: "-2 是 C 語言向零截斷結果，且忽略短路跳過。" },
        { label: "-3 2 0", isCorrect: true, why: "-3 * 3 + 2 = -7，且 and 左偽、or 左真雙雙短路，calls = 0。" },
        { label: "-3 2 1", isCorrect: false, why: "第 8、9 行皆已確定結果，bump() 一次都沒執行。" },
      ],
      steps: [
        { line: 6, vars: { q: -3, calls: 0 }, note: "-7 / 3 = -2.33 往負無窮取整為 -3" },
        { line: 7, vars: { q: -3, r: 2, calls: 0 }, note: "餘數滿足 -3*3 + 2 = -7，故 r = 2" },
        { line: 8, vars: { x: false, calls: 0 }, note: "q + r = -1 > 0 為 False，and 短路跳過 bump()" },
        { line: 9, vars: { y: true, calls: 0 }, note: "r == 2 為 True，or 短路跳過 bump()" },
        { line: 10, vars: { q: -3, r: 2, calls: 0 }, output: "-3 2 0", note: "印出 -3 2 0" },
      ],
    },
    {
      id: "cf-precedence",
      syllabusTag: "表達式・笛摩根",
      title: "優先序 (not > and > or) 與否定展開",
      mentalModel: ["and 比 or 先綁定", "not 進入括號內", "or ↔ and 互換並反轉不等號"],
      teachSlide: {
        bigIdea: "遇到沒有括號的布林式，記住先綁定優先順序（not → and → or），再用笛摩根定律把否定展開。",
        plainPoints: [
          "就像數學「先乘除後加減」，Python 邏輯的順序是「先算 not、再算 and、最後算 or」。",
          "所以 `A or B and C` 其實等同於 `A or (B and C)`，絕對不能從左到右硬算 `(A or B) and C`。",
          "用笛摩根定律把 `not` 拆進括號時，記得兩件事：1) `and` 與 `or` 要互換，2) `<` 反轉時要變成 `>=`（等號要翻轉！）。",
        ],
        compareTitle: "沒加括號的斷句差異",
        visuals: [
          {
            heading: "從左到右硬讀（錯誤斷句）",
            badge: "陷阱",
            tone: "bad",
            diagram: [
              "age < 12 or score >= 80 and not vip",
              "誤看成： (age < 12 or score >= 80) and (not vip)",
              "反向誤翻： not (x < 12) → 錯寫成 x > 12 (漏等號!)",
            ],
            caption: "把 or 與 and 從左硬配對，而且反轉不等號時漏掉「=」。",
          },
          {
            heading: "先框住 and，再整批翻轉",
            badge: "正解步驟",
            tone: "good",
            diagram: [
              "1. 先綁 and： age < 12  or  (score >= 80 and not vip)",
              "2. 外加 not： age >= 12 and not(score >= 80 and not vip)",
              "3. 拆內層：   age >= 12 and (score < 80 or vip)",
            ],
            caption: "先替 and 加上隱形括號，再逐層拆掉 not 就零失誤。",
          },
        ],
        exampleBridge: "下一步追蹤 `age=15, score=85, vip=False` 驗證兩條式子完全等價。",
        relatedRef: "SIM-02",
      },
      code: `age, score, vip = 15, 85, False
cond1 = not (age < 12 or score >= 80 and not vip)
cond2 = age >= 12 and (score < 80 or vip)
print(cond1 == cond2)`,
      rule: "not > and > or；看到沒有括號的 a or b and c，一律先括住 (b and c) 再展開 not。",
      predictQuestion: "age=15, score=85, vip=False 時，cond1 的結果為何？",
      predictOptions: [
        { label: "True", isCorrect: false, why: "score >= 80 且 not vip 為 True，故括號內為 True，取 not 後得 False。" },
        { label: "False", isCorrect: true, why: "85 >= 80 and True 為 True，經 or 仍為 True，最後 not 翻轉為 False。" },
      ],
      steps: [
        { line: 1, vars: { age: 15, score: 85, vip: false }, note: "設定測試值" },
        { line: 2, vars: { right_and: true, inner_or: true, cond1: false }, note: "先算 score>=80 and not vip (=True)，整體 or 為 True，取 not 得 False" },
        { line: 3, vars: { cond2: false }, note: "15>=12 (True) and (False or False) = False，與 cond1 完全等價" },
        { line: 4, vars: { equal: true }, output: "True", note: "對所有輸入均恆為 True" },
      ],
    },
    {
      id: "cf-elif-shadow",
      syllabusTag: "選擇控制結構",
      title: "獨立 if vs elif 互斥與區間遮蔽",
      mentalModel: ["兩個 if：各自獨立評估", "if-elif：命中上方即跳過下方", "寬條件寫上方會吃掉窄區間"],
      teachSlide: {
        bigIdea: "if/elif 像排隊安檢：只要上方門檻先通過，下面條件就永遠看不到；若寫成兩個獨立 if，前一道扣完會接著觸發第二道！",
        plainPoints: [
          "`if ... elif ...` 只會走進「第一個成立」的分支；如果把較寬的 `s > 60` 放在 `s > 70` 上方，71~79 會全部被提前攔截！",
          "相反地，若兩道都是獨立的 `if`（沒有寫 `elif`），第一個 `if` 修改變數後，會拿**新數值**去檢查第二個 `if`。",
          "考場遇到滿額折價題，務必測「剛好扣完等於第二道門檻」的臨界數字（如 1100 − 400 = 700）。",
        ],
        compareTitle: "雙獨立 if（連扣兩刀）vs 互斥 elif（只選一刀）",
        visuals: [
          {
            heading: "兩道獨立 if（會發生連扣）",
            badge: "連環觸發",
            tone: "bad",
            diagram: [
              "p = 1100 → 命中 if p>=1000 → p 變 700",
              "        → 繼續檢查 if p>=700 (700>=700!) → 再減 100 = 600",
              "對比 p = 1050 → 減 400 = 650 (沒過第二刀，反而比 1100 貴!)",
            ],
            caption: "原本價格越高，扣完卻出現反轉現象（單調性破壞）。",
          },
          {
            heading: "if-elif 區間從嚴到寬",
            badge: "正確結構",
            tone: "good",
            diagram: [
              "if p >= 1000: return p - 400   (1100 → 700 結束)",
              "elif p >= 700: return p - 100  (只攔 700..999)",
              "分數等第同樣要由高排到低：>=90, >=80, >=70, >=60",
            ],
            caption: "互斥條件用 elif，且較嚴格（範圍較小）的條件放最上方。",
          },
        ],
        exampleBridge: "下一步看 pay(1050) 與 pay(1100) 執行路徑，後面實驗室也能即時拉分數測 Q17。",
        relatedRef: "0915-Q17",
      },
      code: `def pay(p):
    if p >= 1000:
        p -= 400
    if p >= 700:
        p -= 100
    return p
print(pay(1050), pay(1100))`,
      rule: "互斥折扣要用 elif；改為獨立 if 時，前段扣款後的數值會直接影響下一道門檻！",
      predictQuestion: "p = 1050 與 p = 1100 分別扣完後，哪一個付得比較少？",
      predictOptions: [
        { label: "pay(1050) = 650 較少", isCorrect: false, why: "1050 減 400 為 650 (<700)，沒觸發第二刀；1100 減 400 剩 700 會再被砍 100！" },
        { label: "pay(1100) = 600 反而較少", isCorrect: true, why: "1100 >= 1000 減 400 變 700，剛好再觸發 if p >= 700 變 600。" },
      ],
      steps: [
        { line: 2, vars: { p: 1050 }, note: "測試 1050：進入 p >= 1000" },
        { line: 4, vars: { p: 650 }, note: "650 < 700，跳過第二個 if，回傳 650" },
        { line: 2, vars: { p: 1100 }, note: "測試 1100：進入 p >= 1000 減為 700" },
        { line: 5, vars: { p: 600 }, note: "700 >= 700 再減 100 變成 600" },
        { line: 7, vars: { out: "650 600" }, output: "650 600", note: "印出 650 600" },
      ],
    },
  ],

  "loops-range": [
    {
      id: "lr-range-bound",
      syllabusTag: "重複控制結構",
      title: "range 左閉右開與負步長次數公式",
      mentalModel: ["含 start、永遠不含 stop", "正步長：x < stop 才繼續", "負步長：x > stop 且 step < 0"],
      teachSlide: {
        bigIdea: "range(start, stop, step) 遵守「包含起點 start、永遠不包含終點 stop」，遇上邊界題只要寫出頭兩項與末兩項立刻現形。",
        plainPoints: [
          "正步長（如 `step = 5`）：必須滿足 `x < stop` 才會印出，所以 `range(0, 100, 5)` 最後一個數是 `95`，不是 `100`。",
          "如果想湊齊 `0, 5, 10, ..., 100` 共 21 個數，stop 必須「多退一格以上」（例如 `101` 或 `105`）。",
          "負步長（如 `range(6, 0, -1)`）：`step < 0` 時換成 `x > stop`，因此停在 `1`，不會出現 `0`；寫 `range(6, 0, +1)` 則一輪都不會跑！",
        ],
        compareTitle: "左閉右開邊界與負步長判斷",
        visuals: [
          {
            heading: "只換 start 或漏給負步長",
            badge: "差一陷阱",
            tone: "bad",
            diagram: [
              "range(5, 100, 5)  → 5, 10, ..., 95  (共 19 項，漏了 0)",
              "range(6, 0)       → step 預設為 +1 → 空串列 [] (0 圈!)",
            ],
            caption: "起點從 5 開始少掉 0，終點沒加過 100 又少掉 100。",
          },
          {
            heading: "頭尾對點檢驗法 [start, stop)",
            badge: "正解心法",
            tone: "good",
            diagram: [
              "range(0, 100, 5)   → [0, 5, ..., 95]  (20 項)",
              "range(0, 101, 5)   → [0, 5, ..., 100] (21 項，含 100)",
              "range(6, 0, -1)    → [6, 5, 4, 3, 2, 1] (嚴格大於 0)",
            ],
            caption: "永遠先寫出第一項與最後一個滿足停機條件的數字。",
          },
        ],
        exampleBridge: "下一步追蹤 `a`, `b`, `c` 的實際長度與頭尾元素對照。",
        relatedRef: "0915-Q26",
      },
      code: `a = list(range(0, 100, 5))
b = list(range(5, 100, 5))
c = list(range(6, 0, -1))
print(len(a), len(b), c[0], c[-1])`,
      rule: "寫出頭尾兩項就能秒抓差 1 錯誤：range(start, stop, step) 永遠停在抵達 stop 之前。",
      predictQuestion: "len(a) 與 len(b) 差了幾個元素？",
      predictOptions: [
        { label: "a 有 20 個、b 有 19 個（差 1）", isCorrect: true, why: "a 從 0..95 共 20 個；b 少了 0 也少了 100 只剩 19 個。" },
        { label: "兩者都是 20 個", isCorrect: false, why: "b = range(5, 100, 5) 停在 95，比 0..95 少了起點 0。" },
      ],
      steps: [
        { line: 1, vars: { "a[0]": 0, "a[-1]": 95, "len(a)": 20 }, note: "0 到 95 每隔 5 共 20 個" },
        { line: 2, vars: { "b[0]": 5, "b[-1]": 95, "len(b)": 19 }, note: "從 5 到 95 只剩 19 個" },
        { line: 3, vars: { c: [6, 5, 4, 3, 2, 1] }, note: "負步長停在 stop=0 之前的 1" },
        { line: 4, vars: { out: "20 19 6 1" }, output: "20 19 6 1", note: "輸出 20 19 6 1" },
      ],
    },
    {
      id: "lr-for-else",
      syllabusTag: "迴圈流程控制",
      title: "continue、break 與 for...else 規則",
      mentalModel: ["continue：直接進下一輪", "break：立刻中止整條迴圈", "else：沒遇過 break 才執行"],
      teachSlide: {
        bigIdea: "break 與 continue 都影響迴圈跳轉；Python 獨有的 for...else 不是「沒進迴圈才執行」，而是「正常跑完沒被 break 打斷才執行」。",
        plainPoints: [
          "`continue` 像「跳過這一關」：下方還沒跑的程式碼都不算，直接拿**下一個數字**從頭再來。",
          "`break` 像「緊急逃生門」：整條迴圈立刻結束，並連帶跳過下方的 `else:` 區塊！",
          "把 `for...else` 看成 `for...no-break` 就不會誤會：只要中途有踩到 `break`，`else:` 就絕對不會亮燈。",
        ],
        compareTitle: "正常結束 vs break 打斷",
        visuals: [
          {
            heading: "遇見 break：直接繞過 else",
            badge: "打斷退出",
            tone: "bad",
            diagram: [
              "x=1 → s=1  (continue 跳過 x=2)",
              "x=3 → s=4 (>= 4) → 執行 break!",
              "                   └──── 跳過 else: s += 100 ──▶ print(4)",
            ],
            caption: "一旦執行 break，連同後方的 else 一起離開。",
          },
          {
            heading: "安全跑完全部元素：進入 else",
            badge: "no-break",
            tone: "good",
            diagram: [
              "若改成條件 s >= 99:",
              "x=1(1) → x=3(4) → x=5(9) 全程未遇 break",
              "迴圈自然結束 ──▶ 進入 else: s += 100 ──▶ 109",
            ],
            caption: "只有全程沒執行 break 時，else 才會在收尾跑一次。",
          },
        ],
        exampleBridge: "下一步逐步追蹤 x=1..5 與 s 的變化，看第 7 行如何跨過 else。",
        relatedRef: "SIM-05",
      },
      code: `s = 0
for x in range(1, 6):
    if x % 2 == 0:
        continue
    s += x
    if s >= 4:
        break
else:
    s += 100
print(s)`,
      rule: "Python 的 for...else 不是「迴圈沒跑才進」，而是「正常跑完沒觸發 break 才進」。",
      predictQuestion: "這段程式最終會印出 4 還是 104？",
      predictOptions: [
        { label: "4", isCorrect: true, why: "x=1 (s=1), x=3 (s=4 >= 4) 觸發 break，跳過 else。" },
        { label: "104", isCorrect: false, why: "由於觸發了第 7 行的 break，第 8 行的 else 不會執行。" },
      ],
      steps: [
        { line: 5, vars: { x: 1, s: 1 }, note: "x=1 奇數累加 s = 1" },
        { line: 4, vars: { x: 2, s: 1 }, note: "x=2 偶數觸發 continue 跳過" },
        { line: 5, vars: { x: 3, s: 4 }, note: "x=3 累加得 s = 4 (>= 4)" },
        { line: 7, vars: { s: 4 }, note: "執行 break 跳出迴圈並略過 else" },
        { line: 10, vars: { s: 4 }, output: "4", note: "印出 4" },
      ],
    },
    {
      id: "lr-digit-while",
      syllabusTag: "重複・效能分析",
      title: "while 整數拆位與內層起點變動次數",
      mentalModel: ["n % 10 取最右個位", "n //= 10 消去個位", "隨外層 i 變動時應分段計數"],
      teachSlide: {
        bigIdea: "「% 10 與 //= 10」就像從最右邊剝洋蔥，一次剝下個位數；計算未知次數的 while 迴圈時，寫成小表格比憑感覺猜更快。",
        plainPoints: [
          "取個位數靠 `n % 10`，砍掉個位數靠 `n //= 10`，因此讀出來的順序永遠是**由右到左（個→十→百→千）**。",
          "當迴圈終止條件不是固定 `+1`（例如 `j *= 2` 倍增，或外層 `i` 改變內層起點），不要套 `n²` 硬猜。",
          "把 `i = 1, 2, 3, ...` 每一輪內層跑幾次列成橫排加起來，30 秒就能拿到精準執行次數。",
        ],
        compareTitle: "右向左拆位流程 vs 計數心法",
        visuals: [
          {
            heading: "由右向左剝除個位數",
            badge: "拆位模型",
            tone: "accent",
            diagram: [
              "n = 2594  ──▶  % 10 拿 [4]  ──▶  //= 10 剩 259",
              "n = 259   ──▶  % 10 拿 [9]  ──▶  //= 10 剩 25",
              "n = 25    ──▶  % 10 拿 [5]  ──▶  2  ──▶ 最後剩 0 停機",
            ],
            caption: "結果串列是倒序 [4, 9, 5, 2]，不是 [2, 5, 9, 4]。",
          },
          {
            heading: "變數邊界／倍增迴圈手寫小表",
            badge: "計數技巧",
            tone: "good",
            diagram: [
              "如 for i in range(1, 9): j=i; while j<=8: cnt+=1; j*=2",
              "i=1:(1,2,4,8)=4次  i=2:(2,4,8)=3次  i=3,4:(2次×2)",
              "i=5..8:(1次×4)   ⇒  總和 4+3+2+2+1+1+1+1 = 15",
            ],
            caption: "依外層分組寫小表，完全不怕倍增或變數起步的次數題。",
          },
        ],
        exampleBridge: "下一步透過 `n = 2594` 看每輪 `n` 如何縮短並壓入 `out`。",
        relatedRef: "SIM-06",
      },
      code: `n, out = 2594, []
while n > 0:
    out.append(n % 10)
    n //= 10
print(out)`,
      rule: "% 10 與 //= 10 是「由右向左」取出數字，與從左向右讀字串順序相反。",
      predictQuestion: "out 的內容順序為何？",
      predictOptions: [
        { label: "[2, 5, 9, 4]", isCorrect: false, why: "2594 % 10 第一輪拿到的最右邊的 4。" },
        { label: "[4, 9, 5, 2]", isCorrect: true, why: "每次先取個位數，依序放入 4 → 9 → 5 → 2。" },
      ],
      steps: [
        { line: 3, vars: { n: 2594, digit: 4, out: [4] }, note: "第 1 輪取個位 4" },
        { line: 3, vars: { n: 259, digit: 9, out: [4, 9] }, note: "第 2 輪取 9" },
        { line: 3, vars: { n: 25, digit: 5, out: [4, 9, 5] }, note: "第 3 輪取 5" },
        { line: 3, vars: { n: 2, digit: 2, out: [4, 9, 5, 2] }, note: "第 4 輪取 2，隨後 n 變 0 停機" },
        { line: 5, vars: { out: [4, 9, 5, 2] }, output: "[4, 9, 5, 2]", note: "印出 [4, 9, 5, 2]" },
      ],
    },
  ],

  "lists-grid": [
    {
      id: "lg-alias-trap",
      syllabusTag: "串列與參考別名",
      title: "[[0]*3]*3 淺拷貝別名 vs 重新賦值",
      mentalModel: ["[row] * 3 複製的是參考", "改 element g[0][1] 連坐三列", "改整列 g[1] = [...] 才脫離"],
      teachSlide: {
        bigIdea: "用 [[0]*3]*3 建二維串列，三列其實指向記憶體裡「同一份」串列；只有重新指定整列 g[1] = 新串列 才會脫離連坐！",
        plainPoints: [
          "外層的 `* 3` 不會幫你複製出三條獨立的 `[0, 0, 0]`，它只複製了**三個指向同一張紙的地址**。",
          "所以改一格 `g[0][1] = 5` 時，你是在修改那張共同紙張上的第 2 格，三列看過去全部變成 5！",
          "但寫成 `g[1] = [1, 2, 3]` 時，等同把第 1 列的手改成「指向一張全新紙張」，原本 `g[0]` 與 `g[2]` 仍綁在一起。",
        ],
        compareTitle: "共用一張紙（淺拷貝）vs 生成器獨立三張紙",
        visuals: [
          {
            heading: "g = [[0] * 3] * 3（三列共用）",
            badge: "連坐別名",
            tone: "bad",
            diagram: [
              "g[0] ──┐",
              "g[1] ──┼──▶ [ 0,  0,  0 ]   (改 g[0][1] 三列都變)",
              "g[2] ──┘",
              "若 g[1] = [1,2,3] → g[1] 改指新紙，g[0],g[2] 仍連坐！",
            ],
            caption: "考試最愛先連坐累加兩次，中間再插入一列重新指派。",
          },
          {
            heading: "[[0]*3 for _ in range(3)]（正確）",
            badge: "三列獨立",
            tone: "good",
            diagram: [
              "g[0] ───▶ [ 0, 5, 0 ]",
              "g[1] ───▶ [ 0, 0, 0 ]   (每列都是全新建立)",
              "g[2] ───▶ [ 0, 3, 0 ]",
            ],
            caption: "用串列生成式跑 for 迴圈，每一列才會擁有各自獨立空間。",
          },
        ],
        exampleBridge: "下一步看第 2～4 行指標如何變化，親眼見證為何輸出是 8 2 8。",
        relatedRef: "SIM-09",
      },
      code: `g = [[0] * 3] * 3
g[0][1] = 5
g[2][1] += 3
g[1] = [1, 2, 3]
print(g[0][1], g[1][1], g[2][1])`,
      rule: "建立獨立二維陣列一定要用 [[0]*c for _ in range(r)]，不能用乘號複製內層串列！",
      predictQuestion: "第 4 行執行後，g[0][1] 與 g[1][1] 分別是多少？",
      predictOptions: [
        { label: "8 與 2", isCorrect: true, why: "g[0] 與 g[2] 仍共用同一列（值 8），g[1] 已重綁成獨立串列 [1,2,3]。" },
        { label: "5 與 2", isCorrect: false, why: "第 3 行透過 g[2][1] += 3 也加進了 g[0] 所共用的串列中。" },
        { label: "2 與 2", isCorrect: false, why: "g[1] = [1, 2, 3] 只改變 g[1] 參考位置，不會覆寫原本的共享串列。" },
      ],
      steps: [
        { line: 1, vars: { g: "3 pointers -> same [0,0,0]" }, note: "[[0]*3]*3 使三列指向同一份串列物件" },
        { line: 2, vars: { shared: [0, 5, 0] }, note: "g[0][1]=5 同時改到 g[0], g[1], g[2]" },
        { line: 3, vars: { shared: [0, 8, 0] }, note: "g[2][1]+=3 再把共用位置加為 8" },
        { line: 4, vars: { "g[0]": [0, 8, 0], "g[1]": [1, 2, 3], "g[2]": [0, 8, 0] }, note: "g[1] 切換指向全新串列 [1, 2, 3]" },
        { line: 5, vars: { out: "8 2 8" }, output: "8 2 8", note: "印出 8 2 8" },
      ],
    },
    {
      id: "lg-neg-slice",
      syllabusTag: "陣列與切片",
      title: "負索引切片產生獨立複本",
      mentalModel: ["切片一律回傳新串列", "a[-2] 指向倒數第 2 個", "stop=0 時不含索引 0"],
      teachSlide: {
        bigIdea: "寫 `b = a[...]` 切片會直接切出一份全新複本串列（像影印一份新考卷），而且負索引只要先換算成正整數位置就絕不出錯。",
        plainPoints: [
          "遇到 `b = a`（沒括號切片）時，兩個名字共用同一個串列；但一旦寫成 `b = a[:]` 或 `b = a[-2:0:-2]`，就是影印成全新串列。",
          "長度為 7 時，`a[-2]` 等於正索引 `7 - 2 = 5`；只要先把負索引全換成正索引，接下來規則就和 `range(5, 0, -2)` 一模一樣！",
          "停在 `stop = 0`（不含 0），因此抽出索引 `[5, 3, 1]`，原本的 `a[0]`（10）不會被收進來。",
        ],
        compareTitle: "直接賦值（同一份）vs 切片賦值（影印複本）",
        visuals: [
          {
            heading: "b = a（沒有切片：共用修改）",
            badge: "同物件",
            tone: "bad",
            diagram: [
              "a, b ───▶ [10, 20, 30, ...]",
              "改 b[0] = 99  ⇒  a[0] 也跟著變成 99",
            ],
            caption: "直接等號指派只是多貼一個標籤在原陣列上。",
          },
          {
            heading: "b = a[-2:0:-2]（影印新串列）",
            badge: "獨立複本",
            tone: "good",
            diagram: [
              "索引對照：0:10  1:20  2:30  3:40  4:50  5:60  6:70",
              "起點 -2 = 5，步長 -2，停在 >0 ⇒ 拿 idx 5, 3, 1",
              "b = [60, 40, 20]（全新複本）⇒ 改 b[0]=99 不傷 a",
            ],
            caption: "先換成正索引 5→3→1，再確認改複本不會影響原陣列。",
          },
        ],
        exampleBridge: "下一步追蹤 `a[-2:0:-2]` 的擷取與修改過程。",
        relatedRef: "SIM-10",
      },
      code: `a = [10, 20, 30, 40, 50, 60, 70]
b = a[-2:0:-2]
b[0] = 99
print(a[-2], b)`,
      rule: "對切片 b 的元素進行修改，絕對不會影響原本的串列 a（整數等不可變元素彼此完全獨立）。",
      predictQuestion: "最後印出的 a[-2] 是 99 還是 60？",
      predictOptions: [
        { label: "60，且 b = [99, 40, 20]", isCorrect: true, why: "切片取出索引 5, 3, 1 成獨立複本 [60, 40, 20]，改 b[0] 不影響 a。" },
        { label: "99，且 b = [99, 40, 20]", isCorrect: false, why: "切片會複製一份新串列，不會像直接 b = a 一樣共用別名。" },
      ],
      steps: [
        { line: 2, vars: { idxs: "5, 3, 1", b: [60, 40, 20] }, note: "從倒數第 2 格 (idx 5) 每次 -2 停在 idx 0 之前" },
        { line: 3, vars: { b: [99, 40, 20], "a[5]": 60 }, note: "修改複本 b[0]=99，原陣列 a 不動" },
        { line: 4, vars: { out: "60 [99, 40, 20]" }, output: "60 [99, 40, 20]", note: "輸出 60 [99, 40, 20]" },
      ],
    },
    {
      id: "lg-matrix-prefix",
      syllabusTag: "二維陣列・前綴和",
      title: "順時針 90° 映射與區間和邊界",
      mentalModel: ["順時針：(r, c) → (c, n-1-r)", "前綴和：a[R] - a[L]", "扣除包含 b[1..L]，保留 L+1..R"],
      teachSlide: {
        bigIdea: "二維矩陣旋轉考驗座標對應，前綴和區間考驗「扣過頭或沒扣到」；用左上角 `(0, 0)` 代入測公式，比死背規則快十倍。",
        plainPoints: [
          "把矩形順時針轉 90°：原本的「最左直欄 `(r, 0)`」會整個橫躺在「最上列 `(0, ?)`」，且越靠下面（`r` 越大）的數字翻到越左邊！所以 `(r, c) → (c, n-1-r)`。",
          "一維前綴和若 `a[k] = b[1] + ... + b[k]`，算 `a[R] - a[L]` 時會剛好把 `b[1..L]` 全部扣掉，剩下的是 **`b[L+1]..b[R]`**（不含 `b[L]`！）。",
          "想求閉區間 `[L, R]` 總和時，記得改減 `a[L-1]`。",
        ],
        compareTitle: "順時針座標反推 vs 逆時針區別",
        visuals: [
          {
            heading: "2×2 矩陣翻轉直觀對照",
            badge: "座標對應",
            tone: "accent",
            diagram: [
              "原矩陣：  [ 1,  2 ]     順時針轉 90°：  [ 3,  1 ]",
              "          [ 3,  4 ]                     [ 4,  2 ]",
              "(0,0)的1 移到右上 (0,1)；(1,0)的3 移到左上 (0,0)",
            ],
            caption: "帶一個不對稱邊角 (1, 0) 代進選項公式，10 秒篩掉錯誤選項。",
          },
          {
            heading: "前綴和相減留下的區間",
            badge: "Q30 重點",
            tone: "good",
            diagram: [
              "a[R] = b[1] + ... + b[L] + b[L+1] + ... + b[R]",
              "a[L] = b[1] + ... + b[L]",
              "相減 a[R] - a[L] = b[L+1] + ... + b[R]  (左開右閉!)",
            ],
            caption: "注意左端 L 是被整個減掉的，並不在餘下的和裡面。",
          },
        ],
        exampleBridge: "下一步追蹤 `res[c][1-r] = mat[r][c]` 如何把 `[[1,2],[3,4]]` 翻成 `[[3,1],[4,2]]`。",
        relatedRef: "0915-Q30",
      },
      code: `mat = [[1, 2], [3, 4]]
res = [[0]*2 for _ in range(2)]
for r in range(2):
    for c in range(2):
        res[c][1 - r] = mat[r][c]
print(res)`,
      rule: "考場忘記旋轉公式時，直接代左上 (0,0) → 右上 (0, n-1) 檢查座標對不對最快。",
      predictQuestion: "2×2 矩陣 [[1, 2], [3, 4]] 順時針轉 90° 後第一列為何？",
      predictOptions: [
        { label: "[3, 1]", isCorrect: true, why: "原本左側直欄 [3, 1]（由下而上）翻上來變成最上方第一列。" },
        { label: "[2, 4]", isCorrect: false, why: "[2, 4] 是「逆時針」旋轉 90° 後的第一列。" },
      ],
      steps: [
        { line: 5, vars: { r: 0, c: 0, target: "res[0][1]=1" }, note: "(0,0) 的 1 移至右上 (0,1)" },
        { line: 5, vars: { r: 1, c: 0, target: "res[0][0]=3" }, note: "(1,0) 的 3 移至左上 (0,0)" },
        { line: 6, vars: { res: "[[3, 1], [4, 2]]" }, output: "[[3, 1], [4, 2]]", note: "完成順時針旋轉 90°" },
      ],
    },
  ],

  "functions-recursion": [
    {
      id: "fr-scope-mut",
      syllabusTag: "函式與模組化",
      title: "參數傳遞：不可變重綁 vs 可變原地修改",
      mentalModel: ["區域重賦值 (=) 換新對象", "呼叫方法 (.append) 改同物件", "兩者混用只影響切換前"],
      teachSlide: {
        bigIdea: "把物件傳進函式時，「呼叫 .append() 修改內容」會真正改到外層；「用 = 重新指派名稱」只是把函式內的便利貼撕下來貼到新物件！",
        plainPoints: [
          "整數 `num += 10` 本質是產生新整數並重貼標籤 `num`，所以外層的 `x` 完全不受影響。",
          "串列 `arr` 在還沒重綁前，與外層 `lst` 貼在**同一個串列**上，因此 `arr.append(...)` 會直接把東西塞進外層 `lst`。",
          "一旦看到 `arr = [99]`（等號左邊直接寫參數名），從這行開始區域 `arr` 就跟外層脫鉤，後面再 append 都只發生在新的區域串列。",
        ],
        compareTitle: "原地改內容 (.append) vs 重新綁標籤 (=)",
        visuals: [
          {
            heading: "第 3 行：arr.append(15) 時仍共享",
            badge: "改到外層",
            tone: "accent",
            diagram: [
              "lst (外) ──┐",
              "          ├──▶ [ 1 ]  ──(.append)──▶ [ 1, 15 ]",
              "arr (內) ──┘",
            ],
            caption: "透過共同參考就地新增元素，外層 lst 直接變成 [1, 15]。",
          },
          {
            heading: "第 4 行：arr = [99] 貼到新紙張",
            badge: "當場脫鉤",
            tone: "good",
            diagram: [
              "lst (外) ───▶ [ 1, 15 ]   (不再受後續影響)",
              "arr (內) ───▶ [ 99 ] ──(.append(0))──▶ [ 99, 0 ]",
            ],
            caption: "只要參數名稱被「=」重新指派，外層串列就此安全脫身。",
          },
        ],
        exampleBridge: "下一步逐行看第 3 行與第 4 行之間參考線如何切換。",
        relatedRef: "SIM-13",
      },
      code: `def f(num, arr):
    num += 10
    arr.append(num)
    arr = [99]
    arr.append(0)
x, lst = 5, [1]
f(x, lst)
print(x, lst)`,
      rule: "看到參數名稱被「=」重新指派新東西（如 arr = [99]），那一刻起它就與外層變數脫鉤。",
      predictQuestion: "呼叫 f(x, lst) 結束後，外層的 lst 會是什麼？",
      predictOptions: [
        { label: "[1, 15]", isCorrect: true, why: "第 3 行的 append(15) 先改了外層物件；第 4 行的 = [99] 只改區域參數指向。" },
        { label: "[99, 0]", isCorrect: false, why: "函式內重新指定 arr = [99] 不會覆寫外部的 lst。" },
      ],
      steps: [
        { line: 2, vars: { num: 15, x: 5 }, note: "num 指向新整數 15，外層 x 仍是 5" },
        { line: 3, vars: { lst: [1, 15] }, note: "第 3 行透過共同參考原地加 15" },
        { line: 4, vars: { local_arr: [99, 0], lst: [1, 15] }, note: "第 4-5 行只改動區域名稱指向的新串列" },
        { line: 8, vars: { x: 5, lst: [1, 15] }, output: "5 [1, 15]", note: "印出 5 [1, 15]" },
      ],
    },
    {
      id: "fr-call-stack",
      syllabusTag: "呼叫堆疊・遞迴",
      title: "去程執行 vs 回程折返（轉二進位實例）",
      mentalModel: ["呼叫前：由淺到深去程執行", "呼叫後：暫停等待子層返回", "觸底回傳後：LIFO 逆序執行"],
      teachSlide: {
        bigIdea: "遞迴就像疊盤子（呼叫堆疊 Call Stack）：寫在遞迴呼叫「前面」的事一路往下做；寫在「後面」的事全部先欠著，等觸底回來再倒序吐出來！",
        plainPoints: [
          "遇到 `conv(n // 2)` 時，目前這一層會**停在半空中**，把還沒跑的 `print(...)` 壓進堆疊等下一層回來。",
          "最深層 `conv(1)` 一旦執行完 `conv(0)` 返回，最先印出 `1 % 2 = 1`，然後才層層退回 `conv(3) → conv(6) → conv(13)`。",
          "因此把 `print` 放在遞迴「後面」印出來的是反過來的二進位 `1101`（若放在前面則會是 `1011`）。",
        ],
        compareTitle: "去程壓疊（往下存）vs 回程吐字（倒序印）",
        visuals: [
          {
            heading: "去程階段：只呼叫、還沒印出",
            badge: "往下壓疊",
            tone: "accent",
            diagram: [
              "conv(13)  ──▶ 暫停 (欠 print 1)",
              "  └─ conv(6)  ──▶ 暫停 (欠 print 0)",
              "       └─ conv(3)  ──▶ 暫停 (欠 print 1)",
              "            └─ conv(1)  ──▶ conv(0) 觸底返回!",
            ],
            caption: "所有 print 都被鎖在每一層呼叫的下半段還沒執行。",
          },
          {
            heading: "回程折返：從最深層一層層清債",
            badge: "倒序印出",
            tone: "good",
            diagram: [
              "最先醒來：conv(1)  印 '1'",
              "退回上層：conv(3)  印 '1'",
              "退回上層：conv(6)  印 '0'",
              "最後退回：conv(13) 印 '1'   ⇒   總輸出 1101",
            ],
            caption: "印出順序恰好是呼叫順序的鏡像倒轉。",
          },
        ],
        exampleBridge: "下一步追蹤 `conv(13)` 堆疊高度變化，stage 3 還有 Q8 雙遞迴堆疊塔。",
        relatedRef: "0915-Q8",
      },
      code: `def conv(n):
    if n > 0:
        conv(n // 2)
        print(n % 2, end="")
conv(13)`,
      rule: "印出或乘算放在「遞迴呼叫之後」，就會先深入到底再從最深層一層一層吐回來。",
      predictQuestion: "conv(13) 的輸出為何？（13//2 餘 1、6//2 餘 0、3//2 餘 1、1//2 餘 1）",
      predictOptions: [
        { label: "1101", isCorrect: true, why: "print 在遞迴之後，最深層 conv(1) 的 1 最先印出，倒推為 1101。" },
        { label: "1011", isCorrect: false, why: "若把 print 寫在 conv(n // 2) 之前才會印出由低位到高位的 1011。" },
      ],
      steps: [
        { line: 3, vars: { n: 13 }, stack: ["conv(13)"], note: "去程壓入 conv(13)，先去呼叫 conv(6)" },
        { line: 3, vars: { n: 6 }, stack: ["conv(13)", "conv(6)", "conv(3)", "conv(1)"], note: "壓疊到底層 conv(1) 再呼叫 conv(0)" },
        { line: 4, vars: { n: 1 }, stack: ["conv(13)", "conv(6)", "conv(3)", "conv(1)"], output: "1", note: "conv(0) 直接返回，conv(1) 最先印出 1" },
        { line: 4, vars: { n: 13 }, stack: ["conv(13)"], output: "1101", note: "依序退回印出 1 → 1 → 0 → 1，完成 1101" },
      ],
    },
    {
      id: "fr-base-case",
      syllabusTag: "遞迴基底條件",
      title: "單位元素錯置造成全盤歸零（Q11 模型）",
      mentalModel: ["檢查最後一層呼叫是否進分支", "乘法單位元素為 1、加法為 0", "不會無窮遞迴，但可能乘上 0"],
      teachSlide: {
        bigIdea: "遞迴條件多一個等號（`n >= 0` 寫成含 0），不代表會無窮遞迴；在階乘這種連乘函式裡，多乘一層 `0` 會把前面所有辛苦算的乘積整串歸零！",
        plainPoints: [
          "遇到階乘遞迴錯誤，先檢驗「最後一格合法邊界」到底算出了什麼，不要一看到錯誤就直接猜無限遞迴。",
          "在 `if n >= 0:` 下，`fun(0)` 會算成 `0 * fun(-1)`；而 `fun(-1)` 不進 if 直接回傳預設 `1` **安全停機**。",
          "停機沒問題，但最後這顆 `fun(0) = 0` 會沿著乘法一路往上乘：`1 * 0 = 0`、`2 * 0 = 0`……全部變 `0`！",
        ],
        compareTitle: "誤含 n=0 的歸零連乘 vs 正確停止條件",
        visuals: [
          {
            heading: "if n >= 0: （誤把 0 拉進乘法）",
            badge: "全盤歸零",
            tone: "bad",
            diagram: [
              "fun(4) = 4 * fun(3) = 4 * 3 * 2 * 1 * fun(0)",
              "fun(0) = 0 * fun(-1) = 0 * 1 = 0  (停在 -1!)",
              "回乘： 4 * 3 * 2 * 1 * 0  =  0",
            ],
            caption: "不會當機（RecursionError），而是整題穩穩算成 0。",
          },
          {
            heading: "if n > 0: （或設 fac = 1 擋在 0）",
            badge: "正確階乘",
            tone: "good",
            diagram: [
              "fun(4) = 4 * 3 * 2 * 1 * fun(0)",
              "n=0 不滿足 n > 0  ⇒  fun(0) 直接回傳 fac = 1",
              "回乘： 4 * 3 * 2 * 1 * 1  =  24",
            ],
            caption: "乘法的基底單位元素永遠是 1，且 0 不能進乘式。",
          },
        ],
        exampleBridge: "下一步追蹤 `fun(4)` 如何一路安全停在 `n = -1` 卻把結果乘成 `0`。",
        relatedRef: "0915-Q11",
      },
      code: `def fun(n):
    fac = 1
    if n >= 0:
        fac = n * fun(n - 1)
    return fac
print(fun(4))`,
      rule: "看懂停機邊界：n=-1 不滿足 n>=0 故不會無窮遞迴，但多算的 fun(0) 把全部乘積變成 0。",
      predictQuestion: "fun(4) 會陷入無窮迴圈，還是算出特定整數？",
      predictOptions: [
        { label: "回傳 0（不會無窮迴圈）", isCorrect: true, why: "fun(0) 進入 if 後算出 0 * fun(-1) = 0，外層整串連乘跟著歸零。" },
        { label: "回傳 24", isCorrect: false, why: "要將條件寫成 n > 0 讓 fun(0) 直接回傳 1，才會得到 24。" },
      ],
      steps: [
        { line: 4, vars: { chain: "4 * fun(3) * ... * fun(0)" }, note: "n=4..1 逐層展開往下乘法" },
        { line: 3, vars: { n: 0 }, note: "關鍵錯誤：n=0 仍滿足 n >= 0 進入分支！" },
        { line: 5, vars: { "fun(-1)": 1, "fun(0)": 0 }, note: "fun(-1) 回傳 1 停止，但 fun(0)=0*1=0" },
        { line: 6, vars: { "fun(4)": 0 }, output: "0", note: "整串乘以 0 後輸出 0" },
      ],
    },
    {
      id: "fr-tree-table",
      syllabusTag: "遞迴・複雜度",
      title: "樹狀遞迴填表：區分回傳值 vs 呼叫次數",
      mentalModel: ["回傳值 F(n) = F(n-1) + F(n-2)", "呼叫次數多一個 + 1（自己）", "由 n=0 往上畫小表最精準"],
      teachSlide: {
        bigIdea: "雙分支遞迴（樹狀遞迴）只要從最小數字「由左向右畫小表」就能秒殺；千萬別把「算出來的回傳值 F(n)」和「進入函式的總次數 C(n)」混為一談！",
        plainPoints: [
          "考 `F(n) = F(n-2) + F(n-3)`（像 APCS Q16）或費氏數列時，畫樹狀圖很容易重複計算或漏支線。",
          "改用**由小到大橫向填表**：先填死底端值（如 n=0, n=1），下一格直接加左邊兩格，完全零出錯。",
          "若題目改問「**呼叫幾次**函式？」，在兩棵子樹相加後，別忘了加上**「+ 1」（目前進入這層的自己）**！",
        ],
        compareTitle: "回傳數值 F(n) vs 呼叫總次數 C(n)",
        visuals: [
          {
            heading: "只畫數值表（由小往大加）",
            badge: "回傳值 F",
            tone: "accent",
            diagram: [
              "n :   0    1    2    3    4    5",
              "F :   0    1    1    2    3    5",
              "規律：  F(n) = F(n-1) + F(n-2)",
            ],
            caption: "直接看表就能秒讀 F(5) = 5。",
          },
          {
            heading: "算呼叫次數表（多加上自己 +1）",
            badge: "呼叫次數 C",
            tone: "good",
            diagram: [
              "n :   0    1    2    3    4    5",
              "C :   1    1    3    5    9   15",
              "規律：  C(n) = C(n-1) + C(n-2) + 1  (基底進來 1 次)",
            ],
            caption: "每次進入函式先算自己 1 次，所以 C(5) = 9 + 5 + 1 = 15。",
          },
        ],
        exampleBridge: "下一步用 `fib(5)` 驗證回傳 `5` 與呼叫 `15` 次的差異。",
        relatedRef: "0915-Q16",
      },
      code: `calls = 0
def fib(n):
    global calls
    calls += 1
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)
print(fib(5), calls)`,
      rule: "問「執行次數 / 呼叫幾次」時，遞推公式記得在兩個子樹後面加上「+ 1（目前這一層）」。",
      predictQuestion: "呼叫 fib(5) 時，總共進入 fib() 函式幾次？",
      predictOptions: [
        { label: "5 次", isCorrect: false, why: "5 是 fib(5) 的回傳數值，並非進入函式的次數。" },
        { label: "15 次", isCorrect: true, why: "C(0)=1, C(1)=1, C(2)=3, C(3)=5, C(4)=9, C(5)=15。" },
      ],
      steps: [
        { line: 5, vars: { "C(0)": 1, "C(1)": 1 }, note: "葉節點基底各計 1 次" },
        { line: 7, vars: { "C(2)": 3, "C(3)": 5, "C(4)": 9 }, note: "套用 C(n) = C(n-1) + C(n-2) + 1 向上累計" },
        { line: 8, vars: { "fib(5)": 5, calls: 15 }, output: "5 15", note: "總計呼叫 15 次、回傳 5" },
      ],
    },
  ],

  "algorithms-complexity": [
    {
      id: "ac-stack-rpn",
      syllabusTag: "基礎資料結構・堆疊",
      title: "堆疊 (LIFO) 後序求值的彈出順序",
      mentalModel: ["遇到數字：push 進堆疊", "遇到運算子：先彈右運算元 b", "減與除算 a - b，不可寫反"],
      teachSlide: {
        bigIdea: "堆疊（Stack）是「後進先出（LIFO）」的直立桶子：運算子抓兩個數時，先被倒出來的永遠是原本在右邊的數！",
        plainPoints: [
          "把算式轉成後序（如 `12 - 8` 寫成 `12 8 -`）時，左邊的 `12` 先壓進桶底，右邊的 `8` 後放上去壓在頂端。",
          "遇見 `-` 或 `/` 這種「不能交換左右順序」的運算子時，連做兩次 `.pop()`：",
          "第 1 次拿出來的是頂端右運算元 **`b = 8`**，第 2 次才是下面左運算元 **`a = 12`**，算 **`a - b = 4`** 才不會變成 `-4`。",
        ],
        compareTitle: "兩次 pop() 順序弄反 vs 正確左右對齊",
        visuals: [
          {
            heading: "寫錯成 pop() - pop()（弄反）",
            badge: "正負反轉",
            tone: "bad",
            diagram: [
              "堆疊由底到頂： [ 12 ,  8 ]",
              "第一次彈 8，第二次彈 12",
              "若直接算 8 - 12  ──▶  得到錯誤 -4！",
            ],
            caption: "遇到減法或除法會整題正負號／倒數全錯。",
          },
          {
            heading: "b = st.pop() ; a = st.pop() 算 a - b",
            badge: "後進先出",
            tone: "good",
            diagram: [
              "先壓入 a=12，後壓入 b=8  ⇒  頂端 = b",
              "第 1 次 pop → b = 8   |   第 2 次 pop → a = 12",
              "計算左減右： a - b = 12 - 8 = 4",
            ],
            caption: "先出來的永遠放右邊，後出來的放左邊。",
          },
        ],
        exampleBridge: "下一步追蹤 `[\"12\", \"3\", \"5\", \"+\", \"-\"]` 的堆疊進出順序。",
        relatedRef: "SIM-17",
      },
      code: `st = []
for t in ["12", "3", "5", "+", "-"]:
    if t in "+-":
        b, a = st.pop(), st.pop()
        st.append(a + b if t == "+" else a - b)
    else:
        st.append(int(t))
print(st[-1])`,
      rule: "a 比 b 早進入堆疊，所以執行兩次 pop() 時，第一次出來的是右運算元 b，第二次才是左運算元 a！",
      predictQuestion: "處理到 '-' 後，堆疊頂端是什麼數字？",
      predictOptions: [
        { label: "4", isCorrect: true, why: "3+5=8 推入後 st=[12, 8]；pop 出 b=8, a=12，計算 12 - 8 = 4。" },
        { label: "-4", isCorrect: false, why: "這是把兩次 pop() 順序弄反寫成 8 - 12 才會得到的誤算。" },
      ],
      steps: [
        { line: 7, vars: { t: "5", st: [12, 3, 5] }, note: "數字依序入疊：[12, 3, 5]" },
        { line: 5, vars: { t: "+", a: 3, b: 5, st: [12, 8] }, note: "3+5=8，堆疊剩下 [12, 8]" },
        { line: 4, vars: { t: "-", b: 8, a: 12 }, note: "先彈出 b=8，再彈出 a=12" },
        { line: 8, vars: { st: [4] }, output: "4", note: "算 a - b = 4，印出 4" },
      ],
    },
    {
      id: "ac-queue-fifo",
      syllabusTag: "基礎資料結構・佇列",
      title: "佇列 (FIFO) 雙指標與跨輪狀態",
      mentalModel: ["head 讀前端、tail 寫尾端", "未過條件則放回隊尾", "跨輪計數器沒重設會接續數"],
      teachSlide: {
        bigIdea: "佇列（Queue）是「先進先出（FIFO）」的排隊隊伍：用 `head` 從隊頭抽人、過關者用 `.append()` 接回隊尾；最重要是盯緊計數器 `cnt` 有沒有跨輪繼續算！",
        plainPoints: [
          "用陣列模擬佇列時，不用真的做耗時的 `pop(0)`，直接讓 `head += 1` 往前移就能表示抽走隊頭。",
          "如果這一輪結尾沒有多加一句 `cnt = 0`，原本數到 `cnt = 1` 的餘數會**直接跨到下一輪第一個人繼續數 `2`**（就像 APCS Q4！）。",
          "手算時建議直接把 `append` 到隊尾的元素續寫在原陣列後面，並在下方同步更新 `(head, cnt)`。",
        ],
        compareTitle: "每輪重數 vs 跨輪延續計數",
        visuals: [
          {
            heading: "只用一維陣列寫出延伸軌跡",
            badge: "手寫法",
            tone: "accent",
            diagram: [
              "初始： [1, 2, 3, 4]   head=0, cnt=0",
              "輪 1：讀 1(cnt=1丟) → 2(cnt=2接回) → 3(丟) → 4(接回)",
              "陣列變： [1, 2, 3, 4 | 2, 4]   head=4, cnt=0",
            ],
            caption: "續寫在 | 後方，馬上清楚知道下一輪要讀誰。",
          },
          {
            heading: "如果上一輪留下一點餘數 cnt=1",
            badge: "Q4 考點",
            tone: "good",
            diagram: [
              "若第 2 輪結束時總人數不是倍數，cnt 可能停在 1",
              "下輪第 1 個元素一進來：cnt 立刻 +1 變 2（保留!）",
              "停機條件：len(q) - head == 1 只剩一人",
            ],
            caption: "每一輪結束瞬間記下 cnt 值，才能算準跨輪誰活下來。",
          },
        ],
        exampleBridge: "下一步追蹤 `q=[1,2,3,4]` 雙指標走向，stage 3 也可逐輪看 Q4（30 人留誰）。",
        relatedRef: "0915-Q4",
      },
      code: `q = [1, 2, 3, 4]
head, cnt = 0, 0
while len(q) - head > 1:
    x = q[head]; head += 1; cnt += 1
    if cnt == 2:
        cnt = 0; q.append(x)
print(q[head])`,
      rule: "模擬佇列時，把放回隊尾的元素接在陣列後方寫出來，同時盯緊每輪結束時計數器 cnt 是否歸零。",
      predictQuestion: "每第 2 個元素留存重排，[1, 2, 3, 4] 最後留下的數字為何？",
      predictOptions: [
        { label: "4", isCorrect: true, why: "第一輪留 [2, 4]（cnt=0）；第二輪丟 2 留 4，最後只剩 [4]。" },
        { label: "2", isCorrect: false, why: "cnt=1 丟掉 2 後，讀到 4 時 cnt=2 會把 4 放回隊尾並結束。" },
      ],
      steps: [
        { line: 4, vars: { round: 1, cnt: 0, q: [1, 2, 3, 4, 2, 4], head: 4 }, note: "第 1 輪保留 2, 4，此時 head 指向 2、cnt=0" },
        { line: 4, vars: { round: 2, drop: 2, cnt: 1 }, note: "讀出 2 時 cnt=1，被丟棄" },
        { line: 6, vars: { round: 2, keep: 4, head: 6, cnt: 0 }, note: "讀出 4 時 cnt=2，放回 4 後只剩單元素停機" },
        { line: 7, vars: { ans: 4 }, output: "4", note: "印出 4" },
      ],
    },
    {
      id: "ac-user-type",
      syllabusTag: "自訂資料型態",
      title: "物件參考修改與指標繞過節點",
      mentalModel: ["p = a 共用同一顆頭物件", "p.next.val 改的是第 2 顆內容", "p.next = p.next.next 斷開第 2 顆"],
      teachSlide: {
        bigIdea: "讀懂自訂類別（class / struct / Node 鏈結節點）的秘訣是「畫方框與箭頭」：`a.next = ...` 不是改數字，而是把箭頭拆掉重接！",
        plainPoints: [
          "每個 `Node` 盒子裡裝兩樣東西：數值 `.v` 和一根指向下個盒子的箭頭 `.next`。",
          "`a.next.v += 5` 是順著頭節點的箭頭走到第 2 顆盒子，把裡面的數值改成 `9`。",
          "但緊接著 `a.next = a.next.next` 直接把頭節點的箭頭「**跨過去**」接給第 3 顆！中間那顆 9 已經不在鏈條上了。",
        ],
        compareTitle: "改格子裡的數值 vs 拆掉重接箭頭",
        visuals: [
          {
            heading: "第 5 行後：改了第 2 顆數值",
            badge: "改內容",
            tone: "accent",
            diagram: [
              "a: [ 2 | • ] ──▶ [ 9 | • ] ──▶ [ 6 | None ]",
              "                 (原本的 4 被 +5 變成 9)",
            ],
            caption: "此時走完鏈結會讀到 2 → 9 → 6。",
          },
          {
            heading: "第 6 行後：箭頭繞過第 2 顆",
            badge: "重接指標",
            tone: "good",
            diagram: [
              "a: [ 2 | • ] ───────────────▶ [ 6 | None ]",
              "                 [ 9 | • ]  (已被剔除，走不到!)",
            ],
            caption: "所以 a.v + a.next.v 算的是 2 + 6 = 8，不是 2 + 9 = 11。",
          },
        ],
        exampleBridge: "下一步逐行看節點鏈結從 `2->4->6` 變為 `2->6`。",
        relatedRef: "SIM-18",
      },
      code: `class Node:
    def __init__(self, v, nxt=None):
        self.v, self.next = v, nxt
a = Node(2, Node(4, Node(6)))
a.next.v += 5
a.next = a.next.next
print(a.v + a.next.v)`,
      rule: "看到鏈結節點改指標（.next = ...），先畫出物件箭頭圖，才不會把已踢出鏈結的舊數值加進去。",
      predictQuestion: "最後印出的 a.v + a.next.v 是多少？",
      predictOptions: [
        { label: "8", isCorrect: true, why: "第 6 行將中間節點 (9) 跳過，a.next 直接指向 Node(6)，2 + 6 = 8。" },
        { label: "11", isCorrect: false, why: "中間節點變成 9 但隨即被移除；尾節點一直是 6，並沒有變成 9。" },
      ],
      steps: [
        { line: 4, vars: { chain: "2 -> 4 -> 6" }, note: "建出 3 顆鏈結節點" },
        { line: 5, vars: { chain: "2 -> 9 -> 6" }, note: "第 2 顆的 .v 更新為 9" },
        { line: 6, vars: { chain: "2 -> 6" }, note: "頭節點 next 直接跳過 Node(9) 接上 Node(6)" },
        { line: 7, vars: { sum: 8 }, output: "8", note: "2 + 6 = 8" },
      ],
    },
    {
      id: "ac-sort-bsearch",
      syllabusTag: "排序・搜尋與效能",
      title: "插入排序不變式 vs 二分搜尋死迴圈",
      mentalModel: ["插入排序第 i 輪保證前 i+1 序", "右側未處理元素位置不動", "lo = mid 搭向下取整會卡 [0,1]"],
      teachSlide: {
        bigIdea: "基礎演算法常考兩個方向：「排序進行到一半長什麼樣？」以及「二分搜尋邊界縮太慢會不會當機卡死？」。",
        plainPoints: [
          "**插入排序不變式**：第 `i` 輪只把 `arr[i]` 插進左邊已排好序的隊伍，**右邊還沒輪到的數字一動也不動**（跑完 `i=2` 只看前 3 格排好即可）。",
          "**氣泡／選擇差異**：選擇排序每輪確定最左／最右 1 個極值，插入排序則保證前 `k+1` 項局部有序，考中途狀態一瞄就中。",
          "**二分搜尋防死迴圈**：只剩兩格 `[0, 1]` 時，整數除法 `mid = (0 + 1) // 2 = 0` 會偏左。若此時你寫 `lo = mid`，下一輪還是 `[0, 1]`，當場無限迴圈！",
        ],
        compareTitle: "插入排序中途狀態 vs 二分搜尋偏左卡死",
        visuals: [
          {
            heading: "插入排序跑完 i = 1, 2 的結果",
            badge: "局部有序",
            tone: "accent",
            diagram: [
              "原陣列： [ 29,  10,  14 | 37,  13 ]",
              "i=1 後： [ 10,  29 | 14,  37,  13 ]  (前 2 項有序)",
              "i=2 後： [ 10,  14,  29 | 37,  13 ]  (後兩項完全不動!)",
            ],
            caption: "右側未處理的元素 37, 13 在 i=2 結束前絕對不會提前搬動。",
          },
          {
            heading: "二分搜尋 [lo, hi] = [0, 1] 死迴圈",
            badge: "防卡死檢驗",
            tone: "bad",
            diagram: [
              "while lo < hi:  mid = (lo + hi) // 2  ⇒ 0",
              "若縮邊寫 lo = mid   → lo 仍是 0, hi 仍是 1 (無限卡死!)",
              "正解：要寫 lo = mid + 1，或改向上取整 (lo + hi + 1) // 2",
            ],
            caption: "遇到 while lo < hi，永遠用「只剩兩個元素 [0, 1]」測試會不會縮不動。",
          },
        ],
        exampleBridge: "下一步追蹤 `arr = [29, 10, 14, 37, 13]` 只跑兩輪後的狀態，stage 3 也能測 Q22 二分搜。",
        relatedRef: "0915-Q22",
      },
      code: `arr = [29, 10, 14, 37, 13]
for i in range(1, 3):
    key = arr[i]; j = i - 1
    while j >= 0 and arr[j] > key:
        arr[j + 1] = arr[j]; j -= 1
    arr[j + 1] = key
print(arr)`,
      rule: "考「執行 k 輪插入排序後」只要看前 k+1 格是否排好，後面元素完全不進場；二分搜尋寫 lo=mid 必須用 (lo+hi+1)//2。",
      predictQuestion: "只跑完 i = 1 與 i = 2 後，最後兩個數 (37, 13) 會動嗎？",
      predictOptions: [
        { label: "不會動，印出 [10, 14, 29, 37, 13]", isCorrect: true, why: "前 3 項重排為 [10, 14, 29]，後方 [37, 13] 維持原位。" },
        { label: "會把 13 往前換成 [10, 13, 14, 29, 37]", isCorrect: false, why: "要跑完 i=4 才會輪到 13 插入；氣泡/選擇與插入邏輯不同。" },
      ],
      steps: [
        { line: 6, vars: { i: 1, key: 10, arr: [10, 29, 14, 37, 13] }, note: "第 1 輪將 10 插入，前兩項有序" },
        { line: 6, vars: { i: 2, key: 14, arr: [10, 14, 29, 37, 13] }, note: "第 2 輪將 14 插入，前三項有序、後兩項不動" },
        { line: 7, vars: { arr: [10, 14, 29, 37, 13] }, output: "[10, 14, 29, 37, 13]", note: "印出中間態" },
      ],
    },
  ],
};
