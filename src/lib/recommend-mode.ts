/**
 * 推荐规则引擎
 * 纯 TypeScript，与 UI 解耦，便于后续调整规则和接入行为动态修正
 */

import type {
  LearnerProfile,
  RecommendedMode,
  LearningModeId,
} from "@/types/onboarding";

/** 内部使用：支持部分字段 */
type PartialProfile = Partial<LearnerProfile>;

/** 规则权重：正数表示倾向该模式，负数表示不倾向 */
const WEIGHTS: Record<LearningModeId, number> = {
  sprint: 0,
  quest: 0,
  coach: 0,
  challenge: 0,
  project: 0,
};

/** 规则：考试 + 时间短 + 学过但不扎实 → sprint */
function applySprintRules(p: PartialProfile, w: typeof WEIGHTS): void {
  if (p.learningGoal === "exam") w.sprint += 3;
  if (p.timePreference === "short") w.sprint += 2;
  if (p.currentLevel === "familiar") w.sprint += 2;
  if (p.motivationType === "deadline") w.sprint += 2;
  if (p.motivationType === "reward") w.sprint += 1;
}

/** 规则：系统掌握 + 新手 + 喜欢成长反馈 → quest */
function applyQuestRules(p: PartialProfile, w: typeof WEIGHTS): void {
  if (p.learningGoal === "mastery") w.quest += 3;
  if (p.currentLevel === "beginner") w.quest += 2;
  if (p.motivationType === "growth") w.quest += 2;
  if (p.timePreference === "medium") w.quest += 1;
  if (p.learningGoal === "interest") w.quest += 1;
  if (p.timePreference === "flexible") w.quest += 1;
}

/** 规则：喜欢陪伴 + 容易拖延 → coach */
function applyCoachRules(p: PartialProfile, w: typeof WEIGHTS): void {
  if (p.motivationType === "companion") w.coach += 3;
  if (p.currentLevel === "beginner") w.coach += 1;
  if (p.timePreference === "short") w.coach += 1;
  if (p.timePreference === "flexible") w.coach += 2;
  if (p.learningGoal === "interest") w.coach += 1;
}

/** 规则：有基础 + 喜欢挑战 → challenge */
function applyChallengeRules(p: PartialProfile, w: typeof WEIGHTS): void {
  if (p.currentLevel === "intermediate") w.challenge += 2;
  if (p.currentLevel === "advanced") w.challenge += 3;
  if (p.motivationType === "challenge") w.challenge += 3;
  if (p.interestTag === "hands_on") w.challenge += 1;
  if (p.timePreference === "long") w.challenge += 1;
}

/** 规则：技能提升 / 项目导向 → project */
function applyProjectRules(p: PartialProfile, w: typeof WEIGHTS): void {
  if (p.learningGoal === "skill") w.project += 3;
  if (p.learningGoal === "project") w.project += 3;
  if (p.interestTag === "real_world") w.project += 2;
  if (p.interestTag === "hands_on") w.project += 2;
  if (p.currentLevel === "advanced") w.project += 1;
  if (p.timePreference === "long") w.project += 1;
}

/** 根据 profile 生成推荐理由（供 UI 展示） */
function buildReason(profile: PartialProfile, modeId: LearningModeId): string {
  const parts: string[] = [];

  switch (modeId) {
    case "sprint":
      if (profile.learningGoal === "exam") parts.push("你有明确的考试目标");
      if (profile.timePreference === "short") parts.push("你偏好短时高效");
      if (profile.currentLevel === "familiar") parts.push("你已有基础，适合冲刺巩固");
      if (parts.length === 0) parts.push("冲刺模式适合时间紧凑的学习");
      break;

    case "quest":
      if (profile.learningGoal === "mastery") parts.push("你希望系统掌握");
      if (profile.motivationType === "growth") parts.push("你喜欢看到进步");
      if (profile.currentLevel === "beginner") parts.push("任务模式适合新手稳步推进");
      if (parts.length === 0) parts.push("任务模式适合喜欢闯关升级的学习");
      break;

    case "coach":
      if (profile.motivationType === "companion") parts.push("你更需要陪伴和提醒");
      if (profile.timePreference === "flexible") parts.push("你的时间比较灵活");
      if (parts.length === 0) parts.push("教练模式适合需要温和推进的学习");
      break;

    case "challenge":
      if (profile.motivationType === "challenge") parts.push("你喜欢攻克难题");
      if (profile.currentLevel === "intermediate" || profile.currentLevel === "advanced")
        parts.push("你已有基础，可以接受更高难度");
      if (parts.length === 0) parts.push("挑战模式适合追求突破的学习");
      break;

    case "project":
      if (profile.learningGoal === "skill" || profile.learningGoal === "project")
        parts.push("你的学习目标偏技能和产出");
      if (profile.interestTag === "hands_on" || profile.interestTag === "real_world")
        parts.push("你喜欢动手实践和真实场景");
      if (parts.length === 0) parts.push("项目模式适合做中学");
      break;
  }

  return parts.length > 0 ? parts.join("，") + "。" : "根据你的回答，我们为你推荐了这个模式。";
}

/** 为指定模式生成推荐理由（用于切换模式时） */
export function getReasonForMode(profile: PartialProfile, modeId: LearningModeId): string {
  return buildReason(profile, modeId);
}

/** 根据 interestTag 推荐例子主题 */
export function getExampleTheme(interestTag?: string): string {
  switch (interestTag) {
    case "real_world":
      return "真实场景、行业案例";
    case "abstract":
      return "抽象概念、原理推导";
    case "hands_on":
      return "动手练习、项目实战";
    case "theory":
      return "理论证明、公式推导";
    default:
      return "混合类型，按内容智能匹配";
  }
}

/**
 * 主推荐函数
 * @param profile 学习者画像（可部分）
 * @returns 推荐模式 + 理由
 */
export function getRecommendedMode(profile: PartialProfile): RecommendedMode {
  const weights = { ...WEIGHTS };

  applySprintRules(profile, weights);
  applyQuestRules(profile, weights);
  applyCoachRules(profile, weights);
  applyChallengeRules(profile, weights);
  applyProjectRules(profile, weights);

  const entries = Object.entries(weights) as [LearningModeId, number][];
  const [modeId] = entries.reduce((a, b) => (b[1] > a[1] ? b : a));

  const reason = buildReason(profile, modeId);
  const matchedTags = entries
    .filter(([, w]) => w > 0)
    .flatMap(([id, w]) => (w > 0 ? [`${id}:${w}`] : []));

  return {
    modeId,
    reason,
    matchedTags,
  };
}

/** 扩展点：后续可接入行为数据动态修正 */
export function getRecommendedModeWithBehavior(
  profile: PartialProfile,
  _behaviorSignals?: Record<string, number>
): RecommendedMode {
  // TODO: 接入实际行为信号，如完成率、停留时长、错题率等
  return getRecommendedMode(profile);
}

