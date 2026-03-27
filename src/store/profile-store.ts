"use client";

import { toLearnerProfileForAI } from "@/lib/profile-to-ai";
import type { LearnerProfile } from "@/types/onboarding";
import type { LearnerProfileForAI } from "@/types/ai-api";

/** 与 onboarding-flow 使用同一 key，确保数据一致 */
const STORAGE_KEY = "playbook-onboarding-profile";

function readRaw(): Partial<LearnerProfile> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeRaw(profile: Partial<LearnerProfile>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

/**
 * 保存 onboarding 采集的原始 profile
 * 与 onboarding-flow 的 saveProfile 保持一致，可复用同一 key
 */
export function saveProfile(profile: Partial<LearnerProfile>) {
  writeRaw(profile);
}

/**
 * 读取原始 profile
 */
export function loadProfile(): Partial<LearnerProfile> {
  return readRaw();
}

/**
 * 获取用于 AI API 的完整 profile
 * 若未完成 onboarding，返回带默认值的 profile
 */
export function getProfileForAI(): LearnerProfileForAI {
  const raw = readRaw();
  return toLearnerProfileForAI(raw);
}

/**
 * 检查是否已完成 onboarding（至少回答了关键问题）
 */
export function hasCompletedOnboarding(): boolean {
  const raw = readRaw();
  return (
    raw.learningGoal != null &&
    raw.currentLevel != null &&
    raw.motivationType != null &&
    raw.interestTag != null &&
    raw.timePreference != null
  );
}
