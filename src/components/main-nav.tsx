"use client";

import Link from "next/link";

import { currentWorld } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { GameStatusBar } from "./game-status-bar";

type NavKey = "dashboard" | "upload" | "map" | "mistakes" | "progress" | "modes";

const navItems: Array<{ key: NavKey; label: string; href: string }> = [
  { key: "dashboard", label: "Home", href: "/dashboard" },
  { key: "modes", label: "Modes", href: "/modes" },
  { key: "upload", label: "New", href: "/upload" },
  { key: "map", label: "World", href: `/world/${currentWorld.id}` },
  { key: "mistakes", label: "Repair", href: "/mistakes" },
  { key: "progress", label: "Progress", href: "/progress" },
];

interface MainNavProps {
  active?: NavKey;
  showAppLinks?: boolean;
  /** 是否显示游戏化状态条 */
  showStatusBar?: boolean;
}

export function MainNav({ active, showAppLinks = true, showStatusBar = true }: MainNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col px-6">
        <div className="flex h-14 items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-tight text-slate-900">
            PlaybookAI
          </Link>

          {showAppLinks ? (
            <nav className="flex items-center gap-0.5">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all duration-200",
                    active === item.key ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>

        {showStatusBar ? (
          <div className="border-t border-slate-100 py-2">
            <GameStatusBar compact />
          </div>
        ) : null}
      </div>
    </header>
  );
}
