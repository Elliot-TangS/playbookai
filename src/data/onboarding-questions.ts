/**
 * Onboarding 问题流定义
 * 每题的选项与 LearnerProfile 字段一一对应
 */

import type {
  LearningGoal,
  CurrentLevel,
  MotivationType,
  InterestTag,
  TimePreference,
  OnboardingOption,
} from "@/types/onboarding";

export interface OnboardingQuestion {
  id: string;
  field: keyof import("@/types/onboarding").LearnerProfile;
  title: string;
  subtitle?: string;
  options: OnboardingOption[];
}

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: "q1",
    field: "learningGoal",
    title: "你学这个是为了什么？",
    subtitle: "帮助我们为你匹配合适的学习节奏",
    options: [
      { value: "exam" as LearningGoal, label: "考试 / 认证", tags: ["deadline", "sprint"] },
      { value: "mastery" as LearningGoal, label: "系统掌握", tags: ["quest", "long_term"] },
      { value: "skill" as LearningGoal, label: "技能提升", tags: ["project", "hands_on"] },
      { value: "project" as LearningGoal, label: "项目导向", tags: ["project", "output"] },
      { value: "interest" as LearningGoal, label: "兴趣探索", tags: ["quest", "coach"] },
    ],
  },
  {
    id: "q2",
    field: "currentLevel",
    title: "你现在大概是什么水平？",
    subtitle: "我们会根据你的基础调整难度",
    options: [
      { value: "beginner" as CurrentLevel, label: "完全新手", tags: ["quest", "coach"] },
      { value: "familiar" as CurrentLevel, label: "学过但不扎实", tags: ["sprint", "review"] },
      { value: "intermediate" as CurrentLevel, label: "有基础", tags: ["challenge", "quest"] },
      { value: "advanced" as CurrentLevel, label: "进阶巩固", tags: ["challenge", "project"] },
    ],
  },
  {
    id: "q3",
    field: "motivationType",
    title: "什么最能让你坚持？",
    subtitle: "了解你的动力来源",
    options: [
      { value: "growth" as MotivationType, label: "看到自己的进步", tags: ["quest", "feedback"] },
      { value: "companion" as MotivationType, label: "有人陪伴、提醒", tags: ["coach"] },
      { value: "challenge" as MotivationType, label: "攻克难题的成就感", tags: ["challenge"] },
      { value: "deadline" as MotivationType, label: "明确的截止日期", tags: ["sprint"] },
      { value: "reward" as MotivationType, label: "即时奖励、打卡", tags: ["quest", "sprint"] },
    ],
  },
  {
    id: "q4",
    field: "interestTag",
    title: "你更喜欢哪类例子？",
    subtitle: "我们会优先推荐这类内容",
    options: [
      { value: "real_world" as InterestTag, label: "真实场景、案例", tags: ["project"] },
      { value: "abstract" as InterestTag, label: "抽象概念、原理", tags: ["theory"] },
      { value: "hands_on" as InterestTag, label: "动手实践、练习", tags: ["project", "challenge"] },
      { value: "theory" as InterestTag, label: "理论推导、证明", tags: ["quest"] },
      { value: "mixed" as InterestTag, label: "混合，看具体内容", tags: [] },
    ],
  },
  {
    id: "q5",
    field: "timePreference",
    title: "你一次通常愿意学多久？",
    subtitle: "帮助我们规划单次学习时长",
    options: [
      { value: "short" as TimePreference, label: "10–15 分钟", tags: ["sprint", "coach"] },
      { value: "medium" as TimePreference, label: "25–35 分钟", tags: ["quest"] },
      { value: "long" as TimePreference, label: "45–60 分钟", tags: ["challenge", "project"] },
      { value: "flexible" as TimePreference, label: "看状态，不固定", tags: ["coach", "quest"] },
    ],
  },
];
