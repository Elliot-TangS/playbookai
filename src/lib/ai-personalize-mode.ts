import type { AIPersonalization, ModeDefinition } from "@/types/mode-system";

export interface UserProfile {
  interests: string[];        // e.g., ["Basketball", "Sci-Fi", "Startups"]
  learningStyle: string;      // e.g., "Encouraging", "Tough Love", "Analytical"
  timePreference: string;     // e.g., "Short burst", "Deep focus"
}

export interface LearningObjective {
  topic: string;             // e.g., "React Hooks Strategy"
  weaknessAreas: string[];   // e.g., "useEffect dependencies"
}

/**
 * Generates the system prompt to feed into an LLM (like GPT-4) to generate 
 * the dynamic narrative wrapper for a specific game mode.
 */
export function buildModePersonalizationPrompt(
  profile: UserProfile,
  objective: LearningObjective,
  mode: ModeDefinition
): string {
  return `
You are the Game Master AI for an interactive learning platform.
Your job is to generate a personalized thematic "Skin" for a learning session.

--- CONTEXT ---
User Interests: ${profile.interests.join(", ")}
User Preferred Tone: ${profile.learningStyle}
Learning Topic: ${objective.topic}
Areas to Improve: ${objective.weaknessAreas.join(", ")}

--- GAME MODE SELECTED: ${mode.baseTitle} ---
Mode Vibe: ${mode.baseSubtitle}
Mode Category: ${mode.category}

--- INSTRUCTIONS ---
Map the user's interests onto the selected Game Mode to create an immersive micro-narrative. The user will be answering questions about "${objective.topic}", but it should FEEL like they are playing a game based on their interests.

For example, if the mode is "Treasure Hunt" and the user loves "Basketball":
- heroTitle could be "The Championship Ring"
- introCopy could be "Coach has hidden the playbook. Solve these drills to find it."
- rewardName could be "Gold Medals"

If the mode is "Lab Escape" and the user loves "Sci-Fi":
- heroTitle could be "Airlock Breach"
- introCopy could be "The hull is compromised! Fix the array before oxygen depletes!"
- rewardName could be "Oxygen Tanks"

--- OUTPUT FORMAT ---
Return ONLY a strictly valid JSON object conforming to the following structure:
{
  "thematicText": {
    "heroTitle": "Short, punchy title (max 5 words)",
    "introCopy": "Immersive 2-3 sentence introduction setting the stakes",
    "successLore": "What happens when they win?",
    "failLore": "What happens when they fail?"
  },
  "rewardName": "Plural name of the thematic currency/item"
}
`;
}

/**
 * A mock response generator for immediate UI testing without an LLM call.
 * In production, you would pass the output of `buildModePersonalizationPrompt` to your LLM.
 */
export function getMockPersonalization(
  modeId: string, 
  topic: string, 
  interest: string
): AIPersonalization {
  
  if (modeId === "treasure_hunt" && interest === "Sci-Fi") {
    return {
      thematicText: {
        heroTitle: "Galactic Artifact",
        introCopy: `Explore the ruined space station to uncover the lost archives of ${topic}.`,
        successLore: "You decrypted the archives. The galaxy's knowledge is yours.",
        failLore: "The station's defense grid activated. You had to retreat empty-handed.",
      },
      rewardName: "Star Crystals",
    };
  }

  if (modeId === "tower_climb" && interest === "Business") {
    return {
      thematicText: {
        heroTitle: "Corporate Ladder",
        introCopy: `Master ${topic} to climb the floors of the Megacorp skyscraper.`,
        successLore: "Promotion secured! Welcome to the executive suite.",
        failLore: "Security escorted you out. Time to rebuild your portfolio.",
      },
      rewardName: "Stock Options",
    };
  }

  // Fallback generic
  return {
    thematicText: {
      heroTitle: `${interest} Challenge`,
      introCopy: `Welcome to the ${interest} arena. Your mastery of ${topic} will be tested here.`,
      successLore: "Flawless victory! You are a master.",
      failLore: "You were defeated. Dust yourself off and try again.",
    },
    rewardName: "Trophies",
  };
}
