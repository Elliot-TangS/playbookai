"use client";

import { World } from "@/types/learning";

interface MasteryHeatmapProps {
  world: World;
  compact?: boolean;
}

function getBarColor(score: number) {
  if (score >= 75) return "bg-emerald-400/70";
  if (score >= 60) return "bg-white/40";
  if (score >= 45) return "bg-amber-400/60";
  return "bg-rose-400/60";
}

export function MasteryHeatmap({ world, compact = false }: MasteryHeatmapProps) {
  return (
    <div className="space-y-4">
      {world.zones.map((zone) => {
        const items = world.masteryStates.filter((s) => s.zoneId === zone.id);

        return (
          <div key={zone.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{zone.title}</p>
              <p className="text-xs text-muted-foreground">{zone.state}</p>
            </div>

            <div className="divide-y divide-border rounded-2xl border border-border bg-card">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white">{item.concept}</p>
                    {!compact && item.weakSignals.length > 0 ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.weakSignals[0]}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
                      <div
                        className={`h-full rounded-full ${getBarColor(item.score)}`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                    <p className="w-8 text-right text-sm tabular-nums text-muted-foreground">
                      {item.score}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
