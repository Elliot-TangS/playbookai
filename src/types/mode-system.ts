import type { MissionNode } from "./learning";

export type ModeId = 
  | 'treasure_hunt' 
  | 'tower_climb' 
  | 'accuracy_mode' 
  | 'confidence_mode' 
  | 'lab_escape';

export interface ModeSkin {
  backgroundClass: string;
  primaryColorClass: string;
  accentColorClass: string;
  fontFamily?: string;
  musicTrackId?: string;
  customAssets?: {
    icon: string;        // e.g., "Sword", "Chest", "Microscope"
    backdrop: string;    // e.g., "Dungeon", "Laboratory", "Skyscraper"
  };
}

export interface AIPersonalization {
  thematicText: {
    heroTitle: string;        // e.g., "The Champion's Chalice"
    introCopy: string;        // e.g., "The buzzer sounds. You have 3 minutes to secure the title."
    successLore: string;      // e.g., "The crowd goes wild!"
    failLore: string;         // e.g., "Turnover! Hit the bench and review the playbook."
  };
  rewardName: string;         // e.g., "Gold Medals", "Star Crystals"
}

export interface ModeDefinition {
  id: ModeId;
  baseTitle: string;
  baseSubtitle: string;
  category: "core" | "fun";
  suitableFor: string[];
  compatibleTemplates: string[];
  baseSkin: ModeSkin;
}

export interface ActiveModeSession {
  mode: ModeDefinition;
  personalization?: AIPersonalization;
  missionData: MissionNode; 
}
