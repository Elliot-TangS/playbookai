"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ArrowRight, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MultipleChoiceContent, MissionOutcome } from "@/types/mission-content";

interface MultipleChoiceMissionProps {
  content: MultipleChoiceContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

// Minimalist uniform styling instead of distinct colors
const DEFAULT_OPTION_CLASS = "bg-white border border-slate-200 text-slate-900 hover:border-slate-300 hover:bg-slate-50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]";

export function MultipleChoiceMission({ content, xpReward, onComplete }: MultipleChoiceMissionProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === content.correctIndex;

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelected(idx);
  };

  const handleContinue = () => {
    onComplete({
      passed: isCorrect,
      perfect: isCorrect,
      score: isCorrect ? 1 : 0,
      total: 1,
      xpEarned: isCorrect ? xpReward : Math.round(xpReward * 0.2),
      masteryDelta: isCorrect ? 15 : -5,
      missedItemIds: isCorrect ? [] : ["mc-0"],
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Question Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.5rem] border border-slate-100 bg-white p-8 md:p-12 text-center"
      >
        <h2 className="text-2xl md:text-4xl font-black leading-tight tracking-tight text-slate-900">{content.prompt}</h2>
      </motion.div>

      {/* Options Grid (2x2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {content.options.map((option, idx) => {
          const isThis = selected === idx;
          const isCorrectOption = idx === content.correctIndex;
          
          // Determine visual state based on whether an answer was selected
          let displayState = "default";
          if (answered) {
            if (isCorrectOption) displayState = "correct";
            else if (isThis) displayState = "wrong";
            else displayState = "dimmed";
          }

          return (
            <motion.button
              key={idx}
              type="button"
              onClick={() => handleSelect(idx)}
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

              {/* Icon Overlay for Results */}
              <AnimatePresence>
                 {answered && isThis && (
                   <motion.div 
                     initial={{ scale: 0, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     className={cn(
                       "absolute top-5 right-5 flex size-8 items-center justify-center rounded-full",
                       isCorrectOption ? "bg-emerald-500" : "bg-rose-500"
                     )}
                   >
                     {isCorrectOption ? <CheckCircle2 className="size-5 text-white" /> : <X className="size-5 text-white" />}
                   </motion.div>
                 )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Immediate Feedback Container */}
      <AnimatePresence>
        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "mt-4 rounded-3xl p-6 border flex flex-col sm:flex-row items-center justify-between gap-6",
              isCorrect ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"
            )}
          >
            <div className="flex-1 text-center sm:text-left">
              <div className="mb-2 flex items-center justify-center sm:justify-start gap-2">
                {isCorrect ? <CheckCircle2 className="size-7 text-emerald-500" /> : <AlertTriangle className="size-7 text-rose-500" />}
                <h3 className="text-2xl font-black tracking-tight">{isCorrect ? "Correct!" : "Not quite"}</h3>
              </div>
              <p className="text-base font-medium opacity-80 leading-relaxed">
                {isCorrect ? content.explanation : content.wrongReason}
              </p>
            </div>
            <Button
              size="lg"
              onClick={handleContinue}
              className="w-full sm:w-auto rounded-2xl bg-slate-900 px-8 py-6 text-lg font-bold text-white shadow-xl shadow-slate-900/10 hover:bg-slate-800 hover:scale-[0.98] transition-all"
            >
              Continue <ArrowRight className="ml-2 size-5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
