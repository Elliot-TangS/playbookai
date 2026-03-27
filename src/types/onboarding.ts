/**
 * Learner Onboarding + Mode Recommendation
 * 数据模型定义 — 便于后续接入后端和埋点
 */

/** 学习目标：为什么学 */
export type LearningGoal =
  | "exam"           // 考试 / 认证
  | "mastery"        // 系统掌握
  | "skill"          // 技能提升
  | "project"        // 项目导向
  | "interest";      // 兴趣探索

/** 当前水平 */
export type CurrentLevel =
  | "beginner"       // 完全新手
  | "familiar"       // 学过但不扎实
  | "intermediate"   // 有基础
  | "advanced";      // 进阶巩固

/** 动机类型：什么能让你坚持 */
export type MotivationType =
  | "growth"         // 成长反馈
  | "companion"      // 陪伴感
  | "challenge"      // 挑战
  | "deadline"       // 截止日期
  | "reward";        // 即时奖励

/** 兴趣标签：更喜欢哪类例子 */
export type InterestTag =
  | "real_world"     // 真实场景
  | "abstract"       // 抽象概念
  | "hands_on"       // 动手实践
  | "theory"         // 理论推导
  | "mixed";         // 混合

/** 时间偏好：一次愿意学多久 */
export type TimePreference =
  | "short"          // 10–15 分钟
  | "medium"        // 25–35 分钟
  | "long"          // 45–60 分钟
  | "flexible";     // 看状态

/** 推荐模式 ID */
export type LearningModeId =
  | "sprint"
  | "quest"
  | "coach"
  | "challenge"
  | "project";

/** 推荐结果：包含模式 + 理由，便于埋点和 A/B */
export interface RecommendedMode {
  modeId: LearningModeId;
  reason: string;
  /** 匹配到的规则标签，便于分析 */
  matchedTags: string[];
}

/** 学习者画像（完整） */
export interface LearnerProfile {
  learningGoal: LearningGoal;
  currentLevel: CurrentLevel;
  motivationType: MotivationType;
  interestTag: InterestTag;
  timePreference: TimePreference;
}

/** 问题选项（通用） */
export interface OnboardingOption<T = string> {
  value: T;
  label: string;
  /** 可选：用于推荐规则的额外标签 */
  tags?: string[];
}
