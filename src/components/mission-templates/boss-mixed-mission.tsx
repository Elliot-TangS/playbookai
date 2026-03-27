"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Shield, Skull, X, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BossMixedContent, MissionOutcome } from "@/types/mission-content";

interface Props {
  content: BossMixedContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

export function BossMixedMission({ content, xpReward, onComplete }: Props) {
  const [phaseIndex, setPhaseIndex] = useState(-1); // -1 is intro
  const [phaseResults, setPhaseResults] = useState<Record<string, MissionOutcome>>({});
  const [showPhaseResult, setShowPhaseResult] = useState(false);
  const [bossHealth, setBossHealth] = useState(100);

  const totalPhases = content.phases.length;
  const currentPhase = phaseIndex >= 0 ? content.phases[phaseIndex] : null;

  // Pre-calculate health drops
  const healthPerPhase = 100 / totalPhases;

  const handleStartEncounter = () => {
    setPhaseIndex(0);
  };

  const handlePhaseComplete = useCallback((outcome: MissionOutcome) => {
    if (!currentPhase) return;
    setPhaseResults((prev) => ({ ...prev, [currentPhase.id]: outcome }));
    setShowPhaseResult(true);

    if (outcome.passed) {
      setBossHealth(Math.max(0, bossHealth - healthPerPhase));
    }
  }, [currentPhase, bossHealth, healthPerPhase]);

  const handleNextPhase = () => {
    setShowPhaseResult(false);
    if (phaseIndex < totalPhases - 1) {
      setPhaseIndex((p) => p + 1);
    } else {
      finalizeBoss();
    }
  };

  const finalizeBoss = () => {
    const finalOutcomes = { ...phaseResults };
    const outcomes = Object.values(finalOutcomes);
    const totalScore = outcomes.reduce((s, o) => s + o.score, 0);
    const totalItems = outcomes.reduce((s, o) => s + o.total, 0);
    const allMissed = outcomes.flatMap((o) => o.missedItemIds);
    const passed = totalItems === 0 || totalScore >= Math.ceil(totalItems * 0.6);
    const perfect = totalScore === totalItems && totalItems > 0;

    onComplete({
      passed,
      perfect,
      score: totalScore,
      total: totalItems,
      xpEarned: perfect ? xpReward : passed ? Math.round(xpReward * 0.7) : Math.round(xpReward * 0.2),
      masteryDelta: perfect ? 25 : passed ? 12 : -8,
      missedItemIds: allMissed,
    });
  };

  // Intro Screen
  if (phaseIndex === -1) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex min-h-[500px] flex-col items-center justify-center rounded-[2.5rem] bg-white p-8 text-center text-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/50 relative overflow-hidden"
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-50/50 to-white" />
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-32 -right-32 size-64 rounded-full bg-rose-100 blur-3xl opacity-50"
        />

        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="flex size-24 items-center justify-center rounded-[2rem] bg-white border border-rose-100 shadow-[0_8px_30px_rgb(225,29,72,0.1)]">
            <Skull className="size-12 text-rose-500" />
          </div>
          
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Boss Encounter</h4>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">{content.bossTitle}</h1>
          </div>

          <div className="flex gap-4 mb-8">
            <div className="flex flex-col items-center rounded-2xl bg-white border border-slate-100 px-6 py-4 shadow-sm">
              <span className="text-3xl font-black tracking-tight text-slate-900">{totalPhases}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phases</span>
            </div>
            <div className="flex flex-col items-center rounded-2xl bg-emerald-50 border border-emerald-100 px-6 py-4 shadow-sm">
              <span className="text-3xl font-black tracking-tight text-emerald-600">+{xpReward}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">XP Bounty</span>
            </div>
          </div>

          <Button 
            size="lg" 
            onClick={handleStartEncounter}
            className="w-full max-w-sm rounded-2xl bg-rose-500 px-8 py-6 text-lg font-bold text-white shadow-xl shadow-rose-500/20 transition-all hover:bg-rose-600 hover:scale-[0.98]"
          >
            Initiate Combat <Swords className="ml-3 size-6" />
          </Button>
        </div>
      </motion.div>
    );
  }

  // Active Phase Screen
  if (!currentPhase) return null;
  const currentResult = phaseResults[currentPhase.id];
  const challenge = currentPhase.challenge;

  return (
    <div className="flex flex-col gap-6">
      {/* ── Boss Health & Status HUD ── */}
      <div className="sticky top-4 z-50 rounded-[2rem] bg-white/80 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-200/60 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-4">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 border border-rose-100">
              <Skull className="size-6 text-rose-500" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">{content.bossTitle}</h2>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Phase {phaseIndex + 1} of {totalPhases}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black tracking-tighter text-rose-500">{Math.ceil(bossHealth)}%</span>
          </div>
        </div>

        {/* Global Health Bar */}
        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner">
          <motion.div 
            initial={{ width: "100%" }}
            animate={{ width: `${bossHealth}%` }}
            transition={{ type: "spring", stiffness: 50, damping: 15 }}
            className="h-full bg-rose-500 shadow-sm"
          />
        </div>
      </div>

      {/* ── Challenge Container ── */}
      <div className="relative">
        {/* Phase Context Banner */}
        <div className="mb-6 flex items-center gap-3 rounded-[1.5rem] border border-slate-200 bg-white px-5 py-4 text-slate-900 shadow-sm">
          <Shield className="size-5 text-slate-400" />
          <span className="font-bold tracking-tight">Phase {phaseIndex + 1}: {currentPhase.label}</span>
          <span className="ml-auto rounded-lg bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200">
            {challenge.type.replace(/_/g, " ")}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!showPhaseResult ? (
            <motion.div 
              key={`challenge-${phaseIndex}`} 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <BossPhaseRenderer challenge={challenge} xpReward={Math.round(xpReward / totalPhases)} onComplete={handlePhaseComplete} />
            </motion.div>
          ) : (
            <motion.div 
              key={`result-${phaseIndex}`} 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className={cn(
                "flex flex-col items-center justify-center gap-6 rounded-[2.5rem] p-8 md:p-12 text-slate-900 border mt-4 shadow-xl",
                currentResult?.passed ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
              )}
            >
              <div className="flex flex-col items-center text-center">
                {currentResult?.passed ? (
                  <motion.div 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} 
                    transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
                  >
                    <div className="mb-4 flex size-20 items-center justify-center rounded-2xl bg-white shadow-sm border border-emerald-200">
                      <CheckCircle2 className="size-10 text-emerald-500" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div animate={{ x: [-10, 10, -10, 10, 0] }} transition={{ duration: 0.4 }}>
                    <div className="mb-4 flex size-20 items-center justify-center rounded-2xl bg-white shadow-sm border border-rose-200">
                      <X className="size-10 text-rose-500" />
                    </div>
                  </motion.div>
                )}
                
                <h3 className={cn("text-3xl font-black mb-2 tracking-tight", currentResult?.passed ? "text-emerald-900" : "text-rose-900")}>
                  Phase {currentResult?.passed ? "Cleared!" : "Failed"}
                </h3>
                <p className={cn("text-lg font-medium", currentResult?.passed ? "text-emerald-700/80" : "text-rose-700/80")}>
                  {currentResult?.passed ? "Critical hit! Boss health reduced." : "Boss deflected your attack."}
                </p>
              </div>

              <Button 
                size="lg"
                onClick={handleNextPhase} 
                className="w-full max-w-sm rounded-2xl bg-slate-900 px-8 py-6 text-lg font-bold text-white shadow-xl shadow-slate-900/10 hover:bg-slate-800 hover:scale-[0.98] transition-all mt-4"
              >
                {phaseIndex < totalPhases - 1 ? "Next Phase" : "Final Verdict"} 
                <ArrowRight className="ml-2 size-6" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Inline sub-renderer to avoid circular import with MissionRenderer ──

import { MultipleChoiceMission } from "./multiple-choice-mission";
import { TrueFalseMission } from "./true-false-mission";
import { SequenceOrderMission } from "./sequence-order-mission";
import { ErrorDetectionMission } from "./error-detection-mission";
import { ConfidenceCheckMission } from "./confidence-check-mission";
import { ClassificationSortMission } from "./classification-sort-mission";
import { CaseDetectiveMission } from "./case-detective-mission";
import type { MissionChallenge } from "@/types/mission-content";

function BossPhaseRenderer({ challenge, xpReward, onComplete }: { challenge: MissionChallenge; xpReward: number; onComplete: (o: MissionOutcome) => void }) {
  switch (challenge.type) {
    case "multiple_choice":
      return <MultipleChoiceMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    case "true_false":
      return <TrueFalseMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    case "sequence_order":
      return <SequenceOrderMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    case "error_detection":
      return <ErrorDetectionMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    case "confidence_check":
      return <ConfidenceCheckMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    case "classification_sort":
      return <ClassificationSortMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    case "case_detective":
      return <CaseDetectiveMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;
    default:
      return (
        <div className="rounded-xl border border-amber-400/15 bg-amber-400/[0.03] p-6 text-center">
          <p className="text-sm text-amber-400">Sub-template &quot;{(challenge as MissionChallenge).type}&quot; not yet supported in boss phases</p>
          <button type="button" onClick={() => onComplete({ passed: true, perfect: false, score: 0, total: 0, xpEarned: 0, masteryDelta: 0, missedItemIds: [] })} className="mt-3 rounded-lg bg-white px-4 py-2 text-sm text-black hover:bg-slate-100">Skip</button>
        </div>
      );
  }
}
