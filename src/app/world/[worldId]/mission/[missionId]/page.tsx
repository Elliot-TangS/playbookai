"use client";

import { use, useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  Lightbulb,
  Lock,
  Map,
  MessageSquare,
  Radar,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Wrench,
  X,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { getTemplateById } from "@/data/game-templates";
import { getChallengeForTemplate } from "@/data/mock-challenges";
import { MissionRenderer } from "@/components/mission-templates";
import { getWorld } from "@/store/world-store";
import type { World, FrameworkNode, NodeKind } from "@/types/learning";
import type { MissionChallenge, MissionOutcome } from "@/types/mission-content";
import { cn } from "@/lib/utils";

interface MissionPageProps {
  params: Promise<{ worldId: string; missionId: string }>;
}

type Phase = "briefing" | "learn" | "challenge" | "debrief";

function kindLabel(kind: NodeKind): string {
  return { mission: "Mission", checkpoint: "Checkpoint Gate", boss: "Boss Battle", repair: "Repair Mission", review: "Review Loop" }[kind];
}

function KindBadge({ kind }: { kind: NodeKind }) {
  const Icon = { mission: Target, checkpoint: Shield, boss: Crown, repair: Wrench, review: Radar }[kind];
  const color = { mission: "text-indigo-600bg-cyan-400/10 border-cyan-400/20", checkpoint: "text-blue-400 bg-blue-400/10 border-blue-400/20", boss: "text-rose-400 bg-rose-400/10 border-rose-400/20", repair: "text-amber-400 bg-amber-400/10 border-amber-400/20", review: "text-violet-400 bg-violet-400/10 border-violet-400/20" }[kind];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium", color)}>
      <Icon className="size-3" />
      {kindLabel(kind)}
    </span>
  );
}

export default function MissionPage({ params }: MissionPageProps) {
  const { worldId, missionId } = use(params);
  const router = useRouter();

  const [world, setWorld] = useState<World | null>(null);
  const [node, setNode] = useState<FrameworkNode | null>(null);
  const [loading, setLoading] = useState(true);

  const [phase, setPhase] = useState<Phase>("briefing");
  const [cardIndex, setCardIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [showCoachHint, setShowCoachHint] = useState(false);

  // Template engine: if the node has a templateId with challenge content, use MissionRenderer
  const [templateOutcome, setTemplateOutcome] = useState<MissionOutcome | null>(null);
  const [challengeIndex, setChallengeIndex] = useState(0);

  useEffect(() => {
    const w = getWorld(worldId);
    if (w) {
      setWorld(w);
      setNode(w.nodes[missionId] ?? null);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldId, missionId]);

  const zone = useMemo(() => world?.zones.find((z) => z.id === node?.zoneId), [world, node]);
  const template = node?.templateId ? getTemplateById(node.templateId) : null;
  const concepts = node && "conceptCards" in node ? node.conceptCards : [];
  const questions = node && "questions" in node ? node.questions : [];
  const steps = node
    ? ("challengeSequence" in node ? node.challengeSequence :
       "gateRules" in node ? node.gateRules :
       "relearnPath" in node ? node.relearnPath :
       "phases" in node ? node.phases :
       "reviewChecklist" in node ? node.reviewChecklist : [])
    : [];
  const currentQuestion = questions[questionIndex] ?? null;
  const nextNodes = node ? node.nextNodeIds.map((nid) => world?.nodes[nid]).filter(Boolean) : [];
  const repairNodes = nextNodes.filter((n) => n!.kind === "repair");
  const mainNextNodes = nextNodes.filter((n) => n!.kind !== "repair");
  const hasLearnContent = concepts.length > 0;
  const hasQuiz = questions.length > 0;

  // Template engine: prefer node.challenge (AI-generated) > mock fallback by templateId
  const templateChallenge: MissionChallenge | null = useMemo(() => {
    if (node?.challenge) return node.challenge;
    if (node?.templateId) return getChallengeForTemplate(node.templateId);
    return null;
  }, [node?.challenge, node?.templateId]);
  const useTemplateEngine = templateChallenge !== null;

  // Outcome: use template outcome if available, otherwise compute from quiz state
  const passed = templateOutcome
    ? templateOutcome.passed
    : totalAnswered === 0 || correctCount >= Math.ceil(totalAnswered * 0.6);
  const perfect = templateOutcome
    ? templateOutcome.perfect
    : totalAnswered > 0 && correctCount === totalAnswered;
  const xpEarned = templateOutcome
    ? templateOutcome.xpEarned
    : totalAnswered === 0 ? node?.xpReward ?? 0
      : perfect ? (node?.xpReward ?? 0)
      : passed ? Math.round((node?.xpReward ?? 0) * 0.7)
      : Math.round((node?.xpReward ?? 0) * 0.2);
  const masteryDelta = templateOutcome
    ? templateOutcome.masteryDelta
    : perfect ? 15 : passed ? 8 : -5;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50">
        <main className="mx-auto flex w-full max-w-3xl items-center justify-center px-6 py-20">
          <p className="text-sm text-slate-500">Loading...</p>
        </main>
      </div>
    );
  }

  if (!world || !node) {
    return (
      <div className="min-h-screen bg-slate-50/50">
        <main className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-4 px-6 py-20">
          <p className="text-lg text-slate-900">Mission not found</p>
          <p className="text-sm text-slate-500">This mission may belong to a world that has expired.</p>
          <button type="button" onClick={() => router.push("/upload")} className="mt-4 rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-black hover:bg-slate-100">
            Create a new world
          </button>
        </main>
      </div>
    );
  }

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    setShowExplanation(true);
    setTotalAnswered((p) => p + 1);
    if (currentQuestion && idx === currentQuestion.correctIndex) {
      setCorrectCount((p) => p + 1);
    }
  };

  const handleNextQuestion = () => {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((p) => p + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setPhase("debrief");
    }
  };

  const handleTemplateComplete = (outcome: MissionOutcome) => {
    setTemplateOutcome(outcome);
    setPhase("debrief");
  };

  const resetQuiz = () => {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setCorrectCount(0);
    setTotalAnswered(0);
    setTemplateOutcome(null);
    setChallengeIndex(0);
    setPhase("challenge");
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* ────────────── PERSISTENT GAME HUD ────────────── */}
      <header className="sticky top-0 z-40 border-b border-slate-200/50 bg-slate-50/50/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-2.5">
          <Link href={`/world/${worldId}`} className="flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-slate-900">
            <ArrowLeft className="size-3.5" />
            Map
          </Link>

          <div className="flex items-center gap-5 text-xs">
            <span className="flex items-center gap-1 text-slate-500" title={`Level ${world.playerLevel}`}>
              <Star className="size-3 text-amber-400/70" />
              <span className="font-medium text-slate-900">Lv {world.playerLevel}</span>
            </span>
            <span className="flex items-center gap-1 text-slate-500" title={`${world.currentXp} XP`}>
              <Zap className="size-3 text-cyan-400/70" />
              <span className="font-medium text-slate-900">{world.currentXp}</span>
            </span>
            <span className="flex items-center gap-1 text-slate-500" title={`${world.streakDays} day streak`}>
              <Flame className="size-3 text-orange-400/70" />
              <span className="font-medium text-slate-900">{world.streakDays}d</span>
            </span>
            <span className="flex items-center gap-1 text-slate-500" title={`${world.globalMastery}% mastery`}>
              <TrendingUp className="size-3 text-emerald-400/70" />
              <span className="font-medium text-slate-900">{world.globalMastery}%</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <KindBadge kind={node.kind} />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-0 px-6 py-8">
        <AnimatePresence mode="wait">

          {/* ═══════════════════════════════════════════════════════════
              PHASE 1: MISSION BRIEFING
              ═══════════════════════════════════════════════════════════ */}
          {phase === "briefing" && (
            <motion.div key="briefing" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-8">

              {/* Mission header */}
              <div className="space-y-3">
                {zone && <p className="text-xs font-medium uppercase tracking-widest text-slate-500">{zone.title} · Node {zone.nodeIds.indexOf(node.id) + 1}/{zone.nodeIds.length}</p>}
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">{node.title}</h1>
                {node.subtitle && <p className="text-base text-slate-900/60">{node.subtitle}</p>}
              </div>

              {/* Mission card — objective + rewards */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                {/* Objective */}
                <div className="border-b border-slate-200/50 p-6">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-slate-500">Objective</p>
                  <p className="text-sm leading-relaxed text-slate-900/80">{node.summary}</p>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 divide-x divide-border/50 sm:grid-cols-4">
                  <div className="p-4 text-center">
                    <Clock className="mx-auto mb-1 size-4 text-slate-500" />
                    <p className="text-sm font-semibold text-slate-900">{node.estimatedMinutes} min</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Time</p>
                  </div>
                  <div className="p-4 text-center">
                    <Zap className="mx-auto mb-1 size-4 text-cyan-400/80" />
                    <p className="text-sm font-semibold text-slate-900">+{node.xpReward}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">XP Reward</p>
                  </div>
                  <div className="p-4 text-center">
                    <TrendingUp className="mx-auto mb-1 size-4 text-emerald-400/80" />
                    <p className="text-sm font-semibold text-slate-900">+Mastery</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Growth</p>
                  </div>
                  <div className="p-4 text-center">
                    {mainNextNodes.length > 0 ? (
                      <>
                        <Lock className="mx-auto mb-1 size-4 text-amber-400/80" />
                        <p className="text-sm font-semibold text-slate-900">Unlock {mainNextNodes.length}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Next nodes</p>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="mx-auto mb-1 size-4 text-emerald-400/80" />
                        <p className="text-sm font-semibold text-slate-900">Final</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Last node</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* What you'll do */}
              {steps.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Mission sequence</p>
                  <div className="space-y-1.5">
                    {steps.map((s, i) => (
                      <div key={i} className="flex items-start gap-3 rounded-xl border border-slate-200/30 bg-white shadow-sm/40 px-4 py-3">
                        <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-white/5 text-[10px] font-semibold text-slate-900/40">{i + 1}</span>
                        <p className="text-sm text-slate-900/70">{s}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Coach — why this mission */}
              <div className="rounded-2xl border border-slate-200/50 bg-gradient-to-br from-card to-cyan-500/[0.03] p-5">
                <div className="mb-2 flex items-center gap-2">
                  <MessageSquare className="size-3.5 text-cyan-400/70" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/70">AI Coach</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-900/70">{world.coachNarrative.recommendedReason}</p>
                {node.kind === "repair" && (
                  <p className="mt-2 text-sm text-amber-400/70">This repair mission was triggered because you missed concepts in a previous checkpoint. Focus on strengthening your weak points.</p>
                )}
                {node.kind === "boss" && (
                  <p className="mt-2 text-sm text-rose-400/70">This boss battle tests your understanding across all concepts in this world. Take your time and think carefully.</p>
                )}
              </div>

              {template && (
                <div className="flex items-center gap-2 text-xs text-slate-500/50">
                  <span>Game template: {template.name}</span>
                  {useTemplateEngine && templateChallenge && (
                    <span className="rounded-full border border-cyan-400/10 bg-cyan-400/[0.03] px-2 py-0.5 text-[10px] text-cyan-400/60">{templateChallenge.type.replace(/_/g, " ")}</span>
                  )}
                </div>
              )}

              {/* CTA */}
              <div className="flex items-center gap-3 pt-2">
                <Button
                  onClick={() => setPhase(hasLearnContent ? "learn" : (hasQuiz || useTemplateEngine) ? "challenge" : "debrief")}
                  className="h-12 rounded-xl bg-white px-8 text-base font-medium text-black hover:bg-slate-100"
                  size="lg"
                >
                  {node.kind === "boss" ? "Enter battle" : node.kind === "checkpoint" ? "Begin gate challenge" : node.kind === "repair" ? "Start repair" : hasLearnContent ? "Begin mission" : "Start challenge"}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
                <Button variant="ghost" className="h-12 text-slate-500 hover:text-slate-900" onClick={() => router.push(`/world/${worldId}`)}>
                  Abort
                </Button>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              PHASE 2: LEARN (concept cards, one at a time)
              ═══════════════════════════════════════════════════════════ */}
          {phase === "learn" && (
            <motion.div key="learn" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
              {/* Phase label */}
              <div className="flex items-center gap-2">
                <BookOpen className="size-3.5 text-amber-400/70" />
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-400/70">Intel download · {cardIndex + 1}/{concepts.length}</span>
              </div>

              {/* Progress bar */}
              <div className="h-1 w-full rounded-full bg-white/5">
                <motion.div className="h-1 rounded-full bg-amber-400/50" animate={{ width: `${((cardIndex + 1) / concepts.length) * 100}%` }} transition={{ duration: 0.3 }} />
              </div>

              {/* Card */}
              <AnimatePresence mode="wait">
                <motion.div key={cardIndex} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="rounded-2xl border border-slate-200 bg-white shadow-sm p-8">
                  <div className="mb-4 flex items-center gap-2">
                    <Lightbulb className="size-4 text-amber-400/70" />
                    <span className="text-xs font-medium uppercase tracking-wider text-amber-400/70">
                      {concepts[cardIndex]?.format === "concept" ? "Core concept" : concepts[cardIndex]?.format === "pattern" ? "Pattern" : "Counter-example"}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900">{concepts[cardIndex]?.title}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-900/70">{concepts[cardIndex]?.summary}</p>
                  {concepts[cardIndex]?.signal && (
                    <div className="mt-6 rounded-xl border border-emerald-400/15 bg-emerald-400/5 px-4 py-3">
                      <p className="text-xs font-medium text-emerald-400/80">Key insight</p>
                      <p className="mt-1 text-sm text-slate-900/70">{concepts[cardIndex].signal}</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <Button variant="ghost" className="text-slate-500 hover:text-slate-900" disabled={cardIndex === 0} onClick={() => setCardIndex((p) => p - 1)}>
                  <ArrowLeft className="mr-2 size-4" />Previous
                </Button>
                {cardIndex < concepts.length - 1 ? (
                  <Button onClick={() => setCardIndex((p) => p + 1)} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
                    Next concept<ChevronRight className="ml-1 size-4" />
                  </Button>
                ) : (
                  <Button onClick={() => setPhase((hasQuiz || useTemplateEngine) ? "challenge" : "debrief")} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
                    {(hasQuiz || useTemplateEngine) ? "Enter challenge" : "Complete mission"}<ArrowRight className="ml-2 size-4" />
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              PHASE 3: ACTIVE CHALLENGE — Template-driven or legacy quiz
              ═══════════════════════════════════════════════════════════ */}
          {phase === "challenge" && (
            <motion.div key={`challenge-${challengeIndex}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
              {/* Phase label */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="size-3.5 text-cyan-400/70" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/70">
                    {node.kind === "boss" ? "Boss phase" : "Challenge"}
                    {!useTemplateEngine && questions.length > 0 && <> · {questionIndex + 1}/{questions.length}</>}
                  </span>
                </div>
                {!useTemplateEngine && (
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{correctCount} correct</span>
                    <span>·</span>
                    <span>{totalAnswered - correctCount} missed</span>
                  </div>
                )}
                {useTemplateEngine && template && (
                  <span className="rounded-full border border-white/5 bg-white/[0.03] px-2.5 py-0.5 text-[10px] text-slate-900/40">{template.name}</span>
                )}
              </div>

              {/* AI Coach hint toggle */}
              <button type="button" onClick={() => setShowCoachHint(!showCoachHint)} className="flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-900">
                <MessageSquare className="size-3" />
                {showCoachHint ? "Hide coach hint" : "Ask AI Coach for a hint"}
              </button>

              {showCoachHint && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.03] p-4">
                  <p className="text-xs font-medium text-cyan-400/70 mb-1">Coach hint</p>
                  <p className="text-sm text-slate-900/60">
                    Think about the core concept from the briefing: {node.summary.slice(0, 100)}...
                  </p>
                </motion.div>
              )}

              {/* ── Template engine rendering ── */}
              {useTemplateEngine && templateChallenge && (
                <MissionRenderer
                  challenge={templateChallenge}
                  xpReward={node.xpReward}
                  onComplete={handleTemplateComplete}
                />
              )}

              {/* ── Legacy quiz fallback ── */}
              {!useTemplateEngine && currentQuestion && (
                <>
                  {/* Progress bar */}
                  <div className="h-1 w-full rounded-full bg-white/5">
                    <motion.div className={cn("h-1 rounded-full", node.kind === "boss" ? "bg-rose-400/50" : "bg-cyan-400/50")} animate={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} transition={{ duration: 0.3 }} />
                  </div>

                  {/* Question */}
                  <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
                    <p className="text-base font-medium leading-relaxed text-slate-900">{currentQuestion.prompt}</p>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentQuestion.options.map((option, idx) => {
                      const isSelected = selectedAnswer === idx;
                      const isCorrect = idx === currentQuestion.correctIndex;
                      const answered = selectedAnswer !== null;

                      let displayState = "default";
                      if (answered) {
                        if (isCorrect) displayState = "correct";
                        else if (isSelected) displayState = "wrong";
                        else displayState = "dimmed";
                      }

                      const DEFAULT_OPTION_CLASS = "bg-white border border-slate-200 text-slate-900 hover:border-slate-300 hover:bg-slate-50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]";

                      return (
                        <motion.button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswer(idx)}
                          disabled={answered}
                          whileHover={!answered ? { y: -2, scale: 1.01 } : {}}
                          whileTap={!answered ? { scale: 0.98 } : {}}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05, type: "spring", stiffness: 400, damping: 30 }}
                          className={cn(
                            "relative flex min-h-[140px] w-full flex-col items-center justify-center rounded-3xl p-6 transition-all duration-300",
                            displayState === "default" && DEFAULT_OPTION_CLASS,
                            displayState === "correct" && "bg-emerald-50 border border-emerald-400 text-emerald-900 shadow-[0_0_0_1px_rgba(52,211,153,1)] z-10",
                            displayState === "wrong" && "bg-rose-50 border border-rose-400 text-rose-900 shadow-[0_0_0_1px_rgba(251,113,133,1)]",
                            displayState === "dimmed" && "bg-slate-50 border border-slate-200 text-slate-400 opacity-60 pointer-events-none"
                          )}
                        >
                          <span className="text-xl md:text-2xl font-bold text-center leading-tight">
                            {option}
                          </span>

                          <AnimatePresence>
                             {answered && isSelected && (
                               <motion.div 
                                 initial={{ scale: 0, opacity: 0 }}
                                 animate={{ scale: 1, opacity: 1 }}
                                 className={cn(
                                   "absolute top-5 right-5 flex size-8 items-center justify-center rounded-full",
                                   isCorrect ? "bg-emerald-500" : "bg-rose-500"
                                 )}
                               >
                                 {isCorrect ? <CheckCircle2 className="size-5 text-white" /> : <X className="size-5 text-white" />}
                               </motion.div>
                             )}
                          </AnimatePresence>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Feedback after answer */}
                  {showExplanation && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      {selectedAnswer === currentQuestion.correctIndex ? (
                        <div className="space-y-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded-full bg-emerald-400/15">
                              <CheckCircle2 className="size-4 text-emerald-400" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-emerald-400">Correct!</p>
                              <p className="text-xs text-emerald-400/60">+{Math.round(node.xpReward / questions.length)} XP · Mastery strengthened</p>
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed text-slate-900/70">{currentQuestion.explanation}</p>
                          <Button onClick={handleNextQuestion} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
                            {questionIndex < questions.length - 1 ? "Next challenge" : "See mission debrief"}
                            <ArrowRight className="ml-2 size-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4 rounded-2xl border border-red-400/20 bg-red-400/5 p-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded-full bg-red-400/15">
                              <AlertTriangle className="size-4 text-red-400" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-red-400">Not quite</p>
                              <p className="text-xs text-red-400/60">Mastery weakened · Repair path available</p>
                            </div>
                          </div>
                          <div className="space-y-2 rounded-xl border border-white/5 bg-white/[0.02] p-4">
                            <p className="text-xs font-semibold uppercase tracking-widest text-slate-900/40">Why you missed it</p>
                            <p className="text-sm text-slate-900/70">{currentQuestion.wrongReason}</p>
                          </div>
                          <div className="space-y-2 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.03] p-4">
                            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400/60">The key concept</p>
                            <p className="text-sm text-slate-900/70">{currentQuestion.explanation}</p>
                          </div>
                          {repairNodes.length > 0 && (
                            <div className="flex items-center gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[0.03] px-4 py-3">
                              <Wrench className="size-3.5 text-amber-400/70" />
                              <span className="text-xs text-amber-400/80">Repair mission unlocked: {repairNodes[0]?.title}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-3">
                            <Button onClick={handleNextQuestion} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
                              {questionIndex < questions.length - 1 ? "Next challenge" : "See mission debrief"}
                              <ArrowRight className="ml-2 size-4" />
                            </Button>
                            {repairNodes.length > 0 && (
                              <Button variant="ghost" className="text-amber-400/70 hover:text-amber-400" onClick={() => router.push(`/world/${worldId}/mission/${repairNodes[0]!.id}`)}>
                                <Wrench className="mr-1.5 size-3.5" />Open repair
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              PHASE 4: MISSION DEBRIEF
              ═══════════════════════════════════════════════════════════ */}
          {phase === "debrief" && (
            <motion.div key="debrief" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-8">

              {/* Result header overlay style */}
              <div className={cn(
                  "relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-[2.5rem] bg-white p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-200/50 transition-all",
                )}
              >
                {/* Confetti Effect on Pass */}
                {passed && (
                  <div className="absolute inset-0 z-0 pointer-events-none opacity-80">
                    <Confetti
                      width={typeof window !== 'undefined' ? window.innerWidth : 800}
                      height={typeof window !== 'undefined' ? window.innerHeight : 600}
                      recycle={false}
                      numberOfPieces={250}
                      gravity={0.1}
                      colors={['#10b981', '#34d399', '#6ee7b7']}
                    />
                  </div>
                )}

                {/* Animated Background Elements */}
                {passed ? (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-50/50 to-transparent" />
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                      className="absolute -top-32 -right-32 size-64 rounded-full bg-emerald-100 blur-3xl opacity-50 mix-blend-multiply"
                    />
                  </>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-rose-50/50 to-transparent" />
                    <motion.div 
                      animate={{ rotate: -360 }}
                      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                      className="absolute -top-32 -left-32 size-64 rounded-full bg-rose-100 blur-3xl opacity-50 mix-blend-multiply"
                    />
                  </>
                )}

                <motion.div
                  initial={{ scale: 0, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                  className={cn(
                    "relative z-10 flex size-28 items-center justify-center rounded-[2rem] shadow-sm border",
                    passed ? "bg-white border-emerald-100 text-emerald-500 shadow-[0_8px_30px_rgb(16,185,129,0.1)]" : "bg-white border-rose-100 text-rose-500 shadow-[0_8px_30px_rgb(225,29,72,0.1)]"
                  )}
                >
                  {passed ? (
                    perfect ? <Crown className="size-14" /> : <CheckCircle2 className="size-14" />
                  ) : (
                    <AlertTriangle className="size-14" />
                  )}
                </motion.div>

                <div className="relative z-10 space-y-3">
                  <h2 className={cn("text-4xl md:text-5xl font-black tracking-tight", "text-slate-900")}>
                    {totalAnswered === 0
                      ? "Mission Complete"
                      : perfect
                        ? "Perfect Execution"
                        : passed
                          ? "Mission Passed"
                          : "Mission Failed"}
                  </h2>
                  <p className={cn("text-lg font-bold uppercase tracking-widest", passed ? "text-emerald-500" : "text-rose-500")}>
                    {totalAnswered > 0 ? `${correctCount} of ${totalAnswered} Correct Answers` : `${node.title} Concluded`}
                  </p>
                </div>
              </div>

              {/* Rewards / Penalties */}
              <div className="grid gap-3 sm:grid-cols-3">
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                  <Zap className={cn("mx-auto mb-2 size-6", passed ? "text-indigo-500" : "text-slate-300")} />
                  <p className={cn("text-3xl font-black tracking-tight", passed ? "text-slate-900" : "text-slate-400")}>+{xpEarned}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Total XP</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                  <TrendingUp className={cn("mx-auto mb-2 size-6", masteryDelta > 0 ? "text-emerald-500" : "text-rose-400")} />
                  <p className={cn("text-3xl font-black tracking-tight", masteryDelta > 0 ? "text-slate-900" : "text-rose-500")}>{masteryDelta > 0 ? `+${masteryDelta}` : masteryDelta}%</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Mastery</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                  <Flame className={cn("mx-auto mb-2 size-6", passed ? "text-amber-500" : "text-slate-300")} />
                  <p className="text-3xl font-black tracking-tight text-slate-900">{world.streakDays + (passed ? 1 : 0)}d</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{passed ? "Streak Continued" : "Streak at Risk"}</p>
                </motion.div>
              </div>

              {/* Unlock consequence */}
              {passed && mainNextNodes.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-4 pt-4">
                  <div className="flex items-center justify-center gap-2">
                    <Sparkles className="size-5 text-amber-500" />
                    <h3 className="text-lg font-bold text-slate-900">New Paths Unlocked</h3>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {mainNextNodes.map((next) => (
                      <button
                        key={next!.id}
                        type="button"
                        onClick={() => router.push(`/world/${worldId}/mission/${next!.id}`)}
                        className="group flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-500 hover:shadow-md active:translate-y-0"
                      >
                        <div className="flex items-center gap-4 text-left">
                          <KindBadge kind={next!.kind} />
                          <div>
                            <p className="text-base font-bold text-slate-900">{next!.title}</p>
                            <p className="mt-1 text-xs font-medium text-slate-500">{next!.estimatedMinutes} min · +{next!.xpReward} XP Base</p>
                          </div>
                        </div>
                        <div className="flex size-8 items-center justify-center rounded-full bg-slate-50 transition-colors group-hover:bg-indigo-50">
                            <ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Failed: repair + retry options */}
              {!passed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-4 pt-4">
                  <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
                    <div className="mb-4 flex items-center justify-center gap-2 text-rose-600">
                      <AlertTriangle className="size-6" />
                      <h3 className="text-xl font-bold">Concept Needs Review</h3>
                    </div>
                    <p className="mx-auto max-w-md text-base text-rose-900 mb-8">
                        You need {Math.ceil(totalAnswered * 0.6)} correct answers to pass. Don't worry, failing is just the first step in learning.
                    </p>

                    <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                      <Button 
                        size="lg"
                        onClick={resetQuiz} 
                        className="w-full sm:w-auto rounded-2xl bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 px-8 py-6 text-lg font-bold shadow-[0_4px_0_0_#cbd5e1] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none transition-all"
                      >
                        <RotateCcw className="mr-2 size-5" /> Try Again
                      </Button>
                      
                      {repairNodes.length > 0 && (
                        <Button 
                          size="lg"
                          onClick={() => router.push(`/world/${worldId}/mission/${repairNodes[0]!.id}`)}
                          className="w-full sm:w-auto rounded-2xl bg-rose-500 px-8 py-6 text-lg font-bold text-white shadow-xl shadow-rose-500/20 hover:scale-[0.98] hover:bg-rose-600 transition-all"
                        >
                          <Wrench className="mr-2 size-5" /> Start Repair Mission
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* AI Coach debrief */}
              <div className="rounded-2xl border border-slate-200/50 bg-gradient-to-br from-card to-cyan-500/[0.03] p-5">
                <div className="mb-2 flex items-center gap-2">
                  <MessageSquare className="size-3.5 text-cyan-400/70" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/70">Coach debrief</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-900/70">
                  {passed
                    ? mainNextNodes.length > 0
                      ? `Good work on ${node.title}. I recommend moving to "${mainNextNodes[0]!.title}" next — it builds directly on what you just learned.`
                      : `You've completed ${node.title}. Head back to the world map to see your progress.`
                    : `Don't worry about the score. Focus on the concepts you missed and try again. ${repairNodes.length > 0 ? `The repair mission "${repairNodes[0]!.title}" will help reinforce the weak areas.` : "Review the concepts from the briefing before retrying."}`}
                </p>
              </div>

              {/* Bottom actions */}
              <div className="flex items-center justify-center gap-3 pb-4">
                {passed && mainNextNodes.length > 0 && (
                  <Button onClick={() => router.push(`/world/${worldId}/mission/${mainNextNodes[0]!.id}`)} className="h-12 rounded-xl bg-white px-8 text-base font-medium text-black hover:bg-slate-100">
                    Next mission<ArrowRight className="ml-2 size-4" />
                  </Button>
                )}
                <Button variant="ghost" className="h-12 text-slate-500 hover:text-slate-900" onClick={() => router.push(`/world/${worldId}`)}>
                  <Map className="mr-2 size-4" />Back to map
                </Button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
