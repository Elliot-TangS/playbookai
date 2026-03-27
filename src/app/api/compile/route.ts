import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { extractText } from "unpdf";
import { getRecommendedTemplate } from "@/lib/template-matcher";
import { formatProfileForPrompt } from "@/lib/profile-to-ai";
import type { World } from "@/types/learning";
import type { LearnerProfileForAI } from "@/types/ai-api";
import type { KnowledgeType } from "@/types/game-templates";
import type { MissionChallenge } from "@/types/mission-content";

/**
 * POST /api/compile
 *
 * 1. Extracts text from the uploaded PDF
 * 2. Sends it to OpenAI with a structured prompt
 * 3. Returns a full World JSON for the frontend framework graph
 *
 * Set OPENAI_API_KEY in .env.local
 */

export const maxDuration = 60;

function id(prefix: string, i: number) {
  return `${prefix}-${i}`;
}

function worldId(title: string) {
  return "world-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "");
}

// ── OpenAI structured output schema description ─────────────────────
// We ask GPT to return a JSON object with zones, concepts, missions,
// questions, etc. Then we assemble it into a full World.

interface AIZone {
  title: string;
  description: string;
  concepts: AIConcept[];
}

interface AIConcept {
  title: string;
  summary: string;
  signal: string;
}

interface AIMission {
  title: string;
  subtitle: string;
  summary: string;
  zone_index: number;
  estimated_minutes: number;
  challenge_steps: string[];
  question: AIQuestion;
  concepts: AIConcept[];
  /** AI-classified knowledge type for template matching */
  knowledge_type?: string;
  /** Optional: AI-generated true/false statements for variety */
  true_false_statements?: { text: string; is_true: boolean; explanation: string }[];
  /** Optional: AI-generated sequence/steps for ordering template */
  sequence_steps?: string[];
}

interface AIQuestion {
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string;
  wrong_reason: string;
}

interface AIOutput {
  zones: AIZone[];
  missions: AIMission[];
}

const SYSTEM_PROMPT = `You are an AI learning framework compiler. You read learning material and extract its real knowledge structure into a structured learning framework with diverse game templates.

CRITICAL: Every title, summary, concept, question, and explanation MUST come from the ACTUAL content of the material. Do NOT use generic placeholders like "Core concept" or "Key idea." Extract REAL terms, theories, definitions, and examples from the text.

Output a JSON object with this exact structure:
{
  "zones": [
    {
      "title": "A specific topic area from the material (e.g. 'Supply and Demand', 'Neural Network Architecture', 'React Hooks')",
      "description": "One sentence describing what this zone covers, using terms from the material",
      "concepts": [
        {
          "title": "A specific concept name from the material",
          "summary": "2-3 sentence explanation using the material's own terminology and examples",
          "signal": "The key insight or pattern the learner must recognize to understand this concept"
        }
      ]
    }
  ],
  "missions": [
    {
      "title": "A specific learning task title referencing real content",
      "subtitle": "What skill or knowledge this mission builds",
      "summary": "2-3 sentences explaining what the learner will understand after this mission",
      "zone_index": 0,
      "estimated_minutes": 15,
      "knowledge_type": "definition|term|process|classification|causal|case|application|comprehensive",
      "challenge_steps": [
        "Read about [specific concept from the material]",
        "Understand the relationship between [concept A] and [concept B]",
        "Apply [concept] to [specific scenario from the material]"
      ],
      "question": {
        "prompt": "A specific diagnostic question that tests understanding of real content",
        "options": ["Option A", "Option B (correct)", "Option C", "Option D"],
        "correct_index": 1,
        "explanation": "Why this is correct, referencing the material's content",
        "wrong_reason": "Why the wrong answers are incorrect"
      },
      "concepts": [
        {
          "title": "Specific concept name",
          "summary": "Explanation using the material's own words and examples",
          "signal": "The pattern or insight to recognize"
        }
      ],
      "true_false_statements": [
        { "text": "A true or false claim about the concept from the material", "is_true": true, "explanation": "Why this is true/false" },
        { "text": "Another claim", "is_true": false, "explanation": "Why this is false" },
        { "text": "Third claim", "is_true": true, "explanation": "Why this is true" }
      ],
      "sequence_steps": ["Step 1 of a process from the material", "Step 2", "Step 3", "Step 4"]
    }
  ]
}

KNOWLEDGE TYPE CLASSIFICATION (required for each mission):
- "definition" = defining what something IS
- "term" = vocabulary, naming, labeling
- "process" = steps, sequences, workflows, algorithms
- "classification" = categorizing, sorting into groups
- "causal" = cause-and-effect, reasoning chains
- "case" = real-world scenarios, applied analysis
- "application" = using knowledge to solve problems
- "comprehensive" = synthesizing multiple concepts

IMPORTANT: For each mission, you MUST also generate:
- "true_false_statements": 3 true/false claims about the mission's content (for variety in game templates)
- "sequence_steps": If the knowledge is process-oriented, provide 4-6 ordered steps

Rules:
- Zone titles MUST use real topic names from the material
- Mission titles MUST reference specific concepts from the material
- Questions MUST test understanding of real content
- true_false_statements should test common misconceptions from the material
- sequence_steps should reflect real processes or logical orderings from the material
- Create 2-3 missions per zone
- Output ONLY valid JSON, no markdown, no explanation`;

async function callOpenAI(
  pdfText: string,
  title: string,
  zoneCount: number,
  difficulty: string,
  learnerProfile?: LearnerProfileForAI,
): Promise<AIOutput> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.startsWith("sk-xxxx")) {
    throw new Error("OPENAI_API_KEY not configured");
  }

  const openai = new OpenAI({ apiKey });

  const trimmedText = pdfText.slice(0, 15000);

  const profileContext = learnerProfile
    ? `\n\nLEARNER PROFILE (use this to personalize content):\n${formatProfileForPrompt(learnerProfile)}\n\n- Prefer ${learnerProfile.explanationStyle} explanations.\n- Challenge intensity: ${learnerProfile.challengePreference}.\n- Use ${learnerProfile.interestTags.join("/")} style examples when possible.\n- Coach tone should feel ${learnerProfile.coachTone}.\n`
    : "";

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Material title: "${title}"
Number of zones to create: ${zoneCount}
Difficulty level: ${difficulty}
${profileContext}
IMPORTANT: Read the material below carefully. Extract REAL concepts, terms, definitions, and examples from it. Every zone title, mission title, concept, and question must be based on the ACTUAL content below — not generic templates.

--- BEGIN MATERIAL ---
${trimmedText}
--- END MATERIAL ---

Now generate the learning framework JSON based on the actual content above.`,
      },
    ],
    temperature: 0.5,
    max_tokens: 6000,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty response from OpenAI");

  return JSON.parse(raw) as AIOutput;
}

/**
 * Generate a MissionChallenge from AI mission data based on template type.
 */
function buildChallenge(m: AIMission, templateId: string): MissionChallenge | undefined {
  const knowledgeType = (m.knowledge_type || "definition") as KnowledgeType;

  if (templateId === "sort-master" && m.sequence_steps && m.sequence_steps.length >= 3) {
    const correct = m.sequence_steps.map((label, i) => ({ id: `seq-${i}`, label }));
    const shuffled = [...correct].sort(() => Math.random() - 0.5);
    return {
      type: "sequence_order",
      instruction: `Arrange the following steps in the correct order for: ${m.title}`,
      correctOrder: correct,
      shuffledOrder: shuffled,
    };
  }

  if (templateId === "fill-blank" && m.true_false_statements && m.true_false_statements.length >= 2) {
    return {
      type: "true_false",
      statements: m.true_false_statements.map((s, i) => ({
        id: `tf-${i}`,
        text: s.text,
        isTrue: s.is_true,
        explanation: s.explanation,
      })),
    };
  }

  if (templateId === "review-variant" && m.true_false_statements && m.true_false_statements.length >= 2) {
    return {
      type: "true_false",
      statements: m.true_false_statements.map((s, i) => ({
        id: `rv-${i}`,
        text: s.text,
        isTrue: s.is_true,
        explanation: s.explanation,
      })),
    };
  }

  if (templateId === "classify-master" && m.concepts && m.concepts.length >= 2) {
    const cats = [
      { id: "cat-core", label: "Core Concepts" },
      { id: "cat-support", label: "Supporting Details" },
    ];
    const items = m.concepts.map((c, i) => ({
      id: `cl-${i}`,
      label: c.title,
      correctCategoryId: i < Math.ceil(m.concepts.length / 2) ? "cat-core" : "cat-support",
    }));
    return {
      type: "classification_sort",
      instruction: `Classify these concepts from "${m.title}" into the correct categories.`,
      categories: cats,
      items,
    };
  }

  if (templateId === "scenario-choice" || templateId === "case-detective") {
    return {
      type: "confidence_check",
      prompt: m.question.prompt,
      options: m.question.options,
      correctIndex: m.question.correct_index,
      explanation: m.question.explanation,
    };
  }

  // Default: multiple_choice
  return {
    type: "multiple_choice",
    prompt: m.question.prompt,
    options: m.question.options,
    correctIndex: m.question.correct_index,
    explanation: m.question.explanation,
    wrongReason: m.question.wrong_reason,
  };
}

function assembleWorld(
  ai: AIOutput,
  title: string,
  description: string,
  fileName: string,
  difficulty: string,
): World {
  const wid = worldId(title);
  const now = new Date().toISOString();
  const diffBase = difficulty === "beginner" ? 1 : difficulty === "advanced" ? 3 : 2;

  const allNodes: World["nodes"] = {};
  const allEdges: World["edges"] = [];
  const allZones: World["zones"] = [];
  const route: string[] = [];
  let ec = 0;
  let prev: string | null = null;

  const missionsByZone: Record<number, AIMission[]> = {};
  for (const m of ai.missions) {
    const zi = m.zone_index;
    if (!missionsByZone[zi]) missionsByZone[zi] = [];
    missionsByZone[zi].push(m);
  }

  for (let zi = 0; zi < ai.zones.length; zi++) {
    const zone = ai.zones[zi];
    const zoneId = id("zone", zi);
    const nodeIds: string[] = [];
    const missions = missionsByZone[zi] ?? [];

    for (let mi = 0; mi < missions.length; mi++) {
      const m = missions[mi];
      const nid = id(`mission-z${zi}`, mi);
      const isFirst = zi === 0 && mi === 0;
      nodeIds.push(nid);
      route.push(nid);

      const knowledgeType = (m.knowledge_type || "definition") as KnowledgeType;
      const missionTemplate = getRecommendedTemplate(knowledgeType, { nodeKind: "mission" });
      const missionChallenge = buildChallenge(m, missionTemplate.templateId);
      allNodes[nid] = {
        id: nid,
        worldId: wid,
        zoneId,
        kind: "mission",
        templateId: missionTemplate.templateId,
        challenge: missionChallenge,
        state: isFirst ? "active" : "unlocked",
        title: m.title,
        subtitle: m.subtitle,
        summary: m.summary,
        estimatedMinutes: m.estimated_minutes || 15,
        xpReward: 80 + zi * 40 + mi * 20,
        difficulty: Math.min(5, diffBase + zi) as 1 | 2 | 3 | 4 | 5,
        nextNodeIds: [],
        rewardEventIds: [],
        conceptCards: (m.concepts || []).map((c, ci) => ({
          id: `card-${nid}-${ci}`,
          title: c.title,
          format: "concept" as const,
          summary: c.summary,
          signal: c.signal,
        })),
        challengeSequence: m.challenge_steps || ["Read the concept.", "Answer the question."],
        questions: [
          {
            id: `q-${nid}`,
            type: "multiple_choice" as const,
            prompt: m.question.prompt,
            options: m.question.options,
            correctIndex: m.question.correct_index,
            explanation: m.question.explanation,
            wrongReason: m.question.wrong_reason,
            correctConcept: m.question.explanation,
            masteryConceptId: `concept-${nid}`,
            difficulty: Math.min(5, diffBase + zi) as 1 | 2 | 3 | 4 | 5,
            templateId: missionTemplate.templateId,
          },
        ],
        unlockConsequences: ["Unlock the next step."],
      };

      if (prev) {
        allNodes[prev].nextNodeIds.push(nid);
        allEdges.push({ id: id("edge", ec++), from: prev, to: nid, branch: "main", highlight: "recommended" });
      }
      prev = nid;
    }

    if (zi < ai.zones.length - 1) {
      const cpid = id(`checkpoint-z${zi}`, 0);
      nodeIds.push(cpid);
      route.push(cpid);

      const zoneConcepts = zone.concepts?.map(c => c.title).join(", ") ?? zone.title;
      const cpQuestions = missions
        .filter(m => m.question)
        .map((m, qi) => ({
          id: `q-${cpid}-${qi}`,
          type: "diagnosis" as const,
          prompt: m.question.prompt,
          options: m.question.options,
          correctIndex: m.question.correct_index,
          explanation: m.question.explanation,
          wrongReason: m.question.wrong_reason,
          correctConcept: m.question.explanation,
          masteryConceptId: `concept-${cpid}-${qi}`,
          difficulty: Math.min(5, diffBase + zi + 1) as 1 | 2 | 3 | 4 | 5,
        }));

      const cpTemplate = getRecommendedTemplate("comprehensive", { nodeKind: "checkpoint" });
      // Build checkpoint challenge from zone missions' true_false data
      const cpTfStatements = missions
        .flatMap((mm) => mm.true_false_statements || [])
        .slice(0, 4)
        .map((s, si) => ({ id: `cp-tf-${si}`, text: s.text, isTrue: s.is_true, explanation: s.explanation }));
      const cpChallenge: MissionChallenge | undefined = cpTfStatements.length >= 2
        ? { type: "true_false" as const, statements: cpTfStatements }
        : undefined;
      allNodes[cpid] = {
        id: cpid,
        worldId: wid,
        zoneId,
        kind: "checkpoint",
        templateId: cpTemplate.templateId,
        challenge: cpChallenge,
        state: "locked",
        title: `${zone.title} — Checkpoint`,
        subtitle: `Verify: ${zoneConcepts}`,
        summary: `Demonstrate understanding of ${zone.title} (${zoneConcepts}) before advancing to ${ai.zones[zi + 1]?.title ?? "the next zone"}.`,
        estimatedMinutes: 10,
        xpReward: 150,
        difficulty: Math.min(5, diffBase + zi + 1) as 1 | 2 | 3 | 4 | 5,
        nextNodeIds: [],
        rewardEventIds: [],
        gateLabel: `${zone.title} Checkpoint`,
        gateRules: [`Answer questions about ${zoneConcepts} correctly.`, "Review any weak concepts before retrying."],
        questions: cpQuestions.length > 0 ? cpQuestions : [],
        retryProtocol: `If you fail, a repair branch for ${zone.title} will help reinforce the concepts.`,
      };

      if (prev) {
        allNodes[prev].nextNodeIds.push(cpid);
        allEdges.push({ id: id("edge", ec++), from: prev, to: cpid, branch: "main", highlight: "recommended" });
      }
      prev = cpid;

      const rid = id(`repair-z${zi}`, 0);
      nodeIds.push(rid);
      const repairConcepts = (zone.concepts ?? []).map(c => c.title);
      allNodes[rid] = {
        id: rid,
        worldId: wid,
        zoneId,
        kind: "repair",
        state: "locked",
        title: `Repair: ${zone.title}`,
        subtitle: `Reinforce: ${repairConcepts.join(", ") || zone.title}`,
        summary: `Review and reinforce weak points in ${zone.title}: ${repairConcepts.join(", ") || zone.description}.`,
        estimatedMinutes: 8,
        xpReward: 60,
        difficulty: Math.min(5, diffBase + zi) as 1 | 2 | 3 | 4 | 5,
        nextNodeIds: [cpid],
        rewardEventIds: [],
        repairPlanId: `rp-z${zi}`,
        linkedMistakeIds: [],
        relearnPath: repairConcepts.length > 0
          ? repairConcepts.map(c => `Review: ${c}`).concat(["Re-answer the checkpoint questions.", "Retry the checkpoint."])
          : ["Review the zone concepts.", "Re-answer questions.", "Retry the checkpoint."],
        retryNodeId: cpid,
      };

      allEdges.push({ id: id("edge", ec++), from: cpid, to: rid, branch: "repair" });
      allEdges.push({ id: id("edge", ec++), from: rid, to: cpid, branch: "repair" });
    }

    allZones.push({
      id: zoneId,
      worldId: wid,
      title: zone.title,
      description: zone.description,
      order: zi + 1,
      state: zi === 0 ? "active" : "locked",
      unlockSummary: zi === 0 ? "Entry zone." : `Pass ${ai.zones[zi - 1].title} Gate.`,
      nodeIds,
    });
  }

  const bid = "boss-final";
  const lastZone = allZones[allZones.length - 1];
  lastZone.nodeIds.push(bid);
  route.push(bid);

  const bossTemplate = getRecommendedTemplate("comprehensive", { nodeKind: "boss" });

  // Build boss_mixed challenge with phases from different zone missions
  const bossPhases: import("@/types/mission-content").BossPhase[] = [];

  // Phase 1: True/False recall from first zone
  const recallStatements = ai.missions
    .slice(0, 3)
    .flatMap((mm) => mm.true_false_statements || [])
    .slice(0, 3)
    .map((s, i) => ({ id: `boss-tf-${i}`, text: s.text, isTrue: s.is_true, explanation: s.explanation }));
  if (recallStatements.length >= 2) {
    bossPhases.push({ id: "boss-p1", label: "Recall", challenge: { type: "true_false", statements: recallStatements } });
  }

  // Phase 2: Sequence from a process mission if available
  const processMission = ai.missions.find((mm) => mm.knowledge_type === "process" && mm.sequence_steps && mm.sequence_steps.length >= 3);
  if (processMission && processMission.sequence_steps) {
    const correct = processMission.sequence_steps.map((label, i) => ({ id: `boss-seq-${i}`, label }));
    const shuffled = [...correct].sort(() => Math.random() - 0.5);
    bossPhases.push({ id: "boss-p2", label: "Apply", challenge: { type: "sequence_order", instruction: `Order the steps for: ${processMission.title}`, correctOrder: correct, shuffledOrder: shuffled } });
  }

  // Phase 3: Final synthesis multiple choice
  const lastMission = ai.missions[ai.missions.length - 1];
  if (lastMission) {
    bossPhases.push({ id: "boss-p3", label: "Synthesize", challenge: { type: "multiple_choice", prompt: lastMission.question.prompt, options: lastMission.question.options, correctIndex: lastMission.question.correct_index, explanation: lastMission.question.explanation, wrongReason: lastMission.question.wrong_reason } });
  }

  const bossChallenge: MissionChallenge | undefined = bossPhases.length >= 2
    ? { type: "boss_mixed", bossTitle: `${title} — Final Boss`, phases: bossPhases }
    : undefined;

  allNodes[bid] = {
    id: bid,
    worldId: wid,
    zoneId: lastZone.id,
    kind: "boss",
    templateId: bossTemplate.templateId,
    challenge: bossChallenge,
    state: "locked",
    title: "Final Synthesis",
    subtitle: "Combine everything",
    summary: "A comprehensive challenge across all zones.",
    estimatedMinutes: 30,
    xpReward: 400,
    difficulty: 5,
    nextNodeIds: [],
    rewardEventIds: [],
    bossLabel: "Final Boss",
    phases: ["Recall core concepts.", "Apply to a scenario.", "Synthesize a complete answer."],
    questions: ai.missions.length > 0
      ? [{
          id: "q-boss",
          type: "scenario" as const,
          prompt: lastMission.question.prompt,
          options: lastMission.question.options,
          correctIndex: lastMission.question.correct_index,
          explanation: "The boss requires synthesis across all zones.",
          wrongReason: "Isolated thinking misses the cross-zone connections.",
          correctConcept: "Synthesize before answering.",
          masteryConceptId: "concept-synthesis",
          difficulty: 5,
        }]
      : [],
    victoryUnlocks: ["World complete.", "Full mastery achieved."],
  };

  if (prev) {
    allNodes[prev].nextNodeIds.push(bid);
    allEdges.push({ id: id("edge", ec++), from: prev, to: bid, branch: "main", highlight: "recommended" });
  }

  const firstNode = Object.keys(allNodes)[0];

  return {
    id: wid,
    title,
    tagline: `AI-compiled learning framework from ${fileName}`,
    description: description || `A structured learning world from ${fileName}.`,
    sourceMaterialName: fileName,
    playerLevel: 1,
    currentXp: 0,
    nextLevelXp: 500,
    streakDays: 0,
    zones: allZones,
    nodes: allNodes,
    edges: allEdges,
    masteryStates: [],
    mistakeRecords: [],
    repairPlans: [],
    reviewLoops: [],
    dailyQuests: [{
      id: "daily-start",
      kind: "route_push",
      title: "Begin learning",
      directive: "Complete the first mission.",
      targetNodeIds: [firstNode],
      progress: 0,
      goal: 1,
      xpReward: 100,
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
    }],
    rewardEvents: [],
    compilation: {
      job: {
        id: `job-${wid}`,
        sourceMaterialName: fileName,
        sourceType: "pdf",
        status: "ready",
        startedAt: now,
        completedAt: now,
        stages: [
          { id: "s1", label: "Parse PDF", detail: "Extracted text content.", status: "complete" },
          { id: "s2", label: "AI Analysis", detail: "OpenAI identified concepts.", status: "complete" },
          { id: "s3", label: "Build Framework", detail: "Zones and missions created.", status: "complete" },
          { id: "s4", label: "Generate Challenges", detail: "Questions written by AI.", status: "complete" },
        ],
      },
      generatedObjects: {
        zoneCount: allZones.length,
        missionCount: Object.values(allNodes).filter((n) => n.kind === "mission").length,
        checkpointCount: Object.values(allNodes).filter((n) => n.kind === "checkpoint").length,
        bossCount: 1,
        repairCount: Object.values(allNodes).filter((n) => n.kind === "repair").length,
        reviewCount: 0,
      },
      compilerNarrative: `AI compiled ${fileName} into ${allZones.length} zones with ${Object.keys(allNodes).length} nodes.`,
    },
    coachNarrative: {
      title: "Getting Started",
      summary: `Your learning framework from ${fileName} is ready. Start with the first mission.`,
      recommendedNodeId: firstNode,
      recommendedReason: "Build a strong foundation first.",
      riskWarning: "Don't skip zones — each one builds on the previous.",
    },
    recommendedRouteNodeIds: route,
    currentNodeId: firstNode,
    globalMastery: 0,
    weakestConcepts: [],
  };
}

// ── Fallback: mock generation when no API key ───────────────────────

function generateMockWorld(
  title: string,
  description: string,
  fileName: string,
  zoneCount: number,
  difficulty: string,
): World {
  const wid = worldId(title);
  const now = new Date().toISOString();
  const diffBase = difficulty === "beginner" ? 1 : difficulty === "advanced" ? 3 : 2;

  const zoneTemplates = [
    { title: "Foundations", desc: "Core concepts from the source material." },
    { title: "Deep Structure", desc: "Relationships, patterns, and models." },
    { title: "Application", desc: "Applying concepts to real scenarios." },
    { title: "Synthesis", desc: "Integrating multiple concepts." },
    { title: "Mastery", desc: "Advanced challenges." },
  ].slice(0, zoneCount);

  const allNodes: World["nodes"] = {};
  const allEdges: World["edges"] = [];
  const allZones: World["zones"] = [];
  const route: string[] = [];
  let ec = 0;
  let prev: string | null = null;

  for (let zi = 0; zi < zoneTemplates.length; zi++) {
    const z = zoneTemplates[zi];
    const zid = id("zone", zi);
    const nids: string[] = [];
    const mc = zi === 0 ? 2 : 1;

    for (let mi = 0; mi < mc; mi++) {
      const nid = id(`mission-z${zi}`, mi);
      nids.push(nid);
      route.push(nid);

      allNodes[nid] = {
        id: nid, worldId: wid, zoneId: zid, kind: "mission",
        state: zi === 0 && mi === 0 ? "active" : "unlocked",
        title: `${z.title} ${mi > 0 ? `Part ${mi + 1}` : "Introduction"}`,
        subtitle: `Zone ${zi + 1} mission`, summary: `Learn from ${z.title.toLowerCase()}.`,
        estimatedMinutes: 10 + zi * 5, xpReward: 80 + zi * 40,
        difficulty: Math.min(5, diffBase + zi) as 1 | 2 | 3 | 4 | 5,
        nextNodeIds: [], rewardEventIds: [],
        conceptCards: [{ id: `c-${nid}`, title: `Key idea`, format: "concept" as const, summary: "From your material.", signal: "Understand this first." }],
        challengeSequence: ["Read concept.", "Answer question.", "Move on."],
        questions: [{
          id: `q-${nid}`, type: "multiple_choice" as const,
          prompt: `Core idea from ${z.title}?`,
          options: ["Surface definition", "Structural understanding", "Summary only"],
          correctIndex: 1, explanation: "Structural > surface.", wrongReason: "Surface misses structure.",
          correctConcept: "Look for patterns.", masteryConceptId: `c-${nid}`,
          difficulty: Math.min(5, diffBase + zi) as 1 | 2 | 3 | 4 | 5,
        }],
        unlockConsequences: ["Unlock next step."],
      };

      if (prev) {
        allNodes[prev].nextNodeIds.push(nid);
        allEdges.push({ id: id("edge", ec++), from: prev, to: nid, branch: "main", highlight: "recommended" });
      }
      prev = nid;
    }

    if (zi < zoneTemplates.length - 1) {
      const cpid = id(`cp-z${zi}`, 0);
      nids.push(cpid);
      route.push(cpid);
      allNodes[cpid] = {
        id: cpid, worldId: wid, zoneId: zid, kind: "checkpoint", state: "locked",
        title: `${z.title} Gate`, subtitle: "Checkpoint", summary: `Pass to unlock next zone.`,
        estimatedMinutes: 10, xpReward: 150,
        difficulty: Math.min(5, diffBase + zi + 1) as 1 | 2 | 3 | 4 | 5,
        nextNodeIds: [], rewardEventIds: [], gateLabel: `${z.title} Gate`,
        gateRules: ["Answer 2/3 correctly."],
        questions: [{ id: `q-${cpid}`, type: "diagnosis" as const, prompt: `Verify ${z.title} understanding.`, options: ["A", "Correct", "C"], correctIndex: 1, explanation: "Deep understanding needed.", wrongReason: "Shallow.", correctConcept: "Structure.", masteryConceptId: `c-${cpid}`, difficulty: Math.min(5, diffBase + zi + 1) as 1 | 2 | 3 | 4 | 5 }],
        retryProtocol: "Repair branch helps.",
      };
      if (prev) {
        allNodes[prev].nextNodeIds.push(cpid);
        allEdges.push({ id: id("edge", ec++), from: prev, to: cpid, branch: "main", highlight: "recommended" });
      }
      prev = cpid;

      const rid = id(`repair-z${zi}`, 0);
      nids.push(rid);
      allNodes[rid] = {
        id: rid, worldId: wid, zoneId: zid, kind: "repair", state: "locked",
        title: `Repair: ${z.title}`, subtitle: "Reinforce", summary: `Fix weak points.`,
        estimatedMinutes: 8, xpReward: 60,
        difficulty: Math.min(5, diffBase + zi) as 1 | 2 | 3 | 4 | 5,
        nextNodeIds: [cpid], rewardEventIds: [], repairPlanId: `rp-${zi}`,
        linkedMistakeIds: [], relearnPath: ["Review.", "Re-answer.", "Retry gate."], retryNodeId: cpid,
      };
      allEdges.push({ id: id("edge", ec++), from: cpid, to: rid, branch: "repair" });
      allEdges.push({ id: id("edge", ec++), from: rid, to: cpid, branch: "repair" });
    }

    allZones.push({ id: zid, worldId: wid, title: z.title, description: z.desc, order: zi + 1, state: zi === 0 ? "active" : "locked", unlockSummary: zi === 0 ? "Entry." : `Pass previous gate.`, nodeIds: nids });
  }

  const bid = "boss-final";
  allZones[allZones.length - 1].nodeIds.push(bid);
  route.push(bid);
  allNodes[bid] = {
    id: bid, worldId: wid, zoneId: allZones[allZones.length - 1].id, kind: "boss", state: "locked",
    title: "Final Synthesis", subtitle: "Combine everything", summary: "Cross-zone challenge.",
    estimatedMinutes: 30, xpReward: 400, difficulty: 5, nextNodeIds: [], rewardEventIds: [],
    bossLabel: "Final Boss", phases: ["Recall.", "Apply.", "Synthesize."],
    questions: [{ id: "q-boss", type: "scenario" as const, prompt: "Synthesize all zones.", options: ["Isolated", "Synthesized", "Guessed"], correctIndex: 1, explanation: "Synthesis required.", wrongReason: "Isolated fails.", correctConcept: "Synthesize.", masteryConceptId: "c-syn", difficulty: 5 }],
    victoryUnlocks: ["World complete."],
  };
  if (prev) {
    allNodes[prev].nextNodeIds.push(bid);
    allEdges.push({ id: id("edge", ec++), from: prev, to: bid, branch: "main", highlight: "recommended" });
  }

  const first = Object.keys(allNodes)[0];
  return {
    id: wid, title, tagline: `Learning framework from ${fileName}`,
    description: description || `From ${fileName}.`, sourceMaterialName: fileName,
    playerLevel: 1, currentXp: 0, nextLevelXp: 500, streakDays: 0,
    zones: allZones, nodes: allNodes, edges: allEdges,
    masteryStates: [], mistakeRecords: [], repairPlans: [], reviewLoops: [],
    dailyQuests: [{ id: "d1", kind: "route_push", title: "Start", directive: "Complete first mission.", targetNodeIds: [first], progress: 0, goal: 1, xpReward: 100, expiresAt: new Date(Date.now() + 86400000).toISOString() }],
    rewardEvents: [],
    compilation: { job: { id: `job-${wid}`, sourceMaterialName: fileName, sourceType: "pdf", status: "ready", startedAt: now, completedAt: now, stages: [{ id: "s1", label: "Parse", detail: "Done.", status: "complete" }, { id: "s2", label: "Analyze", detail: "Done.", status: "complete" }, { id: "s3", label: "Build", detail: "Done.", status: "complete" }, { id: "s4", label: "Generate", detail: "Done.", status: "complete" }] }, generatedObjects: { zoneCount: allZones.length, missionCount: Object.values(allNodes).filter((n) => n.kind === "mission").length, checkpointCount: Object.values(allNodes).filter((n) => n.kind === "checkpoint").length, bossCount: 1, repairCount: Object.values(allNodes).filter((n) => n.kind === "repair").length, reviewCount: 0 }, compilerNarrative: `Mock: ${allZones.length} zones, ${Object.keys(allNodes).length} nodes.` },
    coachNarrative: { title: "Start", summary: `Framework ready from ${fileName}.`, recommendedNodeId: first, recommendedReason: "Start with foundations.", riskWarning: "Don't skip zones." },
    recommendedRouteNodeIds: route, currentNodeId: first, globalMastery: 0, weakestConcepts: [],
  };
}

// ── Main handler ────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const title = (formData.get("title") as string) || "Untitled World";
  const description = (formData.get("description") as string) || "";
  const zoneCount = Math.min(5, Math.max(2, Number(formData.get("zoneCount")) || 3));
  const difficulty = (formData.get("difficulty") as string) || "intermediate";

  let learnerProfile: LearnerProfileForAI | undefined;
  const profileRaw = formData.get("learnerProfile") as string | null;
  if (profileRaw) {
    try {
      learnerProfile = JSON.parse(profileRaw) as LearnerProfileForAI;
      console.log("[compile] Learner profile received:", learnerProfile.recommendedMode, learnerProfile.explanationStyle);
    } catch {
      console.log("[compile] Invalid learnerProfile JSON, ignoring");
    }
  }

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const hasKey = apiKey && !apiKey.startsWith("sk-xxxx");

  console.log("[compile] API key present:", !!apiKey, "hasKey:", hasKey);

  if (!hasKey) {
    console.log("[compile] No API key — using mock");
    const world = generateMockWorld(title, description, file.name, zoneCount, difficulty);
    return NextResponse.json(world);
  }

  try {
    // 1. Extract text from PDF
    console.log("[compile] Step 1: extracting PDF text...");
    const arrayBuffer = await file.arrayBuffer();
    const { text: pdfPages } = await extractText(new Uint8Array(arrayBuffer));
    const pdfText = Array.isArray(pdfPages) ? pdfPages.join("\n\n") : String(pdfPages);
    console.log("[compile] PDF text extracted, length:", pdfText.length);

    if (!pdfText || pdfText.trim().length < 50) {
      console.log("[compile] PDF text too short, returning error");
      return NextResponse.json({ error: "Could not extract enough text from the PDF. Please try a different file." }, { status: 400 });
    }

    // 2. Call OpenAI (with learner profile for personalization)
    console.log("[compile] Step 2: calling OpenAI...");
    const aiOutput = await callOpenAI(pdfText, title, zoneCount, difficulty, learnerProfile);
    console.log("[compile] OpenAI returned zones:", aiOutput.zones?.length, "missions:", aiOutput.missions?.length);

    // 3. Validate minimum structure
    if (!aiOutput.zones || aiOutput.zones.length === 0 || !aiOutput.missions || aiOutput.missions.length === 0) {
      console.log("[compile] AI output invalid — falling back to mock");
      const world = generateMockWorld(title, description, file.name, zoneCount, difficulty);
      return NextResponse.json(world);
    }

    // 4. Assemble World
    console.log("[compile] Step 3: assembling World...");
    const world = assembleWorld(aiOutput, title, description, file.name, difficulty);
    console.log("[compile] Success! Zones:", world.zones.length, "Nodes:", Object.keys(world.nodes).length);
    return NextResponse.json(world);
  } catch (err) {
    console.error("[compile] ERROR:", err);
    const world = generateMockWorld(title, description, file.name, zoneCount, difficulty);
    return NextResponse.json(world);
  }
}
