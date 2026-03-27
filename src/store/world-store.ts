"use client";

import type { World } from "@/types/learning";
import { currentWorld } from "@/data/mock-data";

const STORAGE_KEY = "playbook-worlds";

function readAll(): Record<string, World> {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(worlds: Record<string, World>) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(worlds));
}

export function saveWorld(world: World) {
  const all = readAll();
  all[world.id] = world;
  writeAll(all);
}

export function getWorld(worldId: string): World | null {
  if (worldId === currentWorld.id) return currentWorld;
  const all = readAll();
  return all[worldId] ?? null;
}

export function listWorlds(): World[] {
  const all = readAll();
  const worlds = Object.values(all);
  if (!worlds.find((w) => w.id === currentWorld.id)) {
    worlds.unshift(currentWorld);
  }
  return worlds;
}
