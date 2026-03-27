/**
 * AI API 请求/响应类型
 * 用于 compile、path generation、question generation 等
 * learner_profile 作为所有 AI 内容生成的上游输入
 */

import type {
  LearningGoal,
  CurrentLevel,
  MotivationType,
  InterestTag,
  TimePreference,
  LearningModeId,
} from "@/types/onboarding";

/** AI 生成时使用的完整学习者画像 */
export interface LearnerProfileForAI {
  learningGoal: LearningGoal;
  level: CurrentLevel;
  motivationType: MotivationType;
  interestTags: InterestTag[];
  timePreference: TimePreference;
  recommendedMode: LearningModeId;
  /** 解释风格：简洁 / 详细 / 例子优先 / 理论优先 */
  explanationStyle: "concise" | "detailed" | "example_heavy" | "theory_first";
  /** 挑战强度 */
  challengePreference: "gentle" | "moderate" | "intense";
  /** AI Coach 语气 */
  coachTone: "encouraging" | "direct" | "analytical" | "playful";
}

/** Compile API 请求体（FormData 之外的 JSON 字段） */
export interface CompileRequestContext {
  title: string;
  description?: string;
  zoneCount: number;
  difficulty: string;
  learnerProfile: LearnerProfileForAI;
}

/** 发送给 LLM 的 prompt context 结构 */
export interface AIPromptContext {
  learnerProfile: LearnerProfileForAI;
  sourceMaterialSummary?: string;
  selectedMode: LearningModeId;
  targetWorld?: string;
  preferredExampleStyle: string;
  missionDifficulty: 1 | 2 | 3 | 4 | 5;
  /** 期望输出 schema 描述 */
  desiredOutputSchema?: string;
}

/** AI 生成任务类型 */
export type AIGenerationTask =
  | "learning_path"
  | "mission_structure"
  | "question_style"
  | "explanation_tone"
  | "examples"
  | "repair_flow"
  | "boss_battle";
