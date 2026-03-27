"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OnboardingQuestionStep } from "./onboarding-question-step";
import { OnboardingResult } from "./onboarding-result";
import { ONBOARDING_QUESTIONS } from "@/data/onboarding-questions";
import { getRecommendedMode, getReasonForMode } from "@/lib/recommend-mode";
import type { LearnerProfile as OnboardingProfile } from "@/types/onboarding";
import type { LearningModeId } from "@/types/onboarding";

const STORAGE_KEY = "playbook-onboarding-profile";

function loadProfile(): Partial<OnboardingProfile> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProfile(profile: Partial<OnboardingProfile>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function OnboardingFlow() {
  const router = useRouter();
  const [profile, setProfile] = useState<Partial<OnboardingProfile>>({});
  const [step, setStep] = useState(0);
  const [recommendation, setRecommendation] = useState<ReturnType<typeof getRecommendedMode> | null>(null);

  const totalSteps = ONBOARDING_QUESTIONS.length;
  const currentQuestion = ONBOARDING_QUESTIONS[step];
  const isLastStep = step === totalSteps - 1;
  const showResult = step >= totalSteps;

  // 恢复本地保存的状态
  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const handleSelect = useCallback((value: string) => {
    if (!currentQuestion) return;
    const next = { ...profile, [currentQuestion.field]: value };
    setProfile(next);
    saveProfile(next);
  }, [profile, currentQuestion]);

  const handleNext = useCallback(() => {
    if (isLastStep) {
      const rec = getRecommendedMode(profile);
      setRecommendation(rec);
      setStep(totalSteps);
    } else {
      setStep((s) => s + 1);
    }
  }, [isLastStep, profile, totalSteps]);

  const handleBack = useCallback(() => {
    setStep((s) => Math.max(0, s - 1));
  }, []);

  const handleStartMode = useCallback((modeId: LearningModeId) => {
    // TODO: 埋点 + 接入后端，可传入 modeId 用于 A/B 或个性化
    router.push("/upload");
  }, [router]);

  const handleSwitchMode = useCallback((modeId: LearningModeId) => {
    const reason = getReasonForMode(profile, modeId);
    setRecommendation({ modeId, reason, matchedTags: ["manual_switch"] });
  }, [profile]);

  const selectedValue = currentQuestion ? profile[currentQuestion.field] : undefined;
  const canProceed = selectedValue != null;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      {/* 进度条 */}
      {!showResult && (
        <div className="mb-12">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>问题 {step + 1} / {totalSteps}</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-slate-900 transition-all duration-300"
              style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {showResult && recommendation ? (
          <OnboardingResult
            key="result"
            modeId={recommendation.modeId}
            reason={recommendation.reason}
            profile={profile}
            onStartMode={handleStartMode}
            onSwitchMode={handleSwitchMode}
          />
        ) : currentQuestion ? (
          <div key={currentQuestion.id}>
            <OnboardingQuestionStep
              question={currentQuestion}
              selectedValue={selectedValue}
              onSelect={handleSelect}
            />

            <div className="mt-12 flex items-center justify-between">
              <Button
                variant="ghost"
                className="text-slate-400 hover:text-slate-900"
                onClick={handleBack}
                disabled={step === 0}
              >
                <ArrowLeft className="mr-2 size-4" />
                上一步
              </Button>
              <Button
                onClick={handleNext}
                disabled={!canProceed}
                className="rounded-xl bg-slate-900 px-6 text-white hover:bg-slate-800 disabled:opacity-50 shadow-sm transition-all"
              >
                {isLastStep ? "查看推荐" : "下一步"}
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
