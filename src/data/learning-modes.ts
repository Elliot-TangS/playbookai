/**
 * 五种学习模式定义
 * 每种模式对应一种「学习玩法」
 */

import type { LearningModeId } from "@/types/onboarding";

export interface LearningMode {
  id: LearningModeId;
  title: string;
  subtitle: string;
  description: string;
  bestFor: string[];
  visualTheme: {
    primary: string;
    accent: string;
    icon: string;
  };
  recommendedDailyPlan: string;
}

export const LEARNING_MODES: Record<LearningModeId, LearningMode> = {
  sprint: {
    id: "sprint",
    title: "冲刺模式",
    subtitle: "短平快，考前突击",
    description: "高强度、短周期的集中学习。每天固定时段，快速过完核心知识点，适合有明确截止日期的场景。",
    bestFor: ["考试 / 认证", "时间紧迫", "学过但不扎实"],
    visualTheme: {
      primary: "emerald",
      accent: "emerald-400",
      icon: "Zap",
    },
    recommendedDailyPlan: "每天 2–3 个 15 分钟冲刺，间隔休息",
  },
  quest: {
    id: "quest",
    title: "任务模式",
    subtitle: "闯关升级，稳步推进",
    description: "像 RPG 一样解锁关卡、获得经验。每个任务都有清晰目标，适合喜欢成长反馈、希望系统掌握知识的学习者。",
    bestFor: ["系统掌握", "新手入门", "喜欢进度感"],
    visualTheme: {
      primary: "amber",
      accent: "amber-400",
      icon: "Map",
    },
    recommendedDailyPlan: "每天 1–2 个主线任务，约 25 分钟",
  },
  coach: {
    id: "coach",
    title: "教练模式",
    subtitle: "陪伴式，温和推进",
    description: "AI 教练会定期提醒、鼓励，帮你拆解大目标为小步骤。适合容易拖延、需要陪伴感的学习者。",
    bestFor: ["容易拖延", "需要陪伴", "长期学习"],
    visualTheme: {
      primary: "blue",
      accent: "blue-400",
      icon: "MessageCircle",
    },
    recommendedDailyPlan: "每天 1 次 15–20 分钟，固定时段",
  },
  challenge: {
    id: "challenge",
    title: "挑战模式",
    subtitle: "高难度，突破自我",
    description: "直接上难题、综合题，在挑战中巩固。适合有基础、喜欢攻克难关的学习者。",
    bestFor: ["有基础", "喜欢挑战", "追求突破"],
    visualTheme: {
      primary: "rose",
      accent: "rose-400",
      icon: "Swords",
    },
    recommendedDailyPlan: "每天 1 个挑战，约 30–45 分钟",
  },
  project: {
    id: "project",
    title: "项目模式",
    subtitle: "做中学，产出导向",
    description: "围绕真实项目或场景学习，边做边学。适合技能提升、项目导向的学习者。",
    bestFor: ["技能提升", "项目导向", "动手实践"],
    visualTheme: {
      primary: "violet",
      accent: "violet-400",
      icon: "Layers",
    },
    recommendedDailyPlan: "每周 2–3 次，每次 45–60 分钟",
  },
};
