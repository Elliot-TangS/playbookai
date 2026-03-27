// ── Node kinds and states ────────────────────────────────────────────

export type NodeKind = "mission" | "checkpoint" | "boss" | "repair" | "review";

export type NodeState = "locked" | "unlocked" | "active" | "completed";

export type ZoneState = "locked" | "revealed" | "active" | "completed";

export type DailyQuestKind =
  | "route_push"
  | "checkpoint_gate"
  | "repair_clear"
  | "review_loop"
  | "mastery_stabilize";

export type CompilationStatus = "queued" | "running" | "ready" | "failed";
export type CompilationStageStatus = "complete" | "active" | "queued" | "failed";
export type MasteryBand = "fragile" | "developing" | "stable" | "mastered";
export type DecayLevel = "low" | "medium" | "high";

// ── Unlock rules & rewards ───────────────────────────────────────────

export interface UnlockRule {
  type: "complete_nodes" | "zone_unlock" | "mastery_threshold" | "repair_clear" | "review_due";
  label: string;
  requiredNodeIds?: string[];
  requiredZoneId?: string;
  requiredMasteryScore?: number;
  requiredRepairPlanId?: string;
}

export interface RewardEvent {
  id: string;
  label: string;
  type: "xp" | "zone_unlock" | "boss_unlock" | "repair_clear" | "mastery_gain";
  amount?: number;
  targetId?: string;
  description: string;
}

// ── Content objects ──────────────────────────────────────────────────

export interface ConceptCard {
  id: string;
  title: string;
  format: "concept" | "pattern" | "counter-example";
  summary: string;
  signal: string;
}

export interface Question {
  id: string;
  type: "multiple_choice" | "scenario" | "diagnosis";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongReason: string;
  correctConcept: string;
  masteryConceptId: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  linkedRepairNodeId?: string;
  /** 游戏模板 ID，对应 game-templates 库 */
  templateId?: string;
}

// ── Mastery, mistakes, repair, review ────────────────────────────────

export interface MasteryState {
  id: string;
  conceptId: string;
  zoneId: string;
  concept: string;
  score: number;
  band: MasteryBand;
  decayLevel: DecayLevel;
  lastPracticedAt: string;
  nextReviewAt: string;
  weakSignals: string[];
}

export interface MistakeRecord {
  id: string;
  nodeId: string;
  questionId: string;
  conceptId: string;
  selectedAnswer: string;
  rootCauseCluster: string;
  severity: "low" | "medium" | "high";
  detectedAt: string;
  repairPlanId: string;
  repairNodeId: string;
  isResolved: boolean;
}

export interface RepairPlan {
  id: string;
  title: string;
  rootCauseCluster: string;
  linkedMissionNodeId: string;
  repairNodeId: string;
  retryNodeId: string;
  steps: string[];
  completionFeedback: string;
}

export interface ReviewLoop {
  id: string;
  conceptIds: string[];
  reviewNodeId: string;
  dueAt: string;
  risk: DecayLevel;
  reason: string;
}

// ── Graph edge ───────────────────────────────────────────────────────
// Backend outputs this. No coordinates — layout is computed on frontend.

export interface FrameworkEdge {
  id: string;
  from: string;
  to: string;
  branch: "main" | "repair" | "review";
  highlight?: "recommended" | "critical";
}

// ── Node base & discriminated union ──────────────────────────────────
// Backend outputs these. No `position` — the frontend Dagre layout computes
// x/y automatically from the edge graph.

export interface FrameworkNodeBase {
  id: string;
  worldId: string;
  zoneId: string;
  kind: NodeKind;
  state: NodeState;
  title: string;
  subtitle: string;
  summary: string;
  estimatedMinutes: number;
  xpReward: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  nextNodeIds: string[];
  unlockRule?: UnlockRule;
  rewardEventIds: string[];
  /** 游戏模板 ID，对应 game-templates 库，用于渲染互动形式 */
  templateId?: string;
  /** AI-generated template-driven challenge content. When present, MissionRenderer uses this instead of legacy quiz. */
  challenge?: import("@/types/mission-content").MissionChallenge;
}

export interface MissionNode extends FrameworkNodeBase {
  kind: "mission";
  conceptCards: ConceptCard[];
  challengeSequence: string[];
  questions: Question[];
  unlockConsequences: string[];
}

export interface CheckpointNode extends FrameworkNodeBase {
  kind: "checkpoint";
  gateLabel: string;
  gateRules: string[];
  questions: Question[];
  retryProtocol: string;
}

export interface BossNode extends FrameworkNodeBase {
  kind: "boss";
  bossLabel: string;
  phases: string[];
  questions: Question[];
  victoryUnlocks: string[];
}

export interface RepairNode extends FrameworkNodeBase {
  kind: "repair";
  repairPlanId: string;
  linkedMistakeIds: string[];
  relearnPath: string[];
  retryNodeId: string;
}

export interface ReviewNode extends FrameworkNodeBase {
  kind: "review";
  reviewLoopId: string;
  reviewReason: string;
  reviewChecklist: string[];
}

export type FrameworkNode =
  | MissionNode
  | CheckpointNode
  | BossNode
  | RepairNode
  | ReviewNode;

// ── Zone ─────────────────────────────────────────────────────────────
// No `bounds` — the zone is a grouping label, not a visual rectangle.

export interface Zone {
  id: string;
  worldId: string;
  title: string;
  description: string;
  order: number;
  state: ZoneState;
  unlockSummary: string;
  nodeIds: string[];
}

// ── Daily quests ─────────────────────────────────────────────────────

export interface DailyQuest {
  id: string;
  kind: DailyQuestKind;
  title: string;
  directive: string;
  targetNodeIds: string[];
  progress: number;
  goal: number;
  xpReward: number;
  expiresAt: string;
}

// ── AI compilation ───────────────────────────────────────────────────

export interface AICompilationStage {
  id: string;
  label: string;
  detail: string;
  status: CompilationStageStatus;
}

export interface AICompilationJob {
  id: string;
  sourceMaterialName: string;
  sourceType: "pdf" | "notion" | "slide" | "text";
  status: CompilationStatus;
  startedAt: string;
  completedAt?: string;
  stages: AICompilationStage[];
}

export interface AIWorldCompilation {
  job: AICompilationJob;
  generatedObjects: {
    zoneCount: number;
    missionCount: number;
    checkpointCount: number;
    bossCount: number;
    repairCount: number;
    reviewCount: number;
  };
  compilerNarrative: string;
}

export interface AICoachNarrative {
  title: string;
  summary: string;
  recommendedNodeId: string;
  recommendedReason: string;
  riskWarning: string;
}

// ── World ────────────────────────────────────────────────────────────
// The top-level object the backend AI outputs after compiling source material.

export interface World {
  id: string;
  title: string;
  tagline: string;
  description: string;
  sourceMaterialName: string;
  playerLevel: number;
  currentXp: number;
  nextLevelXp: number;
  streakDays: number;
  zones: Zone[];
  nodes: Record<string, FrameworkNode>;
  edges: FrameworkEdge[];
  masteryStates: MasteryState[];
  mistakeRecords: MistakeRecord[];
  repairPlans: RepairPlan[];
  reviewLoops: ReviewLoop[];
  dailyQuests: DailyQuest[];
  rewardEvents: RewardEvent[];
  compilation: AIWorldCompilation;
  coachNarrative: AICoachNarrative;
  recommendedRouteNodeIds: string[];
  currentNodeId: string;
  globalMastery: number;
  weakestConcepts: string[];
}
