"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { TrueFalseContent, MissionOutcome } from "@/types/mission-content";

interface TrueFalseMissionProps {
  content: TrueFalseContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

export function TrueFalseMission({ content, xpReward, onComplete }: TrueFalseMissionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean | null>>({});
  const [revealed, setRevealed] = useState(false);

  const stmt = content.statements[currentIndex];
  const totalCount = content.statements.length;
  const userAnswer = stmt ? answers[stmt.id] : undefined;
  const isAnswered = userAnswer !== undefined && userAnswer !== null;

  const handleAnswer = (answer: boolean) => {
    if (!stmt || isAnswered) return;
    setAnswers((prev) => ({ ...prev, [stmt.id]: answer }));
    setRevealed(true);
  };

  const handleNext = () => {
    setRevealed(false);
    if (currentIndex < totalCount - 1) {
      setCurrentIndex((p) => p + 1);
    } else {
      const correctCount = content.statements.filter((s) => answers[s.id] === s.isTrue).length;
      const missed = content.statements.filter((s) => answers[s.id] !== s.isTrue).map((s) => s.id);
      const passed = correctCount >= Math.ceil(totalCount * 0.6);
      onComplete({
        passed,
        perfect: correctCount === totalCount,
        score: correctCount,
        total: totalCount,
        xpEarned: passed ? (correctCount === totalCount ? xpReward : Math.round(xpReward * 0.7)) : Math.round(xpReward * 0.2),
        masteryDelta: correctCount === totalCount ? 15 : passed ? 8 : -5,
        missedItemIds: missed,
      });
    }
  };

  if (!stmt) return null;

  const isCorrect = userAnswer === stmt.isTrue;

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Statement {currentIndex + 1} of {totalCount}</span>
        <span>{Object.keys(answers).length} answered</span>
      </div>
      <div className="h-1 w-full rounded-full bg-white/5">
        <motion.div className="h-1 rounded-full bg-violet-400/50" animate={{ width: `${((currentIndex + 1) / totalCount) * 100}%` }} transition={{ duration: 0.3 }} />
      </div>

      {/* Statement */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <p className="text-base font-medium leading-relaxed text-slate-900">{stmt.text}</p>
      </div>

      {/* Answer buttons */}
      {!isAnswered && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => handleAnswer(true)} className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-center text-sm font-medium text-emerald-400 transition-all hover:border-emerald-400/40 hover:bg-emerald-400/10">
            <CheckCircle2 className="mx-auto mb-2 size-6" />
            True
          </button>
          <button type="button" onClick={() => handleAnswer(false)} className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-center text-sm font-medium text-red-400 transition-all hover:border-red-400/40 hover:bg-red-400/10">
            <X className="mx-auto mb-2 size-6" />
            False
          </button>
        </div>
      )}

      {/* Feedback */}
      {revealed && isAnswered && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("rounded-2xl border p-5", isCorrect ? "border-emerald-400/20 bg-emerald-400/5" : "border-red-400/20 bg-red-400/5")}>
          <p className={cn("text-sm font-semibold", isCorrect ? "text-emerald-400" : "text-red-400")}>
            {isCorrect ? "Correct!" : `Wrong — the answer is ${stmt.isTrue ? "True" : "False"}`}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-900/70">{stmt.explanation}</p>
          <Button onClick={handleNext} className="mt-4 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
            {currentIndex < totalCount - 1 ? "Next statement" : "See results"}
            <ArrowRight className="ml-2 size-4" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
