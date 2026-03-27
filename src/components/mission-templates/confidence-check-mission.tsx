"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, CheckCircle2, Eye, HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ConfidenceCheckContent, MissionOutcome } from "@/types/mission-content";

interface ConfidenceCheckMissionProps {
  content: ConfidenceCheckContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

type ConfidenceLevel = "sure" | "think_so" | "guessing";

interface ConfidenceResult {
  correct: boolean;
  confidence: ConfidenceLevel;
  label: string;
  color: string;
  description: string;
}

function getConfidenceResult(correct: boolean, confidence: ConfidenceLevel): ConfidenceResult {
  if (correct && confidence === "sure") return { correct, confidence, label: "Mastered", color: "text-emerald-400", description: "You know it and you know you know it." };
  if (correct && confidence === "think_so") return { correct, confidence, label: "Getting there", color: "text-indigo-600", description: "Correct, but you weren't fully confident — review to solidify." };
  if (correct && confidence === "guessing") return { correct, confidence, label: "Lucky guess", color: "text-amber-400", description: "You got it right, but you were guessing. This concept needs reinforcement." };
  if (!correct && confidence === "sure") return { correct, confidence, label: "Overconfident", color: "text-rose-400", description: "You were sure but wrong — this is a dangerous blind spot." };
  if (!correct && confidence === "think_so") return { correct, confidence, label: "Weak spot", color: "text-red-400", description: "You suspected you might be wrong, and you were. Time to repair." };
  return { correct, confidence, label: "Unknown", color: "text-slate-900/50", description: "You didn't know it and got it wrong — that's expected. Let's learn it." };
}

export function ConfidenceCheckMission({ content, xpReward, onComplete }: ConfidenceCheckMissionProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(null);
  const [phase, setPhase] = useState<"answer" | "confidence" | "result">("answer");

  const isCorrect = selectedAnswer === content.correctIndex;

  const handleSelectAnswer = (idx: number) => {
    if (phase !== "answer") return;
    setSelectedAnswer(idx);
    setPhase("confidence");
  };

  const handleConfidence = (level: ConfidenceLevel) => {
    setConfidence(level);
    setPhase("result");
  };

  const result = phase === "result" && confidence ? getConfidenceResult(isCorrect, confidence) : null;

  const handleComplete = () => {
    const xpMultiplier = isCorrect && confidence === "sure" ? 1.2 : isCorrect ? 0.7 : 0.2;
    const masteryDelta = isCorrect && confidence === "sure" ? 20 : isCorrect ? 10 : !isCorrect && confidence === "sure" ? -10 : -5;

    onComplete({
      passed: isCorrect,
      perfect: isCorrect && confidence === "sure",
      score: isCorrect ? 1 : 0,
      total: 1,
      xpEarned: Math.round(xpReward * xpMultiplier),
      masteryDelta,
      missedItemIds: isCorrect ? [] : ["cc-0"],
    });
  };

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <p className="text-base font-medium leading-relaxed text-slate-900">{content.prompt}</p>
      </div>

      {/* Phase: answer selection */}
      {phase === "answer" && (
        <div className="space-y-2.5">
          {content.options.map((option, idx) => (
            <button key={idx} type="button" onClick={() => handleSelectAnswer(idx)} className="w-full rounded-xl border border-slate-200 bg-white shadow-sm p-4 text-left text-sm transition-all hover:border-white/20 hover:bg-white/[0.03]">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/8 text-[10px] font-medium text-slate-500">{String.fromCharCode(65 + idx)}</span>
                <span className="text-slate-900">{option}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Phase: confidence selection */}
      {phase === "confidence" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="rounded-2xl border border-violet-400/15 bg-violet-400/[0.03] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Eye className="size-4 text-violet-400/70" />
              <p className="text-sm font-semibold text-violet-400">How confident are you?</p>
            </div>
            <p className="text-xs text-slate-900/50">Your confidence level affects mastery scoring.</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button type="button" onClick={() => handleConfidence("sure")} className="flex flex-col items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 transition-all hover:border-emerald-400/40">
              <CheckCircle2 className="size-5 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">I'm sure</span>
            </button>
            <button type="button" onClick={() => handleConfidence("think_so")} className="flex flex-col items-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-400/5 p-4 transition-all hover:border-indigo-400/40">
              <HelpCircle className="size-5 text-indigo-600" />
              <span className="text-xs font-medium text-indigo-600">I think so</span>
            </button>
            <button type="button" onClick={() => handleConfidence("guessing")} className="flex flex-col items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 transition-all hover:border-amber-400/40">
              <AlertTriangle className="size-5 text-amber-400" />
              <span className="text-xs font-medium text-amber-400">Guessing</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Phase: result */}
      {phase === "result" && result && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Answer reveal */}
          <div className="space-y-2.5">
            {content.options.map((option, idx) => (
              <div key={idx} className={cn("flex items-start gap-3 rounded-xl border p-4 text-sm",
                idx === content.correctIndex ? "border-emerald-400/30 bg-emerald-400/5" :
                idx === selectedAnswer ? "border-red-400/30 bg-red-400/5" :
                "border-slate-200/30 bg-white shadow-sm/30 text-slate-500",
              )}>
                <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium",
                  idx === content.correctIndex ? "bg-emerald-400/20 text-emerald-400" :
                  idx === selectedAnswer ? "bg-red-400/20 text-red-400" :
                  "bg-white/5 text-slate-900/20",
                )}>
                  {idx === content.correctIndex ? <CheckCircle2 className="size-3.5" /> :
                   idx === selectedAnswer ? <X className="size-3.5" /> :
                   String.fromCharCode(65 + idx)}
                </span>
                <span className={cn(idx === content.correctIndex || idx === selectedAnswer ? "text-slate-900" : "text-slate-900/30")}>{option}</span>
              </div>
            ))}
          </div>

          {/* Confidence result card */}
          <div className={cn("rounded-2xl border p-5", isCorrect ? "border-emerald-400/20 bg-emerald-400/5" : "border-red-400/20 bg-red-400/5")}>
            <p className={cn("text-lg font-bold", result.color)}>{result.label}</p>
            <p className="mt-1 text-sm text-slate-900/60">{result.description}</p>
            <p className="mt-3 text-sm text-slate-900/70">{content.explanation}</p>
          </div>

          <Button onClick={handleComplete} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
            Continue<ArrowRight className="ml-2 size-4" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
