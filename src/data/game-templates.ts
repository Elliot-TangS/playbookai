/**
 * 学习游戏模板库
 * 首批 8 个优先级模板，对应《游戏化系统设计文档》Part 9
 */

import type { GameTemplate, KnowledgeType } from "@/types/game-templates";

export const GAME_TEMPLATES: GameTemplate[] = [
  {
    id: "quick-answer",
    name: "快答闪电",
    nameEn: "Quick Answer",
    category: "basic",
    knowledgeTypes: ["definition", "term"],
    interactionType: "single_choice",
    scoringRule: {
      mode: "accuracy",
      timeBonus: false,
      passThreshold: 0.8,
      minCorrect: 4,
    },
    repairRule: { onWrong: "show_concept_then_retry", retryLimit: 2 },
    reviewRule: { variantType: "rephrase_options", spacingDays: [1, 3, 7] },
    interestMappingSupported: true,
    priority: "P0",
  },
  {
    id: "sort-master",
    name: "排序大师",
    nameEn: "Sort Master",
    category: "structure",
    knowledgeTypes: ["process", "causal"],
    interactionType: "drag_order",
    scoringRule: {
      mode: "accuracy",
      timeBonus: false,
      passThreshold: 0.8,
    },
    repairRule: { onWrong: "show_concept_then_retry", retryLimit: 2 },
    reviewRule: { variantType: "rephrase_options", spacingDays: [1, 3, 7] },
    interestMappingSupported: true,
    priority: "P0",
  },
  {
    id: "fill-blank",
    name: "填空冲刺",
    nameEn: "Fill Blank",
    category: "basic",
    knowledgeTypes: ["term", "definition"],
    interactionType: "fill_blank",
    scoringRule: {
      mode: "accuracy",
      timeBonus: false,
      passThreshold: 0.8,
    },
    repairRule: { onWrong: "show_concept_then_retry", retryLimit: 2 },
    reviewRule: { variantType: "rephrase_options", spacingDays: [1, 3, 7] },
    interestMappingSupported: true,
    priority: "P0",
  },
  {
    id: "case-detective",
    name: "案例侦探",
    nameEn: "Case Detective",
    category: "scenario",
    knowledgeTypes: ["case", "diagnosis", "application"],
    interactionType: "multi_step_choice",
    scoringRule: {
      mode: "path_correctness",
      weightByStep: [0.2, 0.3, 0.5],
    },
    repairRule: { onWrong: "show_correct_path_then_retry", retryLimit: 1 },
    reviewRule: { variantType: "new_case_same_concept", spacingDays: [3, 7, 14] },
    interestMappingSupported: true,
    priority: "P0",
  },
  {
    id: "classify-master",
    name: "分类大师",
    nameEn: "Classify Master",
    category: "structure",
    knowledgeTypes: ["classification"],
    interactionType: "drag_classify",
    scoringRule: {
      mode: "accuracy",
      timeBonus: false,
      passThreshold: 0.8,
    },
    repairRule: { onWrong: "show_concept_then_retry", retryLimit: 2 },
    reviewRule: { variantType: "rephrase_options", spacingDays: [1, 3, 7] },
    interestMappingSupported: true,
    priority: "P1",
  },
  {
    id: "scenario-choice",
    name: "情境选择",
    nameEn: "Scenario Choice",
    category: "scenario",
    knowledgeTypes: ["application", "case"],
    interactionType: "single_choice",
    scoringRule: {
      mode: "accuracy",
      timeBonus: false,
      passThreshold: 0.8,
    },
    repairRule: { onWrong: "show_concept_then_retry", retryLimit: 2 },
    reviewRule: { variantType: "new_case_same_concept", spacingDays: [3, 7] },
    interestMappingSupported: true,
    priority: "P1",
  },
  {
    id: "review-variant",
    name: "复习变体",
    nameEn: "Review Variant",
    category: "review",
    knowledgeTypes: ["definition", "term", "process", "case", "comprehensive"],
    interactionType: "single_choice",
    scoringRule: {
      mode: "accuracy",
      timeBonus: false,
      passThreshold: 0.8,
    },
    repairRule: { onWrong: "show_concept_then_retry", retryLimit: 1 },
    reviewRule: { variantType: "rephrase_options", spacingDays: [1, 3, 7, 14] },
    interestMappingSupported: true,
    priority: "P1",
  },
  {
    id: "boss-battle",
    name: "Boss 综合战",
    nameEn: "Boss Battle",
    category: "boss",
    knowledgeTypes: ["comprehensive", "application"],
    interactionType: "multi_question_sequence",
    scoringRule: {
      mode: "all_or_threshold",
      passThreshold: 0.8,
      questionWeights: [0.3, 0.3, 0.4],
      mustIncludePhase2: true,
    },
    repairRule: { onWrong: "branch_to_weak_concept_repair", retryAfterRepair: true },
    reviewRule: { variantType: "new_boss_same_zones" },
    interestMappingSupported: true,
    priority: "P1",
  },
];

/** 按 ID 查找模板 */
export function getTemplateById(id: string): GameTemplate | undefined {
  return GAME_TEMPLATES.find((t) => t.id === id);
}

/** 按知识类型筛选模板 */
export function getTemplatesByKnowledgeType(knowledgeType: string): GameTemplate[] {
  return GAME_TEMPLATES.filter((t) =>
    t.knowledgeTypes.includes(knowledgeType as KnowledgeType)
  );
}

/** 获取 P0 优先模板 */
export function getP0Templates(): GameTemplate[] {
  return GAME_TEMPLATES.filter((t) => t.priority === "P0");
}
