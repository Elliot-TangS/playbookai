/**
 * 学习游戏模板 Schema
 * 对应《游戏化系统设计文档》Part 7
 * AI 先生成框架（模板 + 关卡结构），再生成题目
 */

/** 知识类型：用于模板匹配 */
export type KnowledgeType =
  | "definition"    // 定义
  | "term"         // 术语
  | "fact"         // 事实
  | "process"      // 流程
  | "classification" // 分类
  | "causal"       // 因果链
  | "case"         // 案例
  | "diagnosis"    // 诊断
  | "application"  // 应用
  | "comprehensive"; // 综合复习

/** 模板分类 */
export type TemplateCategory =
  | "basic"        // 基础快节奏
  | "structure"    // 结构化理解
  | "scenario"     // 情境化案例
  | "depth"        // 深度理解
  | "review"       // 复习
  | "boss"         // Boss 战
  | "project";     // 项目任务

/** 互动类型 */
export type InteractionType =
  | "single_choice"       // 多选一
  | "multi_choice"        // 多选多
  | "true_false"          // 正误
  | "fill_blank"          // 填空
  | "drag_match"          // 连连看
  | "drag_order"          // 排序
  | "drag_classify"       // 分类
  | "multi_step_choice"   // 多步选择（案例侦探）
  | "multi_question_sequence" // 多题序列（Boss）
  | "open_ended";         // 开放作答

/** 评分模式 */
export type ScoringMode =
  | "accuracy"            // 正确率，不拼速度
  | "path_correctness"    // 路径正确性
  | "all_or_threshold"   // 全对或达到阈值
  | "weighted";          // 加权

export interface ScoringRule {
  mode: ScoringMode;
  /** 是否加速度分 */
  timeBonus?: boolean;
  /** 通过阈值 0-1 */
  passThreshold?: number;
  /** 最少正确数 */
  minCorrect?: number;
  /** 多步权重 */
  weightByStep?: number[];
  /** 多题权重 */
  questionWeights?: number[];
  /** 是否必须包含某阶段 */
  mustIncludePhase2?: boolean;
}

export interface RepairRule {
  /** 错题后行为 */
  onWrong: "show_concept_then_retry" | "show_correct_path_then_retry" | "branch_to_weak_concept_repair";
  retryLimit?: number;
  retryAfterRepair?: boolean;
}

export interface ReviewRule {
  /** 变体类型 */
  variantType: "rephrase_options" | "new_case_same_concept" | "new_boss_same_zones" | "shuffle_options";
  /** 间隔复习天数 */
  spacingDays?: number[];
}

/** 游戏模板定义 */
export interface GameTemplate {
  id: string;
  name: string;
  nameEn?: string;
  category: TemplateCategory;
  /** 适合的知识类型 */
  knowledgeTypes: KnowledgeType[];
  interactionType: InteractionType;
  scoringRule: ScoringRule;
  repairRule: RepairRule;
  reviewRule: ReviewRule;
  /** 是否支持兴趣映射包装 */
  interestMappingSupported: boolean;
  /** 产品优先级 P0/P1/P2 */
  priority?: "P0" | "P1" | "P2";
}

/** 关卡阶段配置（模板的实例化） */
export interface GameTemplateStage {
  id: string;
  templateId: string;
  title: string;
  /** 题目数量 */
  questionCount?: number;
  /** 多步题的步骤定义 */
  steps?: { id: string; type: string; label: string }[];
  /** Boss 的阶段定义 */
  phases?: { phase: number; label: string; questionIds: string[] }[];
  passCondition: {
    minCorrect?: number;
    passThreshold?: number;
    mustIncludePhase2?: boolean;
  };
}

/** 题目 payload 的通用结构（不同模板有不同 shape） */
export interface QuestionPayloadBase {
  prompt?: string;
  options?: string[];
  context?: string;
  [key: string]: unknown;
}

/** 题目 answer 的通用结构 */
export interface QuestionAnswerBase {
  correctIndex?: number;
  correctIndices?: number[];
  correctPath?: string[];
  correctOrder?: string[];
  correctPairs?: [string, string][];
  text?: string;
  [key: string]: unknown;
}

/** 题目 feedback */
export interface QuestionFeedback {
  explanation: string;
  conceptId?: string;
  wrongReason?: string;
  [key: string]: unknown;
}
