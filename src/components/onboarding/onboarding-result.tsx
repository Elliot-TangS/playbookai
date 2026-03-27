"use client";

import { motion } from "framer-motion";
import {
  Zap,
  Map,
  MessageCircle,
  Swords,
  Layers,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { LEARNING_MODES } from "@/data/learning-modes";
import { getExampleTheme } from "@/lib/recommend-mode";
import type { LearnerProfile, LearningModeId } from "@/types/onboarding";
import { cn } from "@/lib/utils";

const MODE_ICONS: Record<LearningModeId, React.ComponentType<{ className?: string }>> = {
  sprint: Zap,
  quest: Map,
  coach: MessageCircle,
  challenge: Swords,
  project: Layers,
};

interface OnboardingResultProps {
  modeId: LearningModeId;
  reason: string;
  profile: Partial<LearnerProfile>;
  onStartMode: (modeId: LearningModeId) => void;
  onSwitchMode: (modeId: LearningModeId) => void;
}

export function OnboardingResult({
  modeId,
  reason,
  profile,
  onStartMode,
  onSwitchMode,
}: OnboardingResultProps) {
  const mode = LEARNING_MODES[modeId];
  const Icon = MODE_ICONS[modeId];
  const exampleTheme = getExampleTheme(profile.interestTag);

  const accentClass = {
    sprint: "text-emerald-500 bg-emerald-50",
    quest: "text-amber-500 bg-amber-50",
    coach: "text-blue-500 bg-blue-50",
    challenge: "text-rose-500 bg-rose-50",
    project: "text-violet-500 bg-violet-50",
  }[modeId];

  const borderClass = {
    sprint: "border-emerald-200/60 shadow-emerald-900/5",
    quest: "border-amber-200/60 shadow-amber-900/5",
    coach: "border-blue-200/60 shadow-blue-900/5",
    challenge: "border-rose-200/60 shadow-rose-900/5",
    project: "border-violet-200/60 shadow-violet-900/5",
  }[modeId];

  const otherModes = (Object.keys(LEARNING_MODES) as LearningModeId[]).filter((id) => id !== modeId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-10"
    >
      {/* 主推荐卡片 */}
      <div
        className={cn(
          "rounded-[2rem] border p-8 md:p-10",
          "bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]",
          borderClass
        )}
      >
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
          为你推荐的学习模式
        </p>

        <div className="flex items-start gap-4">
          <div className={cn("rounded-2xl p-4", accentClass)}>
            <Icon className="size-10" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
              {mode.title}
            </h2>
            <p className="mt-1 text-base font-medium text-slate-500">{mode.subtitle}</p>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-slate-600">{mode.description}</p>

        {/* 推荐理由 */}
        <div className="mt-6 rounded-2xl bg-slate-50 px-5 py-4 border border-slate-100/50">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">推荐理由</p>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-700">{reason}</p>
        </div>

        {/* 学习节奏 + 例子主题 */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              适合的学习节奏
            </p>
            <p className="mt-1.5 text-sm font-medium text-slate-700">{mode.recommendedDailyPlan}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              推荐的例子主题
            </p>
            <p className="mt-1.5 text-sm font-medium text-slate-700">{exampleTheme}</p>
          </div>
        </div>

        <Button
          size="lg"
          onClick={() => onStartMode(modeId)}
          className="mt-8 w-full rounded-2xl bg-slate-900 px-8 py-6 text-base font-bold text-white shadow-xl shadow-slate-900/10 hover:bg-slate-800 hover:scale-[0.98] transition-all sm:w-auto"
        >
          开始这个模式
          <ArrowRight className="ml-2 size-5" />
        </Button>
      </div>

      {/* 切换其他模式 */}
      <div className="space-y-4">
        <p className="text-center text-sm font-medium text-slate-500">
          也可以试试其他模式
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {otherModes.map((id) => {
            const m = LEARNING_MODES[id];
            const Ico = MODE_ICONS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSwitchMode(id)}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white shadow-sm px-4 py-4 text-left transition-all hover:border-slate-300 hover:bg-slate-50 hover:-translate-y-0.5"
              >
                <Ico className="size-5 shrink-0 text-slate-400 group-hover:text-slate-600 transition-colors" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                  <p className="truncate text-xs font-medium text-slate-500">{m.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
