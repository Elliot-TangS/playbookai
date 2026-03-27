"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { MODE_REGISTRY } from "@/data/mode-registry";
import { ModeWrapper } from "@/components/mode-wrapper";
import { MissionRenderer } from "@/components/mission-templates/mission-renderer";
import type { ActiveModeSession, AIPersonalization } from "@/types/mode-system";
import type { MissionNode } from "@/types/learning";
import type { MissionOutcome } from "@/types/mission-content";
import Confetti from "react-confetti";
import { ArrowLeft, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface ModePlayPageProps {
  params: Promise<{ modeId: string }>;
  searchParams: Promise<{ missionId?: string }>;
}

export default function ModePlayPage({ params, searchParams }: ModePlayPageProps) {
  const { modeId } = use(params);
  const router = useRouter();
  const [outcome, setOutcome] = useState<MissionOutcome | null>(null);

  const mode = MODE_REGISTRY[modeId];

  if (!mode) return <div className="p-10 text-center">Mode not found</div>;

  // Mock Mission Data
  const mockMission = {
    id: "mock-123",
    title: "Core Mechanics",
    kind: "mission",
    state: "active",
    challenge: {
      type: "multiple_choice",
      prompt: "What is the primary function of the Warp Core?",
      options: [
        "To generate power for the shields.",
        "To create a stable subspace bubble for faster-than-light travel.",
        "To synthesize food and water.",
        "To cool the main thrusters.",
      ],
      correctIndex: 1,
      explanation: "The Warp Core annihilates matter and antimatter to bend subspace, allowing the ship to travel faster than light.",
      wrongReason: "This option describes a secondary or incorrect system function, not the primary engine mechanics.",
    },
    xpReward: 150,
  } as MissionNode;

  // Mock AI Personalization Data
  const mockPersonalization: AIPersonalization = {
    thematicText: {
      heroTitle: `Galactic ${mode.baseTitle}`,
      introCopy: "Analyze the damage report and identify the correct function to restore the system.",
      successLore: "Warp bubble stabilized! The fleet is safe.",
      failLore: "Containment field failure! The core is destabilizing. Try again immediately.",
    },
    rewardName: "Star Crystals",
  };

  const session: ActiveModeSession = {
    mode,
    missionData: mockMission,
    personalization: mockPersonalization,
  };

  const handleComplete = (result: MissionOutcome) => {
    setOutcome(result);
  };

  // If the user has finished the mode session, show the customized Mode results
  if (outcome) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-50 transition-colors duration-1000">
         <div className={cn("absolute inset-0 z-0 bg-gradient-to-br from-slate-100 to-white opacity-[0.03] mix-blend-multiply", mode.baseSkin.primaryColorClass)} />

        {outcome.passed && <Confetti recycle={false} numberOfPieces={250} colors={['#10b981', '#34d399', '#6ee7b7']} gravity={0.1} />}

        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center justify-center text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 shadow-sm">
            {outcome.passed ? "Encounter Cleared" : "Encounter Failed"}
          </div>

          <h1 className="mb-6 text-5xl md:text-7xl font-black leading-tight tracking-tighter text-slate-900 drop-shadow-sm">
            {outcome.passed ? "Victory" : "Defeat"}
          </h1>

          <div className="mb-10 rounded-[2.5rem] border border-slate-200/60 bg-white p-6 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] w-full text-center">
            <p className="text-xl md:text-2xl font-bold leading-relaxed text-slate-700">
              "{outcome.passed ? mockPersonalization.thematicText.successLore : mockPersonalization.thematicText.failLore}"
            </p>
            {outcome.passed && (
              <div className="mt-8 pt-6 border-t border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Rewards Earned</p>
                <p className="text-4xl font-black tracking-tight text-amber-500">
                  +{outcome.xpEarned} {mockPersonalization.rewardName}
                </p>
              </div>
            )}
          </div>

          <div className="flex w-full flex-col gap-4 sm:flex-row justify-center">
            {!outcome.passed && (
              <button
                type="button"
                onClick={() => setOutcome(null)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-8 py-4 text-base font-bold text-white transition-all hover:bg-slate-800 hover:shadow-xl hover:scale-[0.98]"
              >
                <RefreshCcw className="size-5" />
                Try Again
              </button>
            )}
            <Link 
              href="/modes"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-8 py-4 text-base font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowLeft className="size-5" />
              Return to Gallery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ModeWrapper session={session}>
      <MissionRenderer
        challenge={mockMission.challenge!}
        xpReward={mockMission.xpReward}
        onComplete={handleComplete}
      />
    </ModeWrapper>
  );
}
