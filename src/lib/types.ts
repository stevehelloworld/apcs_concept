export type UserRole = "student" | "teacher";

export type QuestionType =
  | "trace"
  | "fill"
  | "debug"
  | "counterexample"
  | "static"
  | "complexity";

export type Difficulty = "basic" | "medium" | "advanced";

export type VisualizerType =
  | "interval-branch"
  | "range-loop"
  | "array-grid"
  | "recursion-stack"
  | "algo-race";

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  trace: "執行追蹤",
  fill: "程式填空",
  debug: "除錯修正",
  counterexample: "測試反例",
  static: "靜態分析",
  complexity: "數學建模",
};

export const QUESTION_TYPE_DESCRIPTIONS: Record<QuestionType, string> = {
  trace: "手寫變數追蹤表與堆疊狀態，準確推導程式最終輸出或迴圈執行次數。",
  fill: "根據目標輸出或函式回傳值，逆向推導缺失的迴圈條件、遞迴參數或更新敘述。",
  debug: "找出邏輯錯誤導致的偏差範圍，並判斷最少需修改幾行或應修改哪一行。",
  counterexample: "設計能觸發程式缺陷的最小或極端測試案例（邊界值、嚴格遞增、越界查詢）。",
  static: "不依賴逐筆執行，透過區間推理與變數存活分析辨識不可達死碼與冗餘指令。",
  complexity: "分析巢狀迴圈的執行次數結構並化簡為封閉數學式。",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  basic: "基礎",
  medium: "中階",
  advanced: "進階",
};

export interface AuthUser {
  id: number;
  username: string;
  display_name: string;
  role: UserRole;
  created_at: string;
}

export interface CoreConcept {
  title: string;
  summary: string;
  code: string;
  note: string;
}

export interface PitfallItem {
  title: string;
  wrongCode: string;
  triggerInput: string;
  fixedCode: string;
  explanation: string;
}

export interface TopicRecord {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  exam_weight: string;
  study_minutes: number;
  sort_order: number;
  visualizer_type: VisualizerType;
  core_concepts: CoreConcept[];
  pitfalls: PitfallItem[];
  is_published: boolean;
  updated_at: string;
}

export interface TopicSummary extends TopicRecord {
  question_count: number;
  official_refs: string[];
  question_types: QuestionType[];
  student_attempted?: number;
  student_correct?: number;
}

export interface OptionItem {
  key: "A" | "B" | "C" | "D";
  text: string;
  misconception: string;
}

export interface TraceStep {
  line: number;
  vars: Record<string, string | number | boolean | number[] | string[]>;
  stack?: string[];
  output?: string;
  note: string;
}

export interface QuestionRecord {
  id: number;
  topic_id: number;
  topic_slug?: string;
  topic_title?: string;
  official_ref: string | null;
  title: string;
  prompt: string;
  code: string;
  question_type: QuestionType;
  difficulty: Difficulty;
  options: OptionItem[];
  correct_option: "A" | "B" | "C" | "D";
  explanation: string;
  trace_steps: TraceStep[];
  created_by: number | null;
  class_id: number | null;
  class_name?: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  // Student contextual info when queried by logged-in student
  user_last_attempt?: {
    selected_option: "A" | "B" | "C" | "D";
    is_correct: boolean;
    created_at: string;
  } | null;
}

export interface PublicQuestionRecord {
  id: number;
  topic_id: number;
  topic_slug?: string;
  topic_title?: string;
  official_ref: string | null;
  title: string;
  prompt: string;
  code: string;
  question_type: QuestionType;
  difficulty: Difficulty;
  options: Array<{ key: "A" | "B" | "C" | "D"; text: string }>;
  class_id: number | null;
  class_name?: string | null;
  has_trace: boolean;
  user_last_attempt?: {
    selected_option: "A" | "B" | "C" | "D";
    is_correct: boolean;
    created_at: string;
  } | null;
}

export interface AttemptSubmitResult {
  attemptId: number;
  questionId: number;
  selectedOption: "A" | "B" | "C" | "D";
  isCorrect: boolean;
  correctOption: "A" | "B" | "C" | "D";
  selectedMisconception: string;
  options: OptionItem[];
  explanation: string;
  traceSteps: TraceStep[];
}

export interface ClassRecord {
  id: number;
  name: string;
  description: string;
  join_code: string;
  teacher_id: number;
  created_at: string;
  member_count?: number;
  assignment_count?: number;
  teacher_name?: string;
}

export interface AssignmentRecord {
  id: number;
  class_id: number;
  class_name?: string;
  title: string;
  description: string;
  question_ids: number[];
  due_date: string | null;
  is_published: boolean;
  created_by: number;
  created_at: string;
}

export interface StudentDashboardPayload {
  user: AuthUser;
  stats: {
    totalAttempts: number;
    uniqueSolved: number;
    totalVisibleQuestions: number;
    accuracy: number;
    avgDurationSec: number;
  };
  topicMastery: Array<{
    topicId: number;
    slug: string;
    title: string;
    totalQuestions: number;
    solvedCorrect: number;
    attemptedDistinct: number;
    accuracy: number | null;
  }>;
  typeMastery: Array<{
    type: QuestionType;
    label: string;
    attempts: number;
    correct: number;
    accuracy: number | null;
  }>;
  classes: Array<{
    id: number;
    name: string;
    description: string;
    join_code: string;
    teacher_name: string;
    joined_at: string;
  }>;
  assignments: Array<{
    id: number;
    class_id: number;
    class_name: string;
    title: string;
    description: string;
    due_date: string | null;
    question_count: number;
    completed_count: number;
    correct_count: number;
  }>;
  recentWrong: Array<{
    attemptId: number;
    questionId: number;
    title: string;
    officialRef: string | null;
    topicSlug: string;
    topicTitle: string;
    questionType: QuestionType;
    selectedOption: "A" | "B" | "C" | "D";
    correctOption: "A" | "B" | "C" | "D";
    misconception: string;
    createdAt: string;
  }>;
  examHistory: ExamHistoryItem[];
}

export interface ExamHistoryItem {
  id: number;
  examMode: string;
  examTitle: string;
  totalCount: number;
  answeredCount: number;
  correctCount: number;
  score100: number;
  apcsLevel: 1 | 2 | 3 | 4 | 5;
  totalDurationSec: number;
  createdAt: string;
}

export interface TeacherAnalyticsPayload {
  classes: ClassRecord[];
  selectedClassId: number | null;
  kpis: {
    studentCount: number;
    totalAttempts: number;
    accuracy: number | null;
    activeAssignments: number;
  };
  matrix: Array<{
    topicId: number;
    topicSlug: string;
    topicTitle: string;
    cells: Record<
      QuestionType,
      { attempts: number; correct: number; accuracy: number | null }
    >;
  }>;
  weakestQuestions: Array<{
    questionId: number;
    officialRef: string | null;
    title: string;
    topicTitle: string;
    questionType: QuestionType;
    attempts: number;
    wrongCount: number;
    errorRate: number;
    topWrongOption: "A" | "B" | "C" | "D" | null;
    topMisconception: string | null;
  }>;
  studentOverview: Array<{
    studentId: number;
    displayName: string;
    username: string;
    className: string;
    attempts: number;
    solvedDistinct: number;
    accuracy: number | null;
    lastActiveAt: string | null;
  }>;
  recentAttempts: Array<{
    id: number;
    studentName: string;
    className: string;
    questionTitle: string;
    officialRef: string | null;
    selectedOption: string;
    isCorrect: boolean;
    createdAt: string;
  }>;
}

export interface ManagedStudentSummary {
  id: number;
  username: string;
  display_name: string;
  created_at: string;
  classes: Array<{
    id: number;
    name: string;
    join_code: string;
  }>;
  total_attempts: number;
  solved_distinct: number;
  total_questions: number;
  accuracy: number | null;
  wrong_count: number;
  last_attempt_at: string | null;
}

export interface TeacherStudentProgressPayload {
  student: {
    id: number;
    username: string;
    display_name: string;
    created_at: string;
    classes: Array<{
      id: number;
      name: string;
      join_code: string;
    }>;
    other_teacher_class_count: number;
  };
  stats: {
    totalAttempts: number;
    uniqueSolved: number;
    totalQuestions: number;
    accuracy: number | null;
    avgDurationSec: number;
  };
  topicMastery: Array<{
    topicId: number;
    slug: string;
    title: string;
    totalQuestions: number;
    solvedCorrect: number;
    attemptedDistinct: number;
    accuracy: number | null;
  }>;
  typeMastery: Array<{
    type: QuestionType;
    label: string;
    attempts: number;
    correct: number;
    accuracy: number | null;
  }>;
  assignments: Array<{
    id: number;
    class_id: number;
    class_name: string;
    title: string;
    due_date: string | null;
    question_count: number;
    completed_count: number;
    correct_count: number;
  }>;
  recentAttempts: Array<{
    id: number;
    question_id: number;
    official_ref: string | null;
    title: string;
    topic_title: string;
    question_type: QuestionType;
    selected_option: "A" | "B" | "C" | "D";
    correct_option: "A" | "B" | "C" | "D";
    is_correct: boolean;
    duration_sec: number;
    created_at: string;
  }>;
  availableQuestions: Array<{
    id: number;
    official_ref: string | null;
    title: string;
    topic_id: number;
    topic_title: string;
    is_solved: boolean;
    attempt_count: number;
  }>;
}

export type ExamModeId = "full25" | "sprint20" | "mock20" | "sorting10";

export interface ExamPaperPayload {
  mode: ExamModeId;
  title: string;
  durationMinutes: number;
  questions: PublicQuestionRecord[];
}

export interface ExamGradeItem {
  questionId: number;
  officialRef: string | null;
  title: string;
  topicSlug: string;
  topicTitle: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  code: string;
  selectedOption: "A" | "B" | "C" | "D" | null;
  correctOption: "A" | "B" | "C" | "D";
  isCorrect: boolean;
  selectedMisconception: string;
  options: OptionItem[];
  explanation: string;
  traceSteps: TraceStep[];
}

export interface ExamReportPayload {
  examTitle: string;
  totalCount: number;
  answeredCount: number;
  correctCount: number;
  score100: number;
  apcsLevel: 1 | 2 | 3 | 4 | 5;
  apcsLevelLabel: string;
  totalDurationSec: number;
  avgDurationSec: number;
  savedToHistory: boolean;
  byTopic: Array<{
    topicSlug: string;
    topicTitle: string;
    correct: number;
    total: number;
    accuracy: number;
  }>;
  byType: Array<{
    type: QuestionType;
    label: string;
    correct: number;
    total: number;
    accuracy: number;
  }>;
  items: ExamGradeItem[];
}

export interface MistakeNotebookItem {
  question: PublicQuestionRecord;
  wrongCount: number;
  attemptCount: number;
  lastSelectedOption: "A" | "B" | "C" | "D";
  lastIsCorrect: boolean;
  lastAttemptAt: string;
  lastMisconception: string;
}

export interface MistakeNotebookPayload {
  activeMistakes: MistakeNotebookItem[];
  clearedMistakes: MistakeNotebookItem[];
  totalEverWrong: number;
  clearanceRate: number;
}

/* ==================== Online Coding Judge (OJ) ==================== */

export type OjLanguage = "python" | "cpp";

export type OjVerdict = "AC" | "PA" | "WA" | "TLE" | "RE" | "MLE" | "CE" | "SE";

export const OJ_LANGUAGE_LABELS: Record<OjLanguage, string> = {
  python: "Python 3",
  cpp: "C++ 17",
};

export const OJ_LEVEL_LABELS: Record<Difficulty, string> = {
  basic: "初級",
  medium: "中級",
  advanced: "進階",
};

export const OJ_VERDICT_LABELS: Record<OjVerdict, string> = {
  AC: "通過 AC",
  PA: "部分通過 PA",
  WA: "答案錯誤 WA",
  TLE: "逾時 TLE",
  RE: "執行錯誤 RE",
  MLE: "記憶體超限 MLE",
  CE: "編譯錯誤 CE",
  SE: "系統錯誤 SE",
};

export interface OjSampleCase {
  input: string;
  output: string;
  explanation?: string;
}

export interface OjSubtaskSummary {
  group: number;
  name: string;
  points: number;
  caseCount: number;
}

export interface OjTestCaseRecord {
  id: number;
  problem_id: number;
  subtask_group: number;
  subtask_name: string;
  subtask_points: number;
  is_sample: boolean;
  stdin_text: string;
  expected_output: string;
  sort_order: number;
}

export interface OjCaseResult {
  caseId: number;
  caseIndex: number;
  subtaskGroup: number;
  subtaskName: string;
  isSample: boolean;
  verdict: OjVerdict;
  runtimeMs: number;
  memoryKb: number;
  stdinPreview?: string;
  expectedPreview?: string;
  actualPreview?: string;
  stderrPreview?: string;
}

export interface OjSubtaskResult {
  group: number;
  name: string;
  points: number;
  earned: number;
  passedCases: number;
  totalCases: number;
  passed: boolean;
}

export interface OjProblemListItem {
  id: number;
  slug: string;
  code: string;
  title: string;
  difficulty: Difficulty;
  exam_ym: string;
  tags: string[];
  time_limit_ms: number;
  memory_limit_mb: number;
  class_id: number | null;
  class_name: string | null;
  is_published: boolean;
  is_builtin: boolean;
  sort_order: number;
  test_case_count: number;
  submission_count: number;
  ac_submission_count: number;
  user_status: "AC" | "PA" | "ATTEMPTED" | "TODO";
  user_best_score: number | null;
  user_attempts: number;
}

export interface OjProblemDetail {
  id: number;
  slug: string;
  code: string;
  title: string;
  difficulty: Difficulty;
  exam_ym: string;
  tags: string[];
  time_limit_ms: number;
  memory_limit_mb: number;
  statement_md: string;
  input_format: string;
  output_format: string;
  constraints_text: string;
  samples: OjSampleCase[];
  starter_python: string;
  starter_cpp: string;
  subtasks: OjSubtaskSummary[];
  class_id: number | null;
  class_name: string | null;
  is_published: boolean;
  is_builtin: boolean;
  editorial_unlocked: boolean;
  editorial_md: string | null;
  user_status: "AC" | "PA" | "ATTEMPTED" | "TODO";
  user_best_score: number | null;
}

export interface OjProblemAdminRecord {
  id: number;
  slug: string;
  code: string;
  title: string;
  difficulty: Difficulty;
  exam_ym: string;
  tags: string[];
  time_limit_ms: number;
  memory_limit_mb: number;
  statement_md: string;
  input_format: string;
  output_format: string;
  constraints_text: string;
  samples: OjSampleCase[];
  starter_python: string;
  starter_cpp: string;
  editorial_md: string;
  created_by: number | null;
  class_id: number | null;
  class_name: string | null;
  is_published: boolean;
  is_builtin: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  test_cases: OjTestCaseRecord[];
}

export interface OjSubmissionSummary {
  id: number;
  problem_id: number;
  problem_code: string;
  problem_slug: string;
  problem_title: string;
  user_id: number | null;
  student_name?: string;
  student_username?: string;
  language: OjLanguage;
  verdict: OjVerdict;
  score: number;
  passed_cases: number;
  total_cases: number;
  runtime_ms: number;
  memory_kb: number;
  runner_mode: string;
  created_at: string;
}

export interface OjSubmissionDetail extends OjSubmissionSummary {
  code: string;
  compile_output: string;
  case_results: OjCaseResult[];
  subtasks: OjSubtaskResult[];
}

export interface OjRunResponse {
  mode: "sample" | "custom";
  runnerMode: "vercel-sandbox" | "local-subprocess";
  compileError: string;
  results: Array<{
    index: number;
    label: string;
    stdin: string;
    expected?: string;
    stdout: string;
    stderr: string;
    verdict: OjVerdict;
    runtimeMs: number;
    memoryKb: number;
  }>;
}

export interface OjSubmitResponse {
  submissionId: number | null;
  saved: boolean;
  runnerMode: "vercel-sandbox" | "local-subprocess";
  verdict: OjVerdict;
  score: number;
  passedCases: number;
  totalCases: number;
  runtimeMs: number;
  memoryKb: number;
  compileOutput: string;
  subtasks: OjSubtaskResult[];
  caseResults: OjCaseResult[];
  editorialUnlocked: boolean;
  editorialMd?: string | null;
}

export interface OjScoreboardRow {
  rank: number;
  studentId: number;
  username: string;
  displayName: string;
  solvedCount: number;
  totalScore: number;
  totalAttempts: number;
  totalRuntimeMs: number;
  cells: Record<
    number,
    {
      bestScore: number;
      status: "AC" | "PA" | "ATTEMPTED";
      attempts: number;
      bestRuntimeMs: number;
    }
  >;
}

export interface OjScoreboardPayload {
  classes: Array<{ id: number; name: string; join_code: string }>;
  selectedClassId: number | null;
  problems: Array<{ id: number; code: string; slug: string; title: string }>;
  rows: OjScoreboardRow[];
}
