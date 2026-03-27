"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Eye, FileSearch, Lock, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CaseDetectiveContent, MissionOutcome } from "@/types/mission-content";

interface Props {
  content: CaseDetectiveContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

type CasePhase = "briefing" | "clues" | "reasoning" | "diagnosis" | "verdict";

export function CaseDetectiveMission({ content, xpReward, onComplete }: Props) {
  const [phase, setPhase] = useState<CasePhase>("briefing");
  const [revealedClues, setRevealedClues] = useState<Set<string>>(new Set());
  const [stepIndex, setStepIndex] = useState(0);
  const [stepAnswers, setStepAnswers] = useState<Record<string, number>>({});
  const [diagnosisAnswer, setDiagnosisAnswer] = useState<number | null>(null);

  const currentStep = content.reasoningSteps[stepIndex];
  const totalSteps = content.reasoningSteps.length;

  const correctStepCount = content.reasoningSteps.filter(
    (s) => stepAnswers[s.id] === s.correctIndex
  ).length;
  const diagnosisCorrect = diagnosisAnswer === content.finalDiagnosis.correctIndex;

  const revealClue = (id: string) => {
    setRevealedClues((prev) => new Set([...prev, id]));
  };

  const handleStepAnswer = (idx: number) => {
    if (!currentStep || stepAnswers[currentStep.id] !== undefined) return;
    setStepAnswers((prev) => ({ ...prev, [currentStep.id]: idx }));
  };

  const handleStepNext = () => {
    if (stepIndex < totalSteps - 1) {
      setStepIndex((p) => p + 1);
    } else {
      setPhase("diagnosis");
    }
  };

  const handleDiagnosis = (idx: number) => {
    if (diagnosisAnswer !== null) return;
    setDiagnosisAnswer(idx);
    setTimeout(() => setPhase("verdict"), 800);
  };

  const handleComplete = () => {
    const stepWeight = 0.6;
    const diagWeight = 0.4;
    const stepScore = totalSteps > 0 ? correctStepCount / totalSteps : 0;
    const diagScore = diagnosisCorrect ? 1 : 0;
    const combinedScore = stepScore * stepWeight + diagScore * diagWeight;
    const passed = combinedScore >= 0.5;
    const perfect = stepScore === 1 && diagnosisCorrect;

    const missed: string[] = [];
    content.reasoningSteps.forEach((s) => {
      if (stepAnswers[s.id] !== s.correctIndex) missed.push(s.id);
    });
    if (!diagnosisCorrect) missed.push("final-diagnosis");

    onComplete({
      passed,
      perfect,
      score: correctStepCount + (diagnosisCorrect ? 1 : 0),
      total: totalSteps + 1,
      xpEarned: perfect ? xpReward : passed ? Math.round(xpReward * 0.7) : Math.round(xpReward * 0.2),
      masteryDelta: perfect ? 20 : passed ? 10 : -5,
      missedItemIds: missed,
    });
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {/* ── BRIEFING ── */}
        {phase === "briefing" && (
          <motion.div key="briefing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
              <div className="mb-3 flex items-center gap-2">
                <FileSearch className="size-4 text-amber-400/70" />
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-400/70">Case file</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{content.caseTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-900/70">{content.caseBriefing}</p>
            </div>

            <Button onClick={() => setPhase("clues")} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
              Investigate clues<Search className="ml-2 size-4" />
            </Button>
          </motion.div>
        )}

        {/* ── CLUES ── */}
        {phase === "clues" && (
          <motion.div key="clues" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="size-3.5 text-amber-400/70" />
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-400/70">Evidence · {revealedClues.size}/{content.clues.length} revealed</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {content.clues.map((clue) => {
                const revealed = revealedClues.has(clue.id);
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={() => revealClue(clue.id)}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-all",
                      revealed
                        ? clue.isRelevant
                          ? "border-emerald-400/20 bg-emerald-400/[0.03]"
                          : "border-white/5 bg-white/[0.01]"
                        : "border-slate-200 bg-white shadow-sm hover:border-amber-400/20 hover:bg-amber-400/[0.02]",
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {revealed ? (
                        clue.isRelevant ? (
                          <Eye className="mt-0.5 size-3.5 shrink-0 text-emerald-400/70" />
                        ) : (
                          <X className="mt-0.5 size-3.5 shrink-0 text-slate-900/20" />
                        )
                      ) : (
                        <Lock className="mt-0.5 size-3.5 shrink-0 text-amber-400/50" />
                      )}
                      <div>
                        <p className={cn("text-sm font-medium", revealed ? "text-slate-900" : "text-slate-900/60")}>{clue.label}</p>
                        {revealed && <p className="mt-1 text-xs text-slate-900/50">{clue.detail}</p>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button onClick={() => setPhase("reasoning")} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
              Begin analysis<ArrowRight className="ml-2 size-4" />
            </Button>
          </motion.div>
        )}

        {/* ── REASONING STEPS ── */}
        {phase === "reasoning" && currentStep && (
          <motion.div key={`step-${stepIndex}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/70">Reasoning · Step {stepIndex + 1}/{totalSteps}</span>
              <span className="text-xs text-slate-500">{correctStepCount} correct so far</span>
            </div>

            <div className="h-1 w-full rounded-full bg-white/5">
              <motion.div className="h-1 rounded-full bg-cyan-400/50" animate={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }} transition={{ duration: 0.3 }} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
              <p className="text-base font-medium leading-relaxed text-slate-900">{currentStep.prompt}</p>
            </div>

            {/* Step options */}
            <div className="space-y-2.5">
              {currentStep.options.map((opt, idx) => {
                const answered = stepAnswers[currentStep.id] !== undefined;
                const isSelected = stepAnswers[currentStep.id] === idx;
                const isCorrect = idx === currentStep.correctIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleStepAnswer(idx)}
                    disabled={answered}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left text-sm transition-all",
                      !answered && "border-slate-200 bg-white shadow-sm hover:border-white/20",
                      answered && isCorrect && "border-emerald-400/40 bg-emerald-400/8",
                      answered && isSelected && !isCorrect && "border-red-400/40 bg-red-400/8",
                      answered && !isSelected && !isCorrect && "border-slate-200/30 bg-white shadow-sm/30 text-slate-500",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium",
                        answered && isCorrect ? "bg-emerald-400/20 text-emerald-400" :
                        answered && isSelected && !isCorrect ? "bg-red-400/20 text-red-400" :
                        "bg-white/8 text-slate-500",
                      )}>
                        {answered && isCorrect ? <CheckCircle2 className="size-3.5" /> :
                         answered && isSelected && !isCorrect ? <X className="size-3.5" /> :
                         String.fromCharCode(65 + idx)}
                      </span>
                      <span className={cn(answered && !isCorrect && !isSelected ? "text-slate-900/30" : "text-slate-900")}>{opt}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Step feedback */}
            {stepAnswers[currentStep.id] !== undefined && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("rounded-xl border p-4", stepAnswers[currentStep.id] === currentStep.correctIndex ? "border-emerald-400/15 bg-emerald-400/[0.03]" : "border-red-400/15 bg-red-400/[0.03]")}>
                <p className="text-sm text-slate-900/70">{currentStep.explanation}</p>
                <Button onClick={handleStepNext} className="mt-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
                  {stepIndex < totalSteps - 1 ? "Next analysis step" : "Make final diagnosis"}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ── FINAL DIAGNOSIS ── */}
        {phase === "diagnosis" && (
          <motion.div key="diagnosis" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
            <div className="flex items-center gap-2">
              <FileSearch className="size-3.5 text-rose-400/70" />
              <span className="text-xs font-semibold uppercase tracking-widest text-rose-400/70">Final diagnosis</span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
              <p className="text-base font-medium leading-relaxed text-slate-900">{content.finalDiagnosis.prompt}</p>
            </div>

            <div className="space-y-2.5">
              {content.finalDiagnosis.options.map((opt, idx) => {
                const answered = diagnosisAnswer !== null;
                const isSelected = diagnosisAnswer === idx;
                const isCorrect = idx === content.finalDiagnosis.correctIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleDiagnosis(idx)}
                    disabled={answered}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left text-sm transition-all",
                      !answered && "border-slate-200 bg-white shadow-sm hover:border-white/20",
                      answered && isCorrect && "border-emerald-400/40 bg-emerald-400/8",
                      answered && isSelected && !isCorrect && "border-red-400/40 bg-red-400/8",
                      answered && !isSelected && !isCorrect && "border-slate-200/30 bg-white shadow-sm/30 text-slate-500",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium",
                        answered && isCorrect ? "bg-emerald-400/20 text-emerald-400" :
                        answered && isSelected && !isCorrect ? "bg-red-400/20 text-red-400" :
                        "bg-white/8 text-slate-500",
                      )}>
                        {answered && isCorrect ? <CheckCircle2 className="size-3.5" /> :
                         answered && isSelected && !isCorrect ? <X className="size-3.5" /> :
                         String.fromCharCode(65 + idx)}
                      </span>
                      <span className={cn(answered && !isCorrect && !isSelected ? "text-slate-900/30" : "text-slate-900")}>{opt}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── VERDICT ── */}
        {phase === "verdict" && (
          <motion.div key="verdict" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex flex-col items-center gap-4 pt-4 text-center">
              <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className={cn("flex size-20 items-center justify-center rounded-full", diagnosisCorrect ? "bg-emerald-400/10" : "bg-red-400/10")}>
                {diagnosisCorrect ? <CheckCircle2 className="size-8 text-emerald-400" /> : <X className="size-8 text-red-400" />}
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900">{diagnosisCorrect ? "Case solved!" : "Wrong diagnosis"}</h3>
              <p className="text-sm text-slate-500">
                Reasoning: {correctStepCount}/{totalSteps} correct · Final: {diagnosisCorrect ? "correct" : "incorrect"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
              <p className="text-sm leading-relaxed text-slate-900/70">{content.finalDiagnosis.explanation}</p>
            </div>

            <Button onClick={handleComplete} className="mx-auto flex rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
              Continue<ArrowRight className="ml-2 size-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
