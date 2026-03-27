import type { ModeDefinition } from "@/types/mode-system";

export const MODE_REGISTRY: Record<string, ModeDefinition> = {
  treasure_hunt: {
    id: "treasure_hunt",
    baseTitle: "Treasure Hunt",
    baseSubtitle: "Crack the clues, unlock the vault.",
    category: "fun",
    suitableFor: ["Exploration", "Review", "Spaced Repetition"],
    compatibleTemplates: ["multiple_choice", "sequence_order", "case_detective"],
    baseSkin: {
      backgroundClass: "bg-amber-50",
      primaryColorClass: "bg-amber-500",
      accentColorClass: "text-amber-600",
      customAssets: {
        icon: "gem",
        backdrop: "map",
      },
    },
  },
  tower_climb: {
    id: "tower_climb",
    baseTitle: "Tower Climb",
    baseSubtitle: "How high can you ascend?",
    category: "fun",
    suitableFor: ["Progressive Difficulty", "Mastery Testing", "Streak Building"],
    compatibleTemplates: ["multiple_choice", "true_false", "classification_sort", "sequence_order"],
    baseSkin: {
      backgroundClass: "bg-slate-900",
      primaryColorClass: "bg-indigo-600",
      accentColorClass: "text-indigo-400",
      customAssets: {
        icon: "mountain",
        backdrop: "monolith",
      },
    },
  },
  accuracy_mode: {
    id: "accuracy_mode",
    baseTitle: "Sudden Death",
    baseSubtitle: "One mistake and it's over.",
    category: "core",
    suitableFor: ["High-stakes Testing", "Exam Prep", "Rote Memorization"],
    compatibleTemplates: ["multiple_choice", "true_false"],
    baseSkin: {
      backgroundClass: "bg-slate-950",
      primaryColorClass: "bg-rose-600",
      accentColorClass: "text-rose-500",
      customAssets: {
        icon: "skull",
        backdrop: "laser",
      },
    },
  },
  confidence_mode: {
    id: "confidence_mode",
    baseTitle: "Confidence Wager",
    baseSubtitle: "Bet on what you know.",
    category: "core",
    suitableFor: ["Meta-cognition", "Identifying Blind Spots"],
    compatibleTemplates: ["confidence_check"],
    baseSkin: {
      backgroundClass: "bg-emerald-50",
      primaryColorClass: "bg-emerald-600",
      accentColorClass: "text-emerald-700",
      customAssets: {
        icon: "coins",
        backdrop: "trading_floor",
      },
    },
  },
  lab_escape: {
    id: "lab_escape",
    baseTitle: "Protocol Escape",
    baseSubtitle: "You have 3 minutes. Survive.",
    category: "fun",
    suitableFor: ["Speed Drills", "Instinct Training"],
    compatibleTemplates: ["multiple_choice", "classification_sort"],
    baseSkin: {
      backgroundClass: "bg-zinc-900",
      primaryColorClass: "bg-cyan-500",
      accentColorClass: "text-cyan-400",
      customAssets: {
        icon: "flask",
        backdrop: "emergency_lights",
      },
    },
  },
};

export const getAllModes = () => Object.values(MODE_REGISTRY);

export const getCoreModes = () => getAllModes().filter((m) => m.category === "core");
export const getFunModes = () => getAllModes().filter((m) => m.category === "fun");
