"use client";

import { motion } from "framer-motion";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ActiveModeSession } from "@/types/mode-system";
import { Sparkles, Timer, Trophy } from "lucide-react";

interface ModeWrapperProps {
  session: ActiveModeSession;
  children: ReactNode;
}

/**
 * A generic UI Shell that consumes a ModeDefinition and wraps the Mission rendering logic.
 * It applies the distinct background, UI highlights, and AI-personalized narrative.
 */
export function ModeWrapper({ session, children }: ModeWrapperProps) {
  const { mode, personalization } = session;
  const { baseSkin } = mode;

  // Determine if we need specialized top-bar elements based on the mode
  const isTimeMode = mode.id === "lab_escape";
  const isTowerMode = mode.id === "tower_climb";

  return (
    <div className={cn("min-h-screen w-full flex flex-col transition-colors duration-1000", "bg-slate-50")}>
      {/* Subtle Dynamic Thematic Background Effects */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-[0.03] mix-blend-multiply transition-colors duration-1000">
        <div className={cn("absolute inset-0 bg-gradient-to-br from-transparent to-black/10", baseSkin.primaryColorClass)} />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Thematic Header Bar */}
        <header className="flex-none p-4 md:p-6 w-full max-w-4xl mx-auto flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            {/* Mode Icon Display */}
            <div className={cn("flex size-14 items-center justify-center rounded-2xl shadow-sm border border-slate-200/50 bg-white text-slate-700")}>
               <Sparkles className="size-6 transition-colors duration-500" />
            </div>
            
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">
                {personalization?.thematicText.heroTitle || mode.baseTitle}
              </h1>
              <p className="text-sm font-semibold text-slate-500/80 uppercase tracking-widest mt-0.5">
                {mode.baseSubtitle}
              </p>
            </div>
          </div>

          {/* Mode-Specific Status Elements */}
          <div className="flex items-center gap-4">
            {isTimeMode && (
              <div className="flex flex-col items-center justify-center bg-white rounded-xl px-5 py-2.5 border border-slate-200/60 shadow-sm">
                <Timer className="size-5 mb-1 text-slate-400" />
                <span className="text-xl font-bold font-mono tracking-wider text-slate-900">03:00</span>
              </div>
            )}
            
            {isTowerMode && (
              <div className="flex flex-col items-center justify-center bg-white rounded-xl px-5 py-2.5 border border-slate-200/60 shadow-sm">
                <Trophy className="size-5 mb-1 text-slate-400" />
                <span className="text-lg font-bold text-slate-900">Floor 1</span>
              </div>
            )}
          </div>
        </header>

        {/* Optional AI Intro Lore */}
        {personalization && (
          <div className="w-full max-w-4xl mx-auto px-4 md:px-6 pb-6">
             <div className="flex items-start gap-4 p-5 rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/50">
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  {personalization.thematicText.introCopy}
                </p>
             </div>
          </div>
        )}

        {/* The Actual Gameplay Area */}
        <main className="flex-1 w-full max-w-4xl mx-auto p-4 md:p-6 flex flex-col z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 w-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
