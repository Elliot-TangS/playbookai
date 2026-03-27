import {
  AIWorldCompilation,
  DailyQuest,
  FrameworkEdge,
  FrameworkNode,
  MasteryState,
  MistakeRecord,
  RepairPlan,
  ReviewLoop,
  RewardEvent,
  World,
  Zone,
} from "@/types/learning";

const now = new Date();
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
const in36Hours = new Date(now.getTime() + 36 * 60 * 60 * 1000).toISOString();
const in72Hours = new Date(now.getTime() + 72 * 60 * 60 * 1000).toISOString();

const rewardEvents: RewardEvent[] = [
  {
    id: "reward-route-1",
    label: "Route Push",
    type: "xp",
    amount: 120,
    description: "Advance the main route and move the world compiler to the next gate.",
  },
  {
    id: "reward-checkpoint-open",
    label: "Systems Reach Unlock",
    type: "zone_unlock",
    targetId: "zone-systems",
    description: "Passing the checkpoint reveals the Systems Reach zone.",
  },
  {
    id: "reward-repair-clear",
    label: "Repair Branch Resolved",
    type: "repair_clear",
    amount: 90,
    targetId: "repair-causal-loop",
    description: "Closing the causal loop repair stabilizes one weak concept.",
  },
  {
    id: "reward-boss-open",
    label: "Boss Access",
    type: "boss_unlock",
    targetId: "boss-war-room",
    description: "Sufficient mastery plus checkpoint success unlocks the boss encounter.",
  },
];

const repairPlans: RepairPlan[] = [
  {
    id: "repair-plan-causal",
    title: "Repair Linear-Cause Thinking",
    rootCauseCluster: "Causal modeling confusion",
    linkedMissionNodeId: "mission-feedback-loops",
    repairNodeId: "repair-causal-loop",
    retryNodeId: "checkpoint-assumption-gate",
    steps: [
      "Contrast linear chains with circular feedback.",
      "Rebuild the failed scenario using reinforcing and balancing loops.",
      "Retry the blocked checkpoint with the repaired model.",
    ],
    completionFeedback:
      "Your reasoning graph now detects feedback instead of isolated events. Gate confidence improved.",
  },
  {
    id: "repair-plan-zero-sum",
    title: "Repair Zero-Sum Reflex",
    rootCauseCluster: "Incentive framing error",
    linkedMissionNodeId: "mission-game-theory",
    repairNodeId: "repair-incentive-reframe",
    retryNodeId: "boss-war-room",
    steps: [
      "Identify where value can be expanded rather than divided.",
      "Map player incentives before choosing a response.",
      "Replay the challenge with a non-zero-sum strategy.",
    ],
    completionFeedback:
      "Negotiation logic upgraded. Strategic synthesis paths now favor win-win routes where possible.",
  },
];

const reviewLoops: ReviewLoop[] = [
  {
    id: "review-loop-principles",
    conceptIds: ["concept-first-principles", "concept-assumption-audit"],
    reviewNodeId: "review-principles-sweep",
    dueAt: tomorrow,
    risk: "high",
    reason: "Core decomposition concepts are starting to decay after 3 days without reuse.",
  },
];

const masteryStates: MasteryState[] = [
  {
    id: "mastery-first-principles",
    conceptId: "concept-first-principles",
    zoneId: "zone-foundry",
    concept: "First principles decomposition",
    score: 78,
    band: "stable",
    decayLevel: "medium",
    lastPracticedAt: now.toISOString(),
    nextReviewAt: tomorrow,
    weakSignals: ["Relies on analogy before decomposition"],
  },
  {
    id: "mastery-assumption-audit",
    conceptId: "concept-assumption-audit",
    zoneId: "zone-foundry",
    concept: "Assumption audit",
    score: 64,
    band: "developing",
    decayLevel: "high",
    lastPracticedAt: now.toISOString(),
    nextReviewAt: tomorrow,
    weakSignals: ["Skips hidden constraints in scenario analysis"],
  },
  {
    id: "mastery-feedback-loops",
    conceptId: "concept-feedback-loops",
    zoneId: "zone-systems",
    concept: "Feedback loop mapping",
    score: 41,
    band: "fragile",
    decayLevel: "high",
    lastPracticedAt: now.toISOString(),
    nextReviewAt: tomorrow,
    weakSignals: ["Confuses balancing and reinforcing loops"],
  },
  {
    id: "mastery-system-delay",
    conceptId: "concept-system-delay",
    zoneId: "zone-systems",
    concept: "Delay and oscillation",
    score: 52,
    band: "developing",
    decayLevel: "medium",
    lastPracticedAt: now.toISOString(),
    nextReviewAt: in36Hours,
    weakSignals: ["Misses lag between action and visible response"],
  },
  {
    id: "mastery-incentive-design",
    conceptId: "concept-incentive-design",
    zoneId: "zone-war-room",
    concept: "Incentive design",
    score: 36,
    band: "fragile",
    decayLevel: "medium",
    lastPracticedAt: now.toISOString(),
    nextReviewAt: in72Hours,
    weakSignals: ["Defaults to zero-sum assumptions"],
  },
  {
    id: "mastery-strategy-synthesis",
    conceptId: "concept-strategy-synthesis",
    zoneId: "zone-war-room",
    concept: "Strategic synthesis",
    score: 29,
    band: "fragile",
    decayLevel: "low",
    lastPracticedAt: now.toISOString(),
    nextReviewAt: in72Hours,
    weakSignals: ["Builds tactics before model alignment"],
  },
];

const mistakeRecords: MistakeRecord[] = [
  {
    id: "mistake-causal-loop",
    nodeId: "checkpoint-assumption-gate",
    questionId: "q-checkpoint-causal",
    conceptId: "concept-feedback-loops",
    selectedAnswer: "Direct cause chain only",
    rootCauseCluster: "Causal modeling confusion",
    severity: "high",
    detectedAt: now.toISOString(),
    repairPlanId: "repair-plan-causal",
    repairNodeId: "repair-causal-loop",
    isResolved: false,
  },
  {
    id: "mistake-incentive",
    nodeId: "mission-game-theory",
    questionId: "q-game-non-zero",
    conceptId: "concept-incentive-design",
    selectedAnswer: "Treat every negotiation as zero-sum",
    rootCauseCluster: "Incentive framing error",
    severity: "medium",
    detectedAt: now.toISOString(),
    repairPlanId: "repair-plan-zero-sum",
    repairNodeId: "repair-incentive-reframe",
    isResolved: false,
  },
];

// ── Nodes: no position field — Dagre computes layout from edges ──────

const nodes: Record<string, FrameworkNode> = {
  "mission-signal-scan": {
    id: "mission-signal-scan",
    worldId: "world-strategy-atlas",
    zoneId: "zone-foundry",
    kind: "mission",
    templateId: "quick-answer",
    state: "completed",
    title: "Signal Scan",
    subtitle: "Extract the world grammar from the source.",
    summary:
      "Establish the core vocabulary and identify which ideas become map-worthy progression nodes.",
    estimatedMinutes: 12,
    xpReward: 80,
    difficulty: 1,
    nextNodeIds: ["mission-first-principles"],
    rewardEventIds: ["reward-route-1"],
    conceptCards: [
      {
        id: "card-signal-1",
        title: "Signal before summary",
        format: "concept",
        summary: "Map the repeated mental moves in the material before compressing it into notes.",
        signal: "Repeated mechanisms are world-building candidates.",
      },
    ],
    challengeSequence: [
      "Scan repeated patterns.",
      "Separate concepts from examples.",
      "Promote the high-leverage concepts into route candidates.",
    ],
    questions: [
      {
        id: "q-signal-scan",
        type: "multiple_choice",
        prompt: "What should the compiler extract first from a dense knowledge source?",
        options: [
          "A long summary paragraph",
          "Repeated mechanisms and concepts",
          "Only the hardest examples",
        ],
        correctIndex: 1,
        explanation: "The engine needs reusable mechanisms before it can build missions.",
        wrongReason: "Summaries hide the progression grammar needed for gameplay.",
        correctConcept: "Extract repeated concepts and actions first.",
        masteryConceptId: "concept-first-principles",
        difficulty: 1,
      },
    ],
    unlockConsequences: ["Unlock the decomposition mission route."],
  },
  "mission-first-principles": {
    id: "mission-first-principles",
    worldId: "world-strategy-atlas",
    zoneId: "zone-foundry",
    kind: "mission",
    templateId: "sort-master",
    state: "active",
    title: "First Principles Forge",
    subtitle: "Break the chapter into irreducible truths.",
    summary:
      "Turn borrowed explanations into base truths, then rebuild a cleaner model that can drive future zones.",
    estimatedMinutes: 20,
    xpReward: 120,
    difficulty: 2,
    nextNodeIds: ["checkpoint-assumption-gate", "review-principles-sweep"],
    unlockRule: {
      type: "complete_nodes",
      label: "Complete Signal Scan to open the forge.",
      requiredNodeIds: ["mission-signal-scan"],
    },
    rewardEventIds: ["reward-route-1"],
    conceptCards: [
      {
        id: "card-principles-1",
        title: "Decompose borrowed claims",
        format: "concept",
        summary: "Strip away convention and ask what must still remain true.",
        signal: "If the answer depends on analogy, you have not decomposed far enough.",
      },
      {
        id: "card-principles-2",
        title: "Audit assumptions",
        format: "pattern",
        summary: "List hidden assumptions before solving the visible problem.",
        signal: "Assumptions are future checkpoint gates.",
      },
    ],
    challengeSequence: [
      "List the visible claim.",
      "Remove analogy and inherited framing.",
      "Rebuild a simpler causal model from base truths.",
    ],
    questions: [
      {
        id: "q-principles-1",
        type: "scenario",
        prompt:
          "A team says growth is impossible because their market is saturated. What is the first-principles move?",
        options: [
          "Accept the market framing and optimize ads",
          "Break down what 'saturated' really means in behavior and constraints",
          "Copy a competitor's funnel",
        ],
        correctIndex: 1,
        explanation: "First principles dissolves labels and re-examines real constraints.",
        wrongReason: "Inherited labels short-circuit the decomposition step.",
        correctConcept: "Rebuild the problem from observable truths, not inherited category labels.",
        masteryConceptId: "concept-first-principles",
        difficulty: 2,
        linkedRepairNodeId: "repair-causal-loop",
      },
    ],
    unlockConsequences: [
      "Unlock Assumption Gate.",
      "Start the first review loop for high-leverage concepts.",
    ],
  },
  "checkpoint-assumption-gate": {
    id: "checkpoint-assumption-gate",
    worldId: "world-strategy-atlas",
    zoneId: "zone-foundry",
    kind: "checkpoint",
    templateId: "review-variant",
    state: "unlocked",
    title: "Assumption Gate",
    subtitle: "Checkpoint gate before zone expansion.",
    summary:
      "Validate that the player can move from decomposition into causal structure without relying on narrative shortcuts.",
    estimatedMinutes: 15,
    xpReward: 180,
    difficulty: 3,
    nextNodeIds: ["mission-feedback-loops"],
    unlockRule: {
      type: "complete_nodes",
      label: "Complete the forge to enter the gate.",
      requiredNodeIds: ["mission-first-principles"],
    },
    rewardEventIds: ["reward-checkpoint-open"],
    gateLabel: "Checkpoint Gate",
    gateRules: [
      "Score at least 2 of 3 diagnostic questions correctly.",
      "Clear the high-severity repair branch if causal reasoning fails.",
    ],
    questions: [
      {
        id: "q-checkpoint-causal",
        type: "diagnosis",
        prompt:
          "Revenue rises after marketing spend, which funds more marketing, which further increases revenue. What structure matters most?",
        options: [
          "A simple linear chain",
          "A reinforcing feedback loop",
          "An unrelated coincidence",
        ],
        correctIndex: 1,
        explanation: "The mechanism compounds on itself, which is a reinforcing loop.",
        wrongReason: "Linear thinking misses the recurrence that drives compounding behavior.",
        correctConcept: "Look for loops when outputs feed back into future inputs.",
        masteryConceptId: "concept-feedback-loops",
        difficulty: 3,
        linkedRepairNodeId: "repair-causal-loop",
      },
    ],
    retryProtocol: "Failing the gate spawns or keeps open the repair branch before the next attempt.",
  },
  "review-principles-sweep": {
    id: "review-principles-sweep",
    worldId: "world-strategy-atlas",
    zoneId: "zone-foundry",
    kind: "review",
    state: "unlocked",
    title: "Review Sweep",
    subtitle: "Refresh decaying decomposition skills.",
    summary:
      "A quick loop to stabilize first-principles decomposition before it decays into analogy-driven reasoning.",
    estimatedMinutes: 8,
    xpReward: 60,
    difficulty: 1,
    nextNodeIds: ["checkpoint-assumption-gate"],
    unlockRule: {
      type: "review_due",
      label: "Decay risk detected on first-principles concepts.",
    },
    rewardEventIds: ["reward-route-1"],
    reviewLoopId: "review-loop-principles",
    reviewReason: "Mastery decay detected in the concept cluster.",
    reviewChecklist: [
      "Rebuild one problem from base truths.",
      "Name the hidden assumptions explicitly.",
      "Restate the model in one sentence.",
    ],
  },
  "mission-feedback-loops": {
    id: "mission-feedback-loops",
    worldId: "world-strategy-atlas",
    zoneId: "zone-systems",
    kind: "mission",
    state: "locked",
    title: "Feedback Loop Fieldwork",
    subtitle: "Model the system after the gate opens.",
    summary:
      "Translate isolated events into reinforcing and balancing loops so the world can evolve beyond chapter summaries.",
    estimatedMinutes: 24,
    xpReward: 160,
    difficulty: 3,
    nextNodeIds: ["mission-game-theory"],
    unlockRule: {
      type: "zone_unlock",
      label: "Pass the Assumption Gate to reveal Systems Reach.",
      requiredZoneId: "zone-systems",
    },
    rewardEventIds: ["reward-route-1"],
    conceptCards: [
      {
        id: "card-feedback-1",
        title: "Loops over lines",
        format: "concept",
        summary: "System behavior comes from recurring structures, not one-off events.",
        signal: "If an output changes future inputs, a loop exists.",
      },
      {
        id: "card-feedback-2",
        title: "Delay creates oscillation",
        format: "counter-example",
        summary: "Late feedback can cause overcorrection and instability.",
        signal: "The lag is often the hidden boss mechanic.",
      },
    ],
    challengeSequence: [
      "Map the loop.",
      "Locate the delay.",
      "Predict the likely oscillation or collapse pattern.",
    ],
    questions: [
      {
        id: "q-feedback-1",
        type: "diagnosis",
        prompt:
          "Inventory is replenished only after a 3-week reporting lag, causing repeated over-ordering. What hidden factor explains the swings?",
        options: ["Customer sentiment", "System delay", "Marketing quality"],
        correctIndex: 1,
        explanation: "Delay between signal and action creates oscillation.",
        wrongReason: "You cannot fix a delay problem by only optimizing surface variables.",
        correctConcept: "Model lag before prescribing action.",
        masteryConceptId: "concept-system-delay",
        difficulty: 3,
      },
    ],
    unlockConsequences: ["Open the strategy route toward multi-agent decisions."],
  },
  "repair-causal-loop": {
    id: "repair-causal-loop",
    worldId: "world-strategy-atlas",
    zoneId: "zone-systems",
    kind: "repair",
    state: "unlocked",
    title: "Repair: Causal Loop Reset",
    subtitle: "Repair branch spawned from checkpoint failure.",
    summary:
      "Rebuild the failed checkpoint model so the player can move back onto the recommended route with stronger causal reasoning.",
    estimatedMinutes: 12,
    xpReward: 90,
    difficulty: 2,
    templateId: "quick-answer",
    nextNodeIds: ["checkpoint-assumption-gate"],
    unlockRule: {
      type: "repair_clear",
      label: "Spawned because the checkpoint detected a causal-modeling weakness.",
      requiredRepairPlanId: "repair-plan-causal",
    },
    rewardEventIds: ["reward-repair-clear"],
    repairPlanId: "repair-plan-causal",
    linkedMistakeIds: ["mistake-causal-loop"],
    relearnPath: [
      "Compare linear chains vs loops.",
      "Re-solve the failed scenario.",
      "Return to the checkpoint immediately.",
    ],
    retryNodeId: "checkpoint-assumption-gate",
  },
  "mission-game-theory": {
    id: "mission-game-theory",
    worldId: "world-strategy-atlas",
    zoneId: "zone-war-room",
    kind: "mission",
    state: "locked",
    title: "Incentive Theater",
    subtitle: "Transition from systems to strategic interaction.",
    summary:
      "Model players, incentives, and changing payoffs so strategy can be compiled as a dynamic world rather than static advice.",
    estimatedMinutes: 28,
    xpReward: 180,
    difficulty: 4,
    nextNodeIds: ["boss-war-room", "repair-incentive-reframe"],
    unlockRule: {
      type: "complete_nodes",
      label: "Complete Feedback Loop Fieldwork to open strategic interaction.",
      requiredNodeIds: ["mission-feedback-loops"],
    },
    rewardEventIds: ["reward-boss-open"],
    conceptCards: [
      {
        id: "card-incentive-1",
        title: "Players respond to incentives, not intentions",
        format: "concept",
        summary: "To predict a move, map incentives and constraints before preferences.",
        signal: "When behavior surprises you, incentives are probably misread.",
      },
    ],
    challengeSequence: [
      "Identify players.",
      "Estimate payoffs.",
      "Test for non-zero-sum moves before escalating conflict.",
    ],
    questions: [
      {
        id: "q-game-non-zero",
        type: "scenario",
        prompt:
          "Two teams share a platform budget but can also grow the total pie by improving retention. What framing is strongest?",
        options: ["Always zero-sum", "Potentially non-zero-sum", "Purely random"],
        correctIndex: 1,
        explanation: "Retention can expand total value, making cooperation strategically meaningful.",
        wrongReason: "A zero-sum reflex blocks strategies that grow the system instead of dividing it.",
        correctConcept: "Check if value can be expanded before assuming competition.",
        masteryConceptId: "concept-incentive-design",
        difficulty: 4,
        linkedRepairNodeId: "repair-incentive-reframe",
      },
    ],
    unlockConsequences: ["Reveal the boss node once route mastery is high enough."],
  },
  "repair-incentive-reframe": {
    id: "repair-incentive-reframe",
    worldId: "world-strategy-atlas",
    zoneId: "zone-war-room",
    kind: "repair",
    state: "locked",
    title: "Repair: Incentive Reframe",
    subtitle: "Reset zero-sum framing before the boss fight.",
    summary:
      "A targeted repair branch that corrects incentive framing so the boss encounter can be solved with strategic flexibility.",
    estimatedMinutes: 10,
    xpReward: 95,
    difficulty: 3,
    nextNodeIds: ["mission-game-theory"],
    unlockRule: {
      type: "repair_clear",
      label: "Spawn when mission diagnostics detect zero-sum reflexes.",
      requiredRepairPlanId: "repair-plan-zero-sum",
    },
    rewardEventIds: ["reward-repair-clear"],
    repairPlanId: "repair-plan-zero-sum",
    linkedMistakeIds: ["mistake-incentive"],
    relearnPath: [
      "Locate expandable value.",
      "Map incentives and power asymmetry.",
      "Replay the negotiation with a cooperative branch.",
    ],
    retryNodeId: "mission-game-theory",
  },
  "boss-war-room": {
    id: "boss-war-room",
    worldId: "world-strategy-atlas",
    zoneId: "zone-war-room",
    kind: "boss",
    templateId: "boss-battle",
    state: "locked",
    title: "Boss: Strategy War Room",
    subtitle: "Synthesize decomposition, systems, and incentives.",
    summary:
      "The final encounter where the learner must coordinate multiple models under uncertainty and unlock the world's final route.",
    estimatedMinutes: 35,
    xpReward: 420,
    difficulty: 5,
    nextNodeIds: [],
    unlockRule: {
      type: "mastery_threshold",
      label: "Reach 65 global mastery and clear the route into the war room.",
      requiredMasteryScore: 65,
    },
    rewardEventIds: ["reward-boss-open"],
    bossLabel: "Synthesis Boss",
    phases: [
      "Phase 1: decompose a noisy scenario.",
      "Phase 2: map the system and delays.",
      "Phase 3: choose an incentive-aware action sequence.",
    ],
    questions: [
      {
        id: "q-boss-1",
        type: "scenario",
        prompt:
          "A product team sees churn, discount pressure, and channel conflict. Which first move is strongest?",
        options: [
          "Launch price cuts immediately",
          "Map the feedback loops and incentive conflicts before intervening",
          "Copy the market leader's tactics",
        ],
        correctIndex: 1,
        explanation: "The boss requires system-level synthesis before tactical response.",
        wrongReason: "Tactical moves without model alignment usually amplify the hidden problem.",
        correctConcept: "Synthesize models before action.",
        masteryConceptId: "concept-strategy-synthesis",
        difficulty: 5,
      },
    ],
    victoryUnlocks: [
      "Unlock final world clear.",
      "Promote the player to synthesis-level route planning.",
    ],
  },
};

const edges: FrameworkEdge[] = [
  { id: "edge-1", from: "mission-signal-scan", to: "mission-first-principles", branch: "main", highlight: "recommended" },
  { id: "edge-2", from: "mission-first-principles", to: "checkpoint-assumption-gate", branch: "main", highlight: "recommended" },
  { id: "edge-3", from: "mission-first-principles", to: "review-principles-sweep", branch: "review" },
  { id: "edge-4", from: "review-principles-sweep", to: "checkpoint-assumption-gate", branch: "review" },
  { id: "edge-5", from: "checkpoint-assumption-gate", to: "mission-feedback-loops", branch: "main", highlight: "recommended" },
  { id: "edge-6", from: "checkpoint-assumption-gate", to: "repair-causal-loop", branch: "repair", highlight: "critical" },
  { id: "edge-7", from: "repair-causal-loop", to: "checkpoint-assumption-gate", branch: "repair" },
  { id: "edge-8", from: "mission-feedback-loops", to: "mission-game-theory", branch: "main", highlight: "recommended" },
  { id: "edge-9", from: "mission-game-theory", to: "repair-incentive-reframe", branch: "repair" },
  { id: "edge-10", from: "mission-game-theory", to: "boss-war-room", branch: "main", highlight: "recommended" },
];

const zones: Zone[] = [
  {
    id: "zone-foundry",
    worldId: "world-strategy-atlas",
    title: "Foundry Basin",
    description: "Compile raw knowledge into mission-ready concepts and gates.",
    order: 1,
    state: "active",
    unlockSummary: "Entry zone. Active as soon as a material is compiled.",
    nodeIds: [
      "mission-signal-scan",
      "mission-first-principles",
      "checkpoint-assumption-gate",
      "review-principles-sweep",
    ],
  },
  {
    id: "zone-systems",
    worldId: "world-strategy-atlas",
    title: "Systems Reach",
    description: "Where causal structures, loops, and delays become visible.",
    order: 2,
    state: "revealed",
    unlockSummary: "Reveal by clearing Assumption Gate; fully active after the gate is passed.",
    nodeIds: ["mission-feedback-loops", "repair-causal-loop"],
  },
  {
    id: "zone-war-room",
    worldId: "world-strategy-atlas",
    title: "Strategy Citadel",
    description: "The final synthesis zone for incentives, conflict, and strategic action.",
    order: 3,
    state: "locked",
    unlockSummary: "Unlock when systems mastery stabilizes and the route crosses into strategy.",
    nodeIds: ["mission-game-theory", "repair-incentive-reframe", "boss-war-room"],
  },
];

const dailyQuests: DailyQuest[] = [
  {
    id: "daily-route-push",
    kind: "route_push",
    title: "Push the Main Route",
    directive: "Complete First Principles Forge and move the compiler to Assumption Gate.",
    targetNodeIds: ["mission-first-principles", "checkpoint-assumption-gate"],
    progress: 1,
    goal: 2,
    xpReward: 140,
    expiresAt: tomorrow,
  },
  {
    id: "daily-repair-clear",
    kind: "repair_clear",
    title: "Close the Open Repair Branch",
    directive: "Resolve the causal-modeling weakness before retrying the checkpoint.",
    targetNodeIds: ["repair-causal-loop"],
    progress: 0,
    goal: 1,
    xpReward: 110,
    expiresAt: tomorrow,
  },
  {
    id: "daily-review-loop",
    kind: "review_loop",
    title: "Stabilize a Decaying Concept",
    directive: "Run the review sweep to stop first-principles drift.",
    targetNodeIds: ["review-principles-sweep"],
    progress: 0,
    goal: 1,
    xpReward: 90,
    expiresAt: tomorrow,
  },
];

const compilation: AIWorldCompilation = {
  job: {
    id: "job-world-strategy-atlas",
    sourceMaterialName: "systems_strategy_notes.pdf",
    sourceType: "pdf",
    status: "ready",
    startedAt: now.toISOString(),
    completedAt: now.toISOString(),
    stages: [
      { id: "stage-parse", label: "Parse source", detail: "Segmenting chapters, examples, and recurring concepts.", status: "complete" },
      { id: "stage-zone", label: "Partition zones", detail: "Grouping concepts into Foundry, Systems, and Strategy regions.", status: "complete" },
      { id: "stage-route", label: "Compile main route", detail: "Sequencing mission, checkpoint, and boss progression.", status: "complete" },
      { id: "stage-repair", label: "Spawn repair logic", detail: "Preparing repair branches, weak-point tags, and retry loops.", status: "complete" },
      { id: "stage-quests", label: "Generate daily quests", detail: "Selecting the highest-leverage route, review, and repair tasks.", status: "active" },
    ],
  },
  generatedObjects: {
    zoneCount: 3,
    missionCount: 4,
    checkpointCount: 1,
    bossCount: 1,
    repairCount: 2,
    reviewCount: 1,
  },
  compilerNarrative:
    "Knowledge has been compiled into a route-driven learning world with one active checkpoint gate, one open repair branch, and one due review loop.",
};

export const currentWorld: World = {
  id: "world-strategy-atlas",
  title: "Systems Strategy Atlas",
  tagline: "Turn knowledge into a route-driven world of zones, gates, bosses, repairs, and review loops.",
  description:
    "A compiled learning world generated from systems thinking and strategic reasoning material.",
  sourceMaterialName: "systems_strategy_notes.pdf",
  playerLevel: 9,
  currentXp: 2480,
  nextLevelXp: 3200,
  streakDays: 11,
  zones,
  nodes,
  edges,
  masteryStates,
  mistakeRecords,
  repairPlans,
  reviewLoops,
  dailyQuests,
  rewardEvents,
  compilation,
  coachNarrative: {
    title: "AI Coach Narrative",
    summary:
      "Your route is healthy, but the next unlock is being delayed by one causal-modeling weakness and one high-risk review loop.",
    recommendedNodeId: "repair-causal-loop",
    recommendedReason:
      "Clearing the repair branch raises checkpoint pass probability and accelerates zone unlock more than pushing a new lesson right now.",
    riskWarning:
      "If Review Sweep is skipped today, first-principles decomposition may decay and reduce boss readiness later.",
  },
  recommendedRouteNodeIds: [
    "mission-first-principles",
    "checkpoint-assumption-gate",
    "mission-feedback-loops",
    "mission-game-theory",
    "boss-war-room",
  ],
  currentNodeId: "mission-first-principles",
  globalMastery: 57,
  weakestConcepts: ["Feedback loop mapping", "Incentive design"],
};

// ── Helpers ──────────────────────────────────────────────────────────

export function getWorldById(id: string) {
  return currentWorld.id === id ? currentWorld : null;
}

export function getNodeById(id: string) {
  return currentWorld.nodes[id] ?? null;
}

export function getActiveNode(world: World) {
  return world.nodes[world.currentNodeId] ?? null;
}

export function getRecommendedRoute(world: World) {
  return world.recommendedRouteNodeIds.map((id) => world.nodes[id]).filter(Boolean);
}

export function getOpenRepairNodes(world: World) {
  return Object.values(world.nodes).filter(
    (node) => node.kind === "repair" && node.state !== "completed",
  );
}

export function getReviewNodes(world: World) {
  return Object.values(world.nodes).filter((node) => node.kind === "review");
}

export function getOpenMistakes(world: World) {
  return world.mistakeRecords.filter((m) => !m.isResolved);
}

export function getZoneMastery(world: World, zoneId: string) {
  const items = world.masteryStates.filter((s) => s.zoneId === zoneId);
  if (items.length === 0) return 0;
  return Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length);
}

export function getWeakZones(world: World) {
  return world.zones
    .map((zone) => ({ zone, mastery: getZoneMastery(world, zone.id) }))
    .sort((a, b) => a.mastery - b.mastery);
}

export function getNextUnlockPrediction() {
  return {
    label: "Systems Reach Full Unlock",
    condition:
      "Complete Assumption Gate and resolve the open causal repair branch to move the route into Feedback Loop Fieldwork.",
  };
}

export const worlds = [currentWorld];
