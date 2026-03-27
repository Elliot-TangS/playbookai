"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { World } from "@/types/learning";

interface RecommendedRoutePanelProps {
  world: World;
  compact?: boolean;
}

export function RecommendedRoutePanel({ world, compact = false }: RecommendedRoutePanelProps) {
  const routeNodes = world.recommendedRouteNodeIds
    .map((id) => world.nodes[id])
    .filter(Boolean);

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-card">
      {routeNodes.map((node) => {
        const isCurrent = node.id === world.currentNodeId;

        return (
          <Link
            key={node.id}
            href={`/world/${world.id}/mission/${node.id}`}
            className={cn(
              "group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-slate-50",
              isCurrent && "bg-indigo-50/50",
            )}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-slate-900">{node.title}</p>
                {isCurrent ? (
                  <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-indigo-700">
                    current
                  </span>
                ) : null}
              </div>
              {!compact ? (
                <p className="mt-0.5 text-sm text-muted-foreground">{node.summary}</p>
              ) : (
                <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                  {node.kind} · {node.estimatedMinutes} min
                </p>
              )}
            </div>

            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900" />
          </Link>
        );
      })}
    </div>
  );
}
