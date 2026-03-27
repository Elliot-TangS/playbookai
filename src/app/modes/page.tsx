"use client";

import Link from "next/link";
import { MainNav } from "@/components/main-nav";
import { getCoreModes, getFunModes, MODE_REGISTRY } from "@/data/mode-registry";
import { Sparkles, Gem, Skull, Coins, Mountain, FlaskConical, Target, Zap, Wrench, Crown, Eye, Crosshair, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ModeDefinition } from "@/types/mode-system";

const iconMap: Record<string, React.ElementType> = {
  gem: Gem,
  mountain: Mountain,
  skull: Skull,
  coins: Coins,
  flask: FlaskConical,
  target: Target,
  zap: Zap,
  wrench: Wrench,
  crown: Crown,
  eye: Eye,
  crosshair: Crosshair,
};

function ModeCard({ mode }: { mode: ModeDefinition }) {
  const Icon = iconMap[mode.baseSkin.customAssets?.icon || "gem"] || Sparkles;

  return (
    <Link 
      href={`/modes/${mode.id}/intro`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex size-11 items-center justify-center rounded-xl bg-slate-50 transition-colors duration-200 group-hover:bg-slate-100">
          <Icon className="size-5 text-slate-600" />
        </div>
        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          {mode.category}
        </span>
      </div>

      <div className="mt-8 space-y-1.5">
        <h3 className="text-lg font-semibold tracking-tight text-slate-900">
          {mode.baseTitle}
        </h3>
        <p className="text-sm leading-relaxed text-slate-500">
          {mode.baseSubtitle}
        </p>
      </div>
    </Link>
  );
}

export default function ModeGalleryPage() {
  const coreModes = getCoreModes();
  const funModes = getFunModes();
  const recommendedMode = MODE_REGISTRY["treasure_hunt"];

  return (
    <div className="min-h-screen bg-white">
      <MainNav active="modes" showStatusBar={true} />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12 pb-24">
        
        {/* Header */}
        <div className="space-y-1.5">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Mode Gallery
          </h1>
          <p className="text-base text-slate-500">
            Choose your learning experience. Same knowledge, different vibes.
          </p>
        </div>

        {/* AI Recommended Section */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
          <div className="grid gap-8 p-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                <Sparkles className="size-3 text-slate-400" />
                AI Recommended
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
                  Galactic Repair
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-slate-500">
                  We noticed you love Sci-Fi. Fix the ship&apos;s warp drive by solving core equations.
                </p>
              </div>
              <Link 
                href={`/modes/${recommendedMode.id}/intro`}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-slate-800 hover:shadow-md"
              >
                Start Mission
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="hidden md:block">
              <div className="flex size-32 items-center justify-center rounded-2xl bg-white shadow-sm">
                <Gem className="size-16 text-slate-200" />
              </div>
            </div>
          </div>
        </section>

        {/* Fun Modes */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">The Arcade</h2>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">High Energy</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {funModes.map(mode => <ModeCard key={mode.id} mode={mode} />)}
          </div>
        </section>

        {/* Core Modes */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Core Training</h2>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Focused Study</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coreModes.map(mode => <ModeCard key={mode.id} mode={mode} />)}
          </div>
        </section>

      </main>
    </div>
  );
}

