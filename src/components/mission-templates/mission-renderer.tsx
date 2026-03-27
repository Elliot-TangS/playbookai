"use client";

import { MultipleChoiceMission } from "./multiple-choice-mission";
import { TrueFalseMission } from "./true-false-mission";
import { SequenceOrderMission } from "./sequence-order-mission";
import { ErrorDetectionMission } from "./error-detection-mission";
import { ConfidenceCheckMission } from "./confidence-check-mission";
import { ClassificationSortMission } from "./classification-sort-mission";
import { CaseDetectiveMission } from "./case-detective-mission";
import { BossMixedMission } from "./boss-mixed-mission";
import type { MissionChallenge, MissionOutcome } from "@/types/mission-content";

interface MissionRendererProps {
  challenge: MissionChallenge;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

/**
 * Template-driven dispatcher.
 * Receives a discriminated union `MissionChallenge` and renders
 * the correct interactive component for each template type.
 */
export function MissionRenderer({ challenge, xpReward, onComplete }: MissionRendererProps) {
  switch (challenge.type) {
    case "multiple_choice":
      return <MultipleChoiceMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "true_false":
      return <TrueFalseMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "sequence_order":
      return <SequenceOrderMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "error_detection":
      return <ErrorDetectionMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "confidence_check":
      return <ConfidenceCheckMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "classification_sort":
      return <ClassificationSortMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "case_detective":
      return <CaseDetectiveMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "boss_mixed":
      return <BossMixedMission content={challenge} xpReward={xpReward} onComplete={onComplete} />;

    case "repair_mini":
    case "short_answer":
      return (
        <div className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.03] p-8 text-center">
          <p className="text-sm font-medium text-amber-400">Template &quot;{challenge.type}&quot; coming soon</p>
          <p className="mt-2 text-xs text-slate-900/40">This interactive format is not yet implemented.</p>
          <button
            type="button"
            onClick={() => onComplete({ passed: true, perfect: false, score: 0, total: 0, xpEarned: Math.round(xpReward * 0.5), masteryDelta: 0, missedItemIds: [] })}
            className="mt-4 rounded-lg bg-white px-4 py-2 text-sm text-black hover:bg-slate-100"
          >
            Skip for now
          </button>
        </div>
      );

    default: {
      const _exhaustive: never = challenge;
      return <p className="text-sm text-red-400">Unknown template type</p>;
    }
  }
}
