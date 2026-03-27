/**
 * 知识类型 → 游戏模板匹配规则
 * 对应《游戏化系统设计文档》Part 5
 * 纯规则引擎，与 UI 解耦，便于 AI 和编译流程调用
 */

import type { KnowledgeType } from "@/types/game-templates";
import { GAME_TEMPLATES, getTemplateById } from "@/data/game-templates";

export interface TemplateMatchResult {
  templateId: string;
  reason: string;
  /** 不推荐的模板 */
  avoid?: string[];
}

/** 知识类型 → 推荐模板（按优先级） */
const KNOWLEDGE_TO_TEMPLATE: Record<KnowledgeType, { recommend: string[]; avoid: string[] }> = {
  definition: {
    recommend: ["quick-answer", "fill-blank", "review-variant"],
    avoid: ["case-detective", "boss-battle"],
  },
  term: {
    recommend: ["quick-answer", "fill-blank", "sort-master"],
    avoid: ["case-detective", "boss-battle"],
  },
  fact: {
    recommend: ["quick-answer", "review-variant"],
    avoid: ["case-detective", "sort-master"],
  },
  process: {
    recommend: ["sort-master", "classify-master"],
    avoid: ["quick-answer"],
  },
  classification: {
    recommend: ["classify-master", "sort-master"],
    avoid: ["fill-blank"],
  },
  causal: {
    recommend: ["sort-master", "case-detective"],
    avoid: ["quick-answer"],
  },
  case: {
    recommend: ["case-detective", "scenario-choice"],
    avoid: ["quick-answer"],
  },
  diagnosis: {
    recommend: ["case-detective", "scenario-choice"],
    avoid: ["quick-answer"],
  },
  application: {
    recommend: ["scenario-choice", "case-detective", "boss-battle"],
    avoid: ["quick-answer"],
  },
  comprehensive: {
    recommend: ["boss-battle", "review-variant"],
    avoid: ["quick-answer", "fill-blank"],
  },
};

/**
 * 根据知识类型获取推荐模板
 */
export function getRecommendedTemplate(
  knowledgeType: KnowledgeType,
  options?: { nodeKind?: "mission" | "checkpoint" | "boss" }
): TemplateMatchResult {
  const mapping = KNOWLEDGE_TO_TEMPLATE[knowledgeType] ?? {
    recommend: ["quick-answer"],
    avoid: [],
  };

  let templateId = mapping.recommend[0];

  // Boss 节点强制用 boss-battle
  if (options?.nodeKind === "boss") {
    templateId = "boss-battle";
  }
  // Checkpoint 倾向 review-variant 或 quick-answer
  else if (options?.nodeKind === "checkpoint") {
    const checkpointTemplates = ["review-variant", "quick-answer", "scenario-choice"];
    templateId = mapping.recommend.find((id) => checkpointTemplates.includes(id)) ?? "review-variant";
  }
  // Mission 用第一个推荐
  else {
    templateId = mapping.recommend[0];
  }

  const template = getTemplateById(templateId);
  const reason = getReasonForMatch(knowledgeType, templateId);

  return {
    templateId,
    reason,
    avoid: mapping.avoid,
  };
}

function getReasonForMatch(knowledgeType: KnowledgeType, templateId: string): string {
  const reasons: Record<string, string> = {
    "quick-answer": "定义/术语类知识适合快速 recall，多选一反馈即时",
    "sort-master": "流程/因果类知识需要检验顺序理解",
    "fill-blank": "术语/关键词适合填空 recall",
    "case-detective": "案例/诊断类需要多步推理，情境沉浸",
    "classify-master": "分类类知识需要建立结构",
    "scenario-choice": "应用类知识需要情境判断",
    "review-variant": "复习需要变体检测真掌握",
    "boss-battle": "综合复习需要多概念串联",
  };
  return reasons[templateId] ?? `知识类型 ${knowledgeType} 匹配模板 ${templateId}`;
}

/**
 * 获取所有模板（供 AI 选择时使用）
 */
export function getAllTemplates() {
  return GAME_TEMPLATES;
}
