"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Bug, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ErrorDetectionContent, MissionOutcome } from "@/types/mission-content";

interface ErrorDetectionMissionProps {
  content: ErrorDetectionContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

export function ErrorDetectionMission({ content, xpReward, onComplete }: ErrorDetectionMissionProps) {
  const [selectedLines, setSelectedLines] = useState<Set<number>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const lines = content.codeBlock.split("\n");
  const errorLineNumbers = new Set(content.errors.map((e) => e.lineNumber));

  const toggleLine = (lineNum: number) => {
    if (submitted) return;
    setSelectedLines((prev) => {
      const next = new Set(prev);
      if (next.has(lineNum)) {
        next.delete(lineNum);
      } else {
        next.add(lineNum);
      }
      return next;
    });
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleComplete = () => {
    const correctlyFound = content.errors.filter((e) => selectedLines.has(e.lineNumber)).length;
    const falsePositives = [...selectedLines].filter((ln) => !errorLineNumbers.has(ln)).length;
    const totalErrors = content.errors.length;
    const score = Math.max(0, correctlyFound - falsePositives);
    const total = totalErrors;
    const passed = score >= Math.ceil(total * 0.6);
    const perfect = correctlyFound === totalErrors && falsePositives === 0;
    const missed = content.errors.filter((e) => !selectedLines.has(e.lineNumber)).map((e) => e.id);

    onComplete({
      passed,
      perfect,
      score,
      total,
      xpEarned: perfect ? xpReward : passed ? Math.round(xpReward * 0.7) : Math.round(xpReward * 0.2),
      masteryDelta: perfect ? 15 : passed ? 8 : -5,
      missedItemIds: missed,
    });
  };

  return (
    <div className="space-y-6">
      {/* Instruction */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="mb-2 flex items-center gap-2">
          <Bug className="size-4 text-rose-400/70" />
          <span className="text-xs font-semibold uppercase tracking-widest text-rose-400/70">Error detection</span>
        </div>
        <p className="text-base font-medium leading-relaxed text-slate-900">{content.instruction}</p>
        <p className="mt-2 text-xs text-slate-500">Click on lines that contain errors. There are {content.errors.length} errors to find.</p>
      </div>

      {/* Code block */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0d1117]">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2">
          <div className="size-2.5 rounded-full bg-red-400/50" />
          <div className="size-2.5 rounded-full bg-amber-400/50" />
          <div className="size-2.5 rounded-full bg-emerald-400/50" />
          {content.language && <span className="ml-2 text-[10px] text-slate-900/20">{content.language}</span>}
        </div>
        <div className="overflow-x-auto p-0">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isSelected = selectedLines.has(lineNum);
            const isError = errorLineNumbers.has(lineNum);
            const showCorrect = submitted && isError;
            const showFalsePositive = submitted && isSelected && !isError;
            const showMissed = submitted && isError && !isSelected;

            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleLine(lineNum)}
                disabled={submitted}
                className={cn(
                  "flex w-full items-start gap-0 text-left font-mono text-sm transition-colors",
                  !submitted && isSelected && "bg-rose-400/10",
                  !submitted && !isSelected && "hover:bg-white/[0.03]",
                  showCorrect && isSelected && "bg-emerald-400/10",
                  showMissed && "bg-amber-400/10",
                  showFalsePositive && "bg-red-400/10",
                )}
              >
                {/* Line number */}
                <span className="w-12 shrink-0 select-none px-3 py-1 text-right text-xs text-slate-900/15">{lineNum}</span>

                {/* Code */}
                <span className={cn("flex-1 py-1 pr-4", submitted ? "text-slate-900/60" : "text-slate-900/80")}>
                  {line || "\u00A0"}
                </span>

                {/* Status indicators */}
                <span className="flex w-8 shrink-0 items-center justify-center py-1">
                  {!submitted && isSelected && <X className="size-3 text-rose-400" />}
                  {showCorrect && isSelected && <CheckCircle2 className="size-3 text-emerald-400" />}
                  {showMissed && <Bug className="size-3 text-amber-400" />}
                  {showFalsePositive && <X className="size-3 text-red-400/50" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected count */}
      {!submitted && (
        <p className="text-xs text-slate-500">
          {selectedLines.size} line{selectedLines.size !== 1 ? "s" : ""} selected · {content.errors.length} error{content.errors.length !== 1 ? "s" : ""} to find
        </p>
      )}

      {/* Error explanations after submit */}
      {submitted && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Error explanations</p>
          {content.errors.map((error) => {
            const found = selectedLines.has(error.lineNumber);
            return (
              <div key={error.id} className={cn("rounded-xl border p-4", found ? "border-emerald-400/15 bg-emerald-400/[0.03]" : "border-amber-400/15 bg-amber-400/[0.03]")}>
                <div className="flex items-center gap-2">
                  {found ? <CheckCircle2 className="size-3.5 text-emerald-400" /> : <Bug className="size-3.5 text-amber-400" />}
                  <span className="text-xs font-medium text-slate-900/50">Line {error.lineNumber}</span>
                  <span className={cn("text-xs", found ? "text-emerald-400/70" : "text-amber-400/70")}>{found ? "Found" : "Missed"}</span>
                </div>
                <p className="mt-2 text-sm text-slate-900/70">{error.description}</p>
                <p className="mt-1 text-sm text-emerald-400/70">Fix: {error.fix}</p>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Actions */}
      {!submitted ? (
        <Button onClick={handleSubmit} disabled={selectedLines.size === 0} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100 disabled:opacity-50">
          Submit findings<ArrowRight className="ml-2 size-4" />
        </Button>
      ) : (
        <Button onClick={handleComplete} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
          Continue<ArrowRight className="ml-2 size-4" />
        </Button>
      )}
    </div>
  );
}
