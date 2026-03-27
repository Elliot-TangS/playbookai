"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { MasteryHeatmap } from "@/components/mastery-heatmap";
import { MainNav } from "@/components/main-nav";
import {
  currentWorld,
  getNextUnlockPrediction,
  getWeakZones,
} from "@/data/mock-data";

export default function ProgressPage() {
  const world = currentWorld;
  const nodes = Object.values(world.nodes);
  const completedCount = nodes.filter((n) => n.state === "completed").length;
  const totalCount = nodes.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);
  const weakZones = getWeakZones(world);
  const nextUnlock = getNextUnlockPrediction();
  const highRiskReviews = world.reviewLoops.filter((l) => l.risk === "high");
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      <MainNav active="progress" />

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-12">
        {/* Header */}
        <div className="space-y-1.5">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Progress</h1>
          <p className="text-sm font-medium text-slate-500">
            {progressPercent}% complete · {completedCount} of {totalCount} nodes cleared
          </p>
        </div>

        {/* Primary focus: mastery + weakest zone */}
        <section className="grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
          <div className="bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Global mastery</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900">{world.globalMastery}%</p>
          </div>
          <div className="bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Weakest zone</p>
            <p className="mt-1.5 text-lg font-semibold text-slate-900 leading-tight">
              {weakZones[0]?.zone.title ?? "None"}
            </p>
          </div>
          <div className="bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Streak</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900">{world.streakDays} days</p>
          </div>
        </section>

        {/* Next unlock */}
        <section className="space-y-3">
          <p className="text-sm font-medium text-slate-500">Next unlock</p>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-[15px] font-medium text-slate-900">{nextUnlock.label}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {nextUnlock.condition}
            </p>
          </div>
        </section>

        {/* Review risk — only if present */}
        {highRiskReviews.length > 0 ? (
          <section className="space-y-3">
            <p className="text-sm font-medium text-amber-600">Review risk</p>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {highRiskReviews.map((loop) => (
                <div key={loop.id} className="p-4">
                  <p className="text-sm font-medium text-slate-900">
                    {world.nodes[loop.reviewNodeId].title}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{loop.reason}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Progressive disclosure */}
        <button
          type="button"
          onClick={() => setShowMore(!showMore)}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors duration-200 hover:text-slate-900"
        >
          {showMore ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          {showMore ? "Hide details" : "Show mastery breakdown & weak concepts"}
        </button>

        {showMore ? (
          <div className="space-y-8 pb-8">
            <section className="space-y-3">
              <p className="text-sm font-medium text-slate-500">Mastery by zone</p>
              <MasteryHeatmap world={world} />
            </section>

            <section className="space-y-3">
              <p className="text-sm font-medium text-slate-500">Weak concepts</p>
              <div className="flex flex-wrap gap-2">
                {world.weakestConcepts.map((concept) => (
                  <span
                    key={concept}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600"
                  >
                    {concept}
                  </span>
                ))}
              </div>
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
