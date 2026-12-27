export type PrimmLang = "python" | "cpp";

export type PrimmStepKey = "predict" | "run" | "bug" | "parsons" | "exam";

export const PRIMM_STEPS: Array<{
  key: PrimmStepKey;
  code: string;
  label: string;
  shortLabel: string;
}> = [
  { key: "predict", code: "P", label: "預測陷阱", shortLabel: "預測" },
  { key: "run", code: "R", label: "追蹤沙盒", shortLabel: "沙盒" },
  { key: "bug", code: "I", label: "點行抓蟲", shortLabel: "抓蟲" },
  { key: "parsons", code: "M", label: "排積木", shortLabel: "積木" },
  { key: "exam", code: "M", label: "真題銜接", shortLabel: "真題" },
];

export type PrimmTone = "ok" | "bad" | "warn" | "neutral";

export interface PrimmTraceFrame {
  linePython: number;
  lineCpp: number;
  vars: Record<string, string | number>;
  changed?: string[];
  annotation?: string;
  tone?: PrimmTone;
  note: string;
  output?: string;
  crashed?: boolean;
}

export interface PrimmPredictOption {
  id: string;
  label: string;
  detail?: string;
  isCorrect: boolean;
  feedback: string;
}

export interface PrimmSpotBugSpec {
  prompt: string;
  counterexample: string;
  pythonLines: string[];
  cppLines: string[];
  bugLinesPython: number[];
  bugLinesCpp: number[];
  bugReason: string;
  fixNote: string;
  fixedSnippetPython: string;
  fixedSnippetCpp: string;
  decoyHints?: Record<number, string>;
}

export interface PrimmParsonsBlock {
  id: string;
  python: string;
  cpp: string;
  indent: number;
  isDistractor?: boolean;
}

export interface PrimmParsonsCaseResult {
  label: string;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface PrimmParsonsSpec {
  title: string;
  prompt: string;
  blocks: PrimmParsonsBlock[];
  evaluate: (selectedIds: string[]) => {
    allPassed: boolean;
    results: PrimmParsonsCaseResult[];
    hint: string;
  };
}

export interface PrimmExamRef {
  officialRef: string;
  label: string;
  tag: string;
}

export interface PrimmOjRef {
  code: string;
  slug: string;
  title: string;
  ym: string;
  why: string;
}

export interface PrimmModuleMeta {
  id: string;
  number: number;
  title: string;
  focus: string;
  examRefs: PrimmExamRef[];
  ojRefs: PrimmOjRef[];
}
