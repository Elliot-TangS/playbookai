"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部品牌区 */}
      <header className="border-b border-slate-200/50 bg-slate-50/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-slate-900 hover:text-slate-900/90"
          >
            PlaybookAI
          </Link>
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="size-3.5" />
            学习模式推荐
          </span>
        </div>
      </header>

      {/* 主内容 */}
      <main className="pb-20">
        <div className="mx-auto max-w-2xl px-4 pt-12 text-center sm:px-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            找到适合你的学习方式
          </h1>
          <p className="mt-3 text-base text-slate-500">
            回答几个问题，我们会为你推荐最匹配的学习模式
          </p>
        </div>

        <OnboardingFlow />
      </main>
    </div>
  );
}
