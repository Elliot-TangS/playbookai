"use client";

import Link from "next/link";
import { Flame, Map, Star, Target, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { getWorld, listWorlds } from "@/store/world-store";
import { usePathname } from "next/navigation";
import type { World } from "@/types/learning";

function useDisplayWorld(): World | null {
  const pathname = usePathname();
  const match = pathname?.match(/^\/world\/([^/]+)/);
  const worldId = match?.[1];
  if (worldId) {
    return getWorld(worldId);
  }
  const worlds = listWorlds();
  return worlds[0] ?? null;
}

interface GameStatusBarProps {
  world?: World | null;
  className?: string;
  compact?: boolean;
}

/**
 * 顶层游戏化状态条
 * Level | XP | Streak | World | Quests | Mastery
 */
export function GameStatusBar({ world: worldProp, className, compact }: GameStatusBarProps) {
  const worldFromHook = useDisplayWorld();
  const world = worldProp ?? worldFromHook;

  if (!world) {
    return (
      <div className={cn("flex items-center gap-4 text-xs text-slate-500", className)}>
        <span>No active world</span>
        <Link href="/upload" className="font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline">
          Create one
        </Link>
      </div>
    );
  }

  const questsToday = world.dailyQuests.filter((q) => {
    const exp = new Date(q.expiresAt).getTime();
    return exp > Date.now();
  });
  const completedQuests = questsToday.filter((q) => q.progress >= q.goal).length;

  const items = [
    {
      icon: Star,
      label: "Lv",
      value: String(world.playerLevel),
      title: `Level ${world.playerLevel}`,
    },
    {
      icon: Zap,
      label: "XP",
      value: `${world.currentXp}/${world.nextLevelXp}`,
      title: `${world.currentXp} / ${world.nextLevelXp} XP to next level`,
    },
    {
      icon: Flame,
      label: "Streak",
      value: `${world.streakDays}d`,
      title: `${world.streakDays} day streak`,
    },
    {
      icon: Map,
      label: "World",
      value: world.title.length > 12 ? world.title.slice(0, 10) + "…" : world.title,
      href: `/world/${world.id}`,
      title: world.title,
    },
    {
      icon: Target,
      label: "Quests",
      value: `${completedQuests}/${questsToday.length}`,
      title: `${completedQuests} of ${questsToday.length} today's quests done`,
    },
    {
      icon: null,
      label: "Mastery",
      value: `${world.globalMastery}%`,
      title: `Global mastery: ${world.globalMastery}%`,
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-6 gap-y-1 text-xs",
        compact ? "gap-x-4" : "",
        className,
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const content = (
          <span className="flex items-center gap-1.5">
            {Icon ? <Icon className="size-3.5 text-slate-500" /> : null}
            <span className="text-slate-500">{item.label}</span>
            <span className="font-medium text-slate-900">{item.value}</span>
          </span>
        );
        const wrapperClass = "transition-colors hover:text-slate-900";
        if (item.href) {
          return (
            <Link
              key={item.label}
              href={item.href}
              title={item.title}
              className={cn(wrapperClass, "text-slate-500")}
            >
              {content}
            </Link>
          );
        }
        return (
          <span key={item.label} title={item.title} className="text-slate-500">
            {content}
          </span>
        );
      })}
    </div>
  );
}
