import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { MainNav } from "@/components/main-nav";
import { Button } from "@/components/ui/button";
import { currentWorld } from "@/data/mock-data";

export default function MistakesPage() {
  const mistakes = currentWorld.mistakeRecords;
  const openMistakes = mistakes.filter((m) => !m.isResolved);
  const clusters = Array.from(new Set(openMistakes.map((m) => m.rootCauseCluster)));

  const priorityCluster = clusters[0];
  const priorityMistakes = openMistakes.filter(
    (m) => m.rootCauseCluster === priorityCluster,
  );
  const priorityPlan = currentWorld.repairPlans.find(
    (p) => p.rootCauseCluster === priorityCluster,
  );

  const otherClusters = clusters.slice(1);

  return (
    <div className="min-h-screen bg-white">
      <MainNav active="mistakes" />

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-12">
        {/* Header */}
        <div className="space-y-1.5">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Repair Lab</h1>
          <p className="text-sm font-medium text-slate-500">
            {openMistakes.length} open mistake{openMistakes.length !== 1 ? "s" : ""} across {clusters.length} cluster{clusters.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Priority cluster */}
        {priorityCluster ? (
          <section className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-amber-600">Priority repair</p>
              <h2 className="text-xl font-semibold text-slate-900">{priorityCluster}</h2>
              {priorityPlan ? (
                <p className="text-sm text-slate-500">{priorityPlan.title}</p>
              ) : null}
            </div>

            {/* Mistake signals */}
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {priorityMistakes.map((m) => (
                <div key={m.id} className="p-4">
                  <p className="text-sm font-medium text-slate-900">{m.selectedAnswer}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Severity: <span className="text-amber-600">{m.severity}</span>
                  </p>
                </div>
              ))}
            </div>

            {/* Relearn path */}
            {priorityPlan ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-500">Relearn path</p>
                <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {priorityPlan.steps.map((step, i) => (
                    <div key={step} className="flex gap-4 p-4">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-600">
                        {i + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-slate-700">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Primary CTA */}
            {priorityPlan ? (
              <Button asChild className="h-11 rounded-xl px-6">
                <Link href={`/world/${currentWorld.id}/mission/${priorityPlan.repairNodeId}`}>
                  Start repair mission
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            ) : null}
          </section>
        ) : null}

        {/* Other clusters */}
        {otherClusters.length > 0 ? (
          <section className="space-y-3">
            <p className="text-sm font-medium text-slate-500">Other clusters</p>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {otherClusters.map((cluster) => {
                const count = openMistakes.filter((m) => m.rootCauseCluster === cluster).length;
                const plan = currentWorld.repairPlans.find((p) => p.rootCauseCluster === cluster);

                return (
                  <div key={cluster} className="flex items-center justify-between gap-4 p-4 transition-colors duration-150 hover:bg-slate-50">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{cluster}</p>
                      <p className="mt-0.5 text-sm text-slate-500">{count} open</p>
                    </div>
                    {plan ? (
                      <Link
                        href={`/world/${currentWorld.id}/mission/${plan.repairNodeId}`}
                        className="group flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors duration-200 hover:text-slate-900"
                      >
                        Repair
                        <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Coach hint */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500 mb-2">Coach insight</p>
          <p className="text-sm leading-relaxed text-slate-700">
            {currentWorld.coachNarrative.recommendedReason}
          </p>
        </section>
      </main>
    </div>
  );
}
