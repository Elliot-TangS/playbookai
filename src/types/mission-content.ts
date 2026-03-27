/**
 * 多模板互动引擎 — Mission Content Schema
 *
 * 每种 templateType 对应一个独立的 content shape。
 * mission.challenge 使用 discriminated union，
 * 前端 MissionRenderer 根据 challenge.type 分发到对应组件。
 */

// ── 统一结果模型 ──

export interface MissionOutcome {
  passed: boolean;
  perfect: boolean;
  score: number;
  total: number;
  xpEarned: number;
  masteryDelta: number;
  /** 错题 ID 列表，用于 repair 触发 */
  missedItemIds: string[];
}

// ── 各模板 content 定义 ──

export interface MultipleChoiceContent {
  type: "multiple_choice";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongReason: string;
}

export interface TrueFalseContent {
  type: "true_false";
  statements: TrueFalseStatement[];
}

export interface TrueFalseStatement {
  id: string;
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface SequenceOrderContent {
  type: "sequence_order";
  instruction: string;
  /** 正确顺序（用户需要排成这个） */
  correctOrder: SequenceItem[];
  /** 打乱后呈现给用户 */
  shuffledOrder: SequenceItem[];
}

export interface SequenceItem {
  id: string;
  label: string;
}

export interface ClassificationSortContent {
  type: "classification_sort";
  instruction: string;
  categories: ClassificationCategory[];
  items: ClassificationItem[];
}

export interface ClassificationCategory {
  id: string;
  label: string;
}

export interface ClassificationItem {
  id: string;
  label: string;
  correctCategoryId: string;
}

export interface ErrorDetectionContent {
  type: "error_detection";
  instruction: string;
  /** 含错误的代码/文本/逻辑 */
  codeBlock: string;
  language?: string;
  /** 可点击的错误行/区域 */
  errors: ErrorSpot[];
  /** 没有错的行（干扰） */
  totalSpots: number;
}

export interface ErrorSpot {
  id: string;
  /** 行号或区域标识 */
  lineNumber: number;
  description: string;
  fix: string;
}

export interface CaseDetectiveContent {
  type: "case_detective";
  caseTitle: string;
  caseBriefing: string;
  clues: CaseClue[];
  /** 多步推理 */
  reasoningSteps: CaseStep[];
  finalDiagnosis: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface CaseClue {
  id: string;
  label: string;
  detail: string;
  isRelevant: boolean;
}

export interface CaseStep {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ConfidenceCheckContent {
  type: "confidence_check";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RepairMiniContent {
  type: "repair_mini";
  missedConcept: string;
  conceptReview: string;
  retryPrompt: string;
  retryOptions: string[];
  retryCorrectIndex: number;
  retryExplanation: string;
}

export interface BossMixedContent {
  type: "boss_mixed";
  bossTitle: string;
  /** 混合多个小挑战 */
  phases: BossPhase[];
}

export interface BossPhase {
  id: string;
  label: string;
  challenge: MissionChallenge;
}

export interface ShortAnswerContent {
  type: "short_answer";
  prompt: string;
  /** 可接受的答案关键词 */
  acceptableKeywords: string[];
  modelAnswer: string;
  explanation: string;
}

// ── Discriminated union ──

export type MissionChallenge =
  | MultipleChoiceContent
  | TrueFalseContent
  | SequenceOrderContent
  | ClassificationSortContent
  | ErrorDetectionContent
  | CaseDetectiveContent
  | ConfidenceCheckContent
  | RepairMiniContent
  | BossMixedContent
  | ShortAnswerContent;

export type MissionChallengeType = MissionChallenge["type"];
