export const FILM_PALETTE = {
  paper: "#FAF7F2",
  paperSub: "#F2ECE1",
  ink: "#1C1917",
  muted: "#57534E",
  brick: "#B43B2B",
  brickSoft: "rgba(180, 59, 43, 0.12)",
  forest: "#1E5F4B",
  forestSoft: "rgba(30, 95, 75, 0.12)",
  line: "rgba(28, 25, 23, 0.18)",
  lineSoft: "rgba(28, 25, 23, 0.09)",
} as const;

export interface FilmSceneDef {
  id: string;
  label: string;
  subtitle: string;
  render: () => React.ReactNode;
}

export interface TopicFilmMeta {
  title: string;
  takeaway: string;
  sceneCount: number;
  openingHook: string;
}

export const TOPIC_FILM_META: Record<string, TopicFilmMeta> = {
  "control-flow": {
    title: "條件判斷與控制流",
    takeaway: "電腦由上往下看，撞進第一個對的門就不再回頭。",
    sceneCount: 8,
    openingHook: "-7 // 3 是 -2 還是 -3？",
  },
  "loops-range": {
    title: "迴圈、range 與基本運算",
    takeaway: "數迴圈別猜，畫出起點、步長，停在終點前一格。",
    sceneCount: 7,
    openingHook: "range(0, 101, 5) 印幾次？",
  },
  "lists-grid": {
    title: "列表、二維陣列與索引操作",
    takeaway: "改陣列之前，先盯住索引停在哪、有沒有指到同一格。",
    sceneCount: 7,
    openingHook: "跑滿整排互換，陣列會反轉嗎？",
  },
  "functions-recursion": {
    title: "函式與遞迴思維",
    takeaway: "每次呼叫都開一個新盒子，寫完回傳才收掉。",
    sceneCount: 8,
    openingHook: "fib(5) 一共叫了自己幾次？",
  },
  "algorithms-complexity": {
    title: "經典演算法、資料結構與複雜度",
    takeaway: "資料一變大，演算法的差距不是幾倍，是幾個世代。",
    sceneCount: 8,
    openingHook: "一百萬筆資料，二分搜尋最多猜幾次？",
  },
};
