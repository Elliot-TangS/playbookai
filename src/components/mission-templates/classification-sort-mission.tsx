"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Layers, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ClassificationSortContent, MissionOutcome } from "@/types/mission-content";

interface Props {
  content: ClassificationSortContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

export function ClassificationSortMission({ content, xpReward, onComplete }: Props) {
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [dragItem, setDragItem] = useState<string | null>(null);

  const unassigned = content.items.filter((it) => !assignments[it.id]);

  const assignTo = useCallback((itemId: string, catId: string) => {
    setAssignments((prev) => ({ ...prev, [itemId]: catId }));
  }, []);

  const unassign = useCallback((itemId: string) => {
    if (submitted) return;
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }, [submitted]);

  const getItemsInCategory = (catId: string) =>
    content.items.filter((it) => assignments[it.id] === catId);

  const handleSubmit = () => setSubmitted(true);

  const handleComplete = () => {
    const correct = content.items.filter((it) => assignments[it.id] === it.correctCategoryId).length;
    const total = content.items.length;
    const passed = correct >= Math.ceil(total * 0.6);
    const perfect = correct === total;
    const missed = content.items.filter((it) => assignments[it.id] !== it.correctCategoryId).map((it) => it.id);

    onComplete({
      passed,
      perfect,
      score: correct,
      total,
      xpEarned: perfect ? xpReward : passed ? Math.round(xpReward * 0.7) : Math.round(xpReward * 0.2),
      masteryDelta: perfect ? 15 : passed ? 8 : -5,
      missedItemIds: missed,
    });
  };

  const allAssigned = unassigned.length === 0;

  return (
    <div className="space-y-6">
      {/* Instruction */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="mb-2 flex items-center gap-2">
          <Layers className="size-4 text-violet-400/70" />
          <span className="text-xs font-semibold uppercase tracking-widest text-violet-400/70">Classification</span>
        </div>
        <p className="text-base font-medium leading-relaxed text-slate-900">{content.instruction}</p>
        <p className="mt-2 text-xs text-slate-500">Click an item, then click a category to sort it.</p>
      </div>

      {/* Unassigned items pool */}
      {!submitted && unassigned.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Items to classify ({unassigned.length} remaining)</p>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {unassigned.map((item) => (
                <motion.button
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  type="button"
                  onClick={() => setDragItem(dragItem === item.id ? null : item.id)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm transition-all",
                    dragItem === item.id
                      ? "border-violet-400/40 bg-violet-400/10 text-violet-300 ring-1 ring-violet-400/30"
                      : "border-slate-200 bg-white shadow-sm text-slate-900 hover:border-white/20",
                  )}
                >
                  {item.label}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Category bins */}
      <div className="grid gap-3 sm:grid-cols-2">
        {content.categories.map((cat) => {
          const items = getItemsInCategory(cat.id);
          const isDropTarget = dragItem !== null;

          return (
            <button
              key={cat.id}
              type="button"
              disabled={submitted || !isDropTarget}
              onClick={() => {
                if (dragItem && !submitted) {
                  assignTo(dragItem, cat.id);
                  setDragItem(null);
                }
              }}
              className={cn(
                "rounded-xl border p-4 text-left transition-all",
                submitted ? "cursor-default" : isDropTarget ? "cursor-pointer hover:border-violet-400/40 hover:bg-violet-400/[0.03]" : "cursor-default",
                "border-slate-200 bg-white shadow-sm/50",
              )}
            >
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">{cat.label}</p>
              <div className="min-h-[48px] space-y-1.5">
                {items.length === 0 && !submitted && (
                  <p className="text-xs italic text-slate-900/15">Drop items here</p>
                )}
                {items.map((item) => {
                  const isCorrect = submitted && item.correctCategoryId === cat.id;
                  const isWrong = submitted && item.correctCategoryId !== cat.id;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                        isCorrect && "border-emerald-400/30 bg-emerald-400/5 text-emerald-300",
                        isWrong && "border-red-400/30 bg-red-400/5 text-red-300",
                        !submitted && "border-white/10 bg-white/[0.03] text-slate-900",
                      )}
                    >
                      <span>{item.label}</span>
                      {!submitted && (
                        <button type="button" onClick={(e) => { e.stopPropagation(); unassign(item.id); }} className="text-slate-900/30 hover:text-slate-900">
                          <X className="size-3" />
                        </button>
                      )}
                      {isCorrect && <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />}
                      {isWrong && <X className="size-3.5 shrink-0 text-red-400" />}
                    </div>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      {/* Correct placement reveal on wrong */}
      {submitted && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Correct classification</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {content.categories.map((cat) => {
              const correctItems = content.items.filter((it) => it.correctCategoryId === cat.id);
              return (
                <div key={cat.id} className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.02] p-4">
                  <p className="mb-2 text-xs font-semibold text-emerald-400/70">{cat.label}</p>
                  <div className="space-y-1">
                    {correctItems.map((it) => (
                      <p key={it.id} className="text-sm text-slate-900/60">{it.label}</p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      {!submitted ? (
        <Button onClick={handleSubmit} disabled={!allAssigned} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100 disabled:opacity-50">
          Check classification<ArrowRight className="ml-2 size-4" />
        </Button>
      ) : (
        <div className="space-y-3">
          <p className={cn("text-sm font-semibold",
            content.items.every((it) => assignments[it.id] === it.correctCategoryId) ? "text-emerald-400" :
            content.items.filter((it) => assignments[it.id] === it.correctCategoryId).length >= Math.ceil(content.items.length * 0.6) ? "text-amber-400" :
            "text-red-400"
          )}>
            {content.items.filter((it) => assignments[it.id] === it.correctCategoryId).length}/{content.items.length} correctly classified
          </p>
          <Button onClick={handleComplete} className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:bg-slate-100">
            Continue<ArrowRight className="ml-2 size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
