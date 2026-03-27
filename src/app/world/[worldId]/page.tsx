"use client";

import { useRouter } from "next/navigation";
import { use, useState, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { FrameworkGraph } from "@/components/framework-graph";
import { MainNav } from "@/components/main-nav";
import { RecommendedRoutePanel } from "@/components/recommended-route-panel";
import { getWorld } from "@/store/world-store";
import type { World } from "@/types/learning";

interface WorldMapPageProps {
  params: Promise<{ worldId: string }>;
}

export default function WorldMapPage({ params }: WorldMapPageProps) {
  const { worldId } = use(params);
  const router = useRouter();
  const [showDetails, setShowDetails] = useState(false);
  const [world, setWorld] = useState<World | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const w = getWorld(worldId);
    setWorld(w); // eslint-disable-line react-hooks/set-state-in-effect -- hydration from sessionStorage
    setLoading(false);
  }, [worldId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <MainNav active="map" />
        <main className="mx-auto flex w-full max-w-6xl items-center justify-center px-6 py-20">
          <p className="text-sm text-slate-500">Loading...</p>
        </main>
      </div>
    );
  }

  if (!world) {
    return (
      <div className="min-h-screen bg-slate-50">
        <MainNav active="map" />
        <main className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-4 px-6 py-20">
          <p className="text-lg text-slate-900">World not found</p>
          <p className="text-sm text-slate-500">This world may have expired. Create a new one from the upload page.</p>
          <button
            type="button"
            onClick={() => router.push("/upload")}
            className="mt-4 rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-black hover:bg-slate-100"
          >
            Create a new world
          </button>
        </main>
      </div>
    );
  }

  const handleNodeClick = (nodeId: string) => {
    router.push(`/world/${worldId}/mission/${nodeId}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <MainNav active="map" />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Learning framework</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              {world.title}
            </h1>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <span>{world.globalMastery}% mastery</span>
            <span>{Object.keys(world.nodes).length} nodes</span>
          </div>
        </div>

        <FrameworkGraph world={world} onNodeClick={handleNodeClick} />

        <section className="space-y-3">
          <p className="text-sm text-slate-500">Recommended path</p>
          <RecommendedRoutePanel world={world} compact />
        </section>

        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
        >
          {showDetails ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          {showDetails ? "Hide details" : "Show coach insights & zone details"}
        </button>

        {showDetails ? (
          <div className="grid gap-6 pb-8 lg:grid-cols-2">
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-500">AI Coach</p>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm leading-relaxed text-slate-700">
                  {world.coachNarrative.summary}
                </p>
                <p className="mt-3 text-sm text-amber-600">
                  {world.coachNarrative.riskWarning}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-500">Zones</p>
              <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {world.zones.map((zone) => (
                  <div key={zone.id} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{zone.title}</p>
                      <p className="mt-0.5 text-sm text-slate-500">{zone.description}</p>
                    </div>
                    <p className="shrink-0 text-sm text-slate-500">{zone.state}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
