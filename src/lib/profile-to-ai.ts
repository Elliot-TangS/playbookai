/**
 * 将 Onboarding 采集的 LearnerProfile 转换为 AI API 使用的 LearnerProfileForAI
 * 推荐逻辑与 UI 解耦，便于后续扩展
 */

import { getRecommendedMode, getExampleTheme } from "@/lib/recommend-mode";
import type { LearnerProfile } from "@/types/onboarding";
import type { LearnerProfileForAI } from "@/types/ai-api";

function deriveExplanationStyle(
  profile: Partial<LearnerProfile>
): LearnerProfileForAI["explanationStyle"] {
  if (profile.interestTag === "theory") return "theory_first";
  if (profile.interestTag === "real_world" || profile.interestTag === "hands_on")
    return "example_heavy";
  if (profile.timePreference === "short") return "concise";
  return "detailed";
}

function deriveChallengePreference(
  profile: Partial<LearnerProfile>
): LearnerProfileForAI["challengePreference"] {
  if (profile.currentLevel === "beginner" || profile.motivationType === "companion")
    return "gentle";
  if (profile.currentLevel === "advanced") return "intense";
  if (profile.motivationType === "challenge" && profile.currentLevel === "intermediate")
    return "intense";
  return "moderate";
}

function deriveCoachTone(
  profile: Partial<LearnerProfile>
): LearnerProfileForAI["coachTone"] {
  if (profile.motivationType === "companion") return "encouraging";
  if (profile.motivationType === "challenge") return "direct";
  if (profile.interestTag === "abstract" || profile.interestTag === "theory")
    return "analytical";
  if (profile.learningGoal === "interest") return "playful";
  return "encouraging";
}

/**
 * 将 onboarding 采集的 profile 转为 AI 可用的完整画像
 */
export function toLearnerProfileForAI(
  profile: Partial<LearnerProfile>
): LearnerProfileForAI {
  const rec = getRecommendedMode(profile);

  return {
    learningGoal: profile.learningGoal ?? "mastery",
    level: profile.currentLevel ?? "beginner",
    motivationType: profile.motivationType ?? "growth",
    interestTags: profile.interestTag ? [profile.interestTag] : ["mixed"],
    timePreference: profile.timePreference ?? "medium",
    recommendedMode: rec.modeId,
    explanationStyle: deriveExplanationStyle(profile),
    challengePreference: deriveChallengePreference(profile),
    coachTone: deriveCoachTone(profile),
  };
}

/**
 * 生成注入 AI prompt 的 profile 描述文本
 */
export function formatProfileForPrompt(profile: LearnerProfileForAI): string {
  const parts: string[] = [
    `Learning goal: ${profile.learningGoal}`,
    `Current level: ${profile.level}`,
    `Motivation: ${profile.motivationType}`,
    `Preferred examples: ${profile.interestTags.join(", ")}`,
    `Session length preference: ${profile.timePreference}`,
    `Recommended mode: ${profile.recommendedMode}`,
    `Explanation style: ${profile.explanationStyle}`,
    `Challenge intensity: ${profile.challengePreference}`,
    `Coach tone: ${profile.coachTone}`,
  ];
  return parts.join("\n");
}
