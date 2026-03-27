import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { MainNav } from "@/components/main-nav";
import { Button } from "@/components/ui/button";
import {
  currentWorld,
  getActiveNode,
  getNextUnlockPrediction,
  getOpenRepairNodes,
} from "@/data/mock-data";

export default function DashboardPage() {
  const world = currentWorld;
  const activeNode = getActiveNode(world) ?? Object.values(world.nodes)[0];
  const repairNodes = getOpenRepairNodes(world);
  const nextUnlock = getNextUnlockPrediction();

  return (
    <div className="min-h-screen bg-white">
      <MainNav active="dashboard" />

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-12">
        {/* Hero: one world, one CTA */}
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-slate-500">Current world</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              {world.title}
            </h1>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-slate-500">
            {world.coachNarrative.summary}
          </p>

          <Button asChild size="lg" className="h-11 rounded-xl px-6">
            <Link href={`/world/${world.id}/mission/${activeNode.id}`}>
              Continue: {activeNode.title}
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </section>

        {/* Key stats */}
        <section className="grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
          <div className="bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Mastery</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900">{world.globalMastery}%</p>
          </div>
          <div className="bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Streak</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900">{world.streakDays} days</p>
          </div>
          <div className="bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Level</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900">{world.playerLevel}</p>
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

        {/* Daily quests */}
        <section className="space-y-3">
          <p className="text-sm font-medium text-slate-500">Today&apos;s focus</p>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {world.dailyQuests.map((quest) => (
              <div key={quest.id} className="flex items-center justify-between gap-4 p-4 transition-colors duration-150 hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-900">{quest.title}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{quest.directive}</p>
                </div>
                <p className="shrink-0 text-sm font-medium tabular-nums text-slate-400">
                  {quest.progress}/{quest.goal}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Repair branches */}
        {repairNodes.length > 0 ? (
          <section className="space-y-3">
            <p className="text-sm font-medium text-slate-500">Open repairs</p>
            <div className="space-y-2">
              {repairNodes.map((node) => (
                <Link
                  key={node.id}
                  href={`/world/${world.id}/mission/${node.id}`}
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{node.title}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{node.subtitle}</p>
                  </div>
                  <ArrowRight className="size-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-slate-600" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* World map link */}
        <section className="text-center">
          <Button
            asChild
            variant="ghost"
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            <Link href={`/world/${world.id}`}>Open full world map</Link>
          </Button>
        </section>
      </main>
    </div>
  );
}

