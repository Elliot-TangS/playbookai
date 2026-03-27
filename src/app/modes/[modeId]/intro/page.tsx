"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { MODE_REGISTRY } from "@/data/mode-registry";
import { cn } from "@/lib/utils";

interface ModeIntroPageProps {
  params: Promise<{ modeId: string }>;
}

export default function ModeIntroPage({ params }: ModeIntroPageProps) {
  const { modeId } = use(params);
  const mode = MODE_REGISTRY[modeId];

  if (!mode) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Mode Not Found</h1>
          <p className="mt-2 text-slate-500">This mode does not exist or has been retired.</p>
          <Link href="/modes" className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white">
            Return to Gallery
          </Link>
        </div>
      </div>
    );
  }

  // Mock AI Personalization for now (Phase 6.5 will make this dynamic)
  const mockAI = {
    heroTitle: `Galactic ${mode.baseTitle}`,
    introCopy: "Commander, the warp drive is failing and the AI core is corrupted. You have limited time to establish a sequence link. Fix the array before the hull breaches!",
    rewardName: "Star Crystals",
  };

  return (
    <div className="min-h-screen w-full flex flex-col p-6 text-slate-900 transition-colors duration-1000 bg-white">
      {/* Subtle Background Decor */}
      <div className={cn("absolute inset-0 z-0 bg-gradient-to-br from-slate-50 to-white opacity-[0.03] mix-blend-multiply", mode.baseSkin.primaryColorClass)} />
      
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-start justify-center flex-1">
        
        <Link href="/modes" className="mb-12 inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors">
          <ArrowLeft className="size-4" />
          Back to Gallery
        </Link>
        
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 shadow-sm">
          {mode.category} Mode
        </div>

        <h1 className="mb-6 text-5xl md:text-7xl font-black leading-tight tracking-tighter text-slate-900">
          {mockAI.heroTitle}
        </h1>

        <div className="mb-10 rounded-2xl border border-slate-100 bg-slate-50/80 p-6 md:p-8 max-w-2xl shadow-sm">
          <p className="text-lg md:text-xl font-medium leading-relaxed text-slate-600">
            "{mockAI.introCopy}"
          </p>
        </div>

        <div className="flex w-full flex-col gap-6 md:flex-row md:items-center">
          <Link 
            href={`/modes/${mode.id}/play?missionId=mock-mission-123`}
            className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-slate-900 px-10 py-5 text-lg font-bold text-white transition-all hover:scale-[0.98] hover:shadow-xl hover:shadow-slate-900/10 hover:bg-slate-800"
          >
            Start Encounter
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
          
          <div className="text-sm font-semibold text-slate-600">
            <span className="block mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Potential Reward</span>
            {mockAI.rewardName} (+150 XP)
          </div>
        </div>
      </div>
    </div>
  );
}
