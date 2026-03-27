"use client";

import { motion } from "framer-motion";
import type { OnboardingQuestion } from "@/data/onboarding-questions";
import type { OnboardingOption } from "@/types/onboarding";
import { cn } from "@/lib/utils";

interface OnboardingQuestionStepProps {
  question: OnboardingQuestion;
  selectedValue: string | undefined;
  onSelect: (value: string) => void;
}

export function OnboardingQuestionStep({
  question,
  selectedValue,
  onSelect,
}: OnboardingQuestionStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          {question.title}
        </h2>
        {question.subtitle && (
          <p className="text-sm font-medium text-slate-500">{question.subtitle}</p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {question.options.map((opt: OnboardingOption) => {
          const isSelected = selectedValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              className={cn(
                "group flex items-start gap-3 rounded-2xl border px-5 py-4 text-left transition-all duration-200",
                "hover:border-slate-300 hover:bg-slate-50",
                isSelected
                  ? "border-slate-900 bg-slate-50 shadow-sm"
                  : "border-slate-200 bg-white"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  isSelected ? "border-slate-900 bg-slate-900" : "border-slate-300 group-hover:border-slate-400"
                )}
              >
                {isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </span>
              <span className={cn(
                "text-sm font-medium transition-colors",
                isSelected ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"
              )}>
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
