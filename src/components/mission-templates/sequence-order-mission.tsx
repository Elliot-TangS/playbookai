"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Lock, Sparkles, RefreshCcw, ArrowRight, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { SequenceOrderContent, MissionOutcome, SequenceItem } from "@/types/mission-content";

// --- Sortable Item Component --- //
interface SortableItemProps {
  item: SequenceItem;
  index: number;
  isLocked: boolean;
}

function SortableItem({ item, index, isLocked }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: item.id,
    disabled: isLocked
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "relative flex w-full select-none items-center gap-4 rounded-2xl border p-4 transition-all duration-200",
        isDragging && "z-50 scale-105 shadow-2xl shadow-indigo-500/20 border-indigo-500 bg-white",
        !isDragging && isLocked && "border-emerald-500/40 bg-emerald-50 shadow-[0_4px_0_0_#059669]",
        !isDragging && !isLocked && "border-slate-200 bg-white shadow-[0_4px_0_0_#cbd5e1] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#cbd5e1] active:translate-y-[4px] active:shadow-none"
      )}
    >
      {/* Drag Handle / Status Icon */}
      <div
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold transition-colors",
          isLocked ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
        )}
      >
        {isLocked ? <Lock className="size-5" /> : <GripVertical className="size-5" />}
      </div>

      <p
        className={cn(
          "flex-1 text-base md:text-lg font-semibold",
          isLocked ? "text-emerald-900" : "text-slate-900"
        )}
      >
        {item.label}
      </p>

      {/* Success Indicator */}
      <AnimatePresence>
        {isLocked && (
          <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="flex size-8 items-center justify-center rounded-full bg-emerald-500/20">
              <CheckCircle2 className="size-5 text-emerald-600" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


// --- Main Mission Component --- //
interface ProceduralSequenceProps {
  content: SequenceOrderContent;
  xpReward: number;
  onComplete: (outcome: MissionOutcome) => void;
}

export function SequenceOrderMission({ content, xpReward, onComplete }: ProceduralSequenceProps) {
  const [items, setItems] = useState<SequenceItem[]>([...content.shuffledOrder]);
  const [lockedIds, setLockedIds] = useState<Set<string>>(new Set());
  const [attempts, setAttempts] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const total = content.correctOrder.length;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
      setHintMessage(null); // Clear hints on interaction
    }
  };

  const handleAskHint = () => {
    if (hintLevel === 0) {
      const firstWrongIndex = items.findIndex((item, index) => item.id !== content.correctOrder[index].id);
      if (firstWrongIndex !== -1) {
        const correctItem = content.correctOrder[firstWrongIndex];
        setHintMessage(`Hint: Think about where "${correctItem.label}" belongs.`);
      } else {
        setHintMessage("Hint: Review the logical flow.");
      }
      setHintLevel(1);
    } else if (hintLevel === 1) {
      const firstWrongIndex = items.findIndex((item, index) => item.id !== content.correctOrder[index].id);
      if (firstWrongIndex !== -1) {
        const correctItemForThatSpot = content.correctOrder[firstWrongIndex];
        setHintMessage(`Medium Hint: "${correctItemForThatSpot.label}" should be step ${firstWrongIndex + 1}.`);
      }
      setHintLevel(2);
    } else {
      const firstWrongIndex = items.findIndex((item, index) => item.id !== content.correctOrder[index].id);
      if (firstWrongIndex !== -1) {
        const correctItemId = content.correctOrder[firstWrongIndex].id;
        const correctItem = items.find((i) => i.id === correctItemId)!;
        setHintMessage(`AI Override: Secured "${correctItem.label}" for you.`);
        
        const currentPosOfCorrectItem = items.findIndex((item) => item.id === correctItemId);
        setItems((prev) => {
          const next = [...prev];
          [next[firstWrongIndex], next[currentPosOfCorrectItem]] = [next[currentPosOfCorrectItem], next[firstWrongIndex]];
          return next;
        });
        setLockedIds((prev) => {
          const next = new Set(prev);
          next.add(correctItemId);
          return next;
        });
      }
      setHintLevel(3);
    }
  };

  const handleVerify = () => {
    const newLocked = new Set(lockedIds);
    let allCorrect = true;

    items.forEach((item, index) => {
      if (item.id === content.correctOrder[index].id) {
        newLocked.add(item.id);
      } else {
        allCorrect = false;
      }
    });

    setLockedIds(newLocked);
    setAttempts((a) => a + 1);
    setHintMessage(null);

    if (allCorrect || newLocked.size === total) {
      setIsCompleted(true);
    }
  };

  const handleFinish = () => {
    const perfect = attempts === 1 && hintLevel === 0;
    onComplete({
      passed: true,
      perfect,
      score: total,
      total: total,
      xpEarned: perfect ? xpReward : Math.round(xpReward * 0.7),
      masteryDelta: perfect ? 15 : 8,
      missedItemIds: [],
    });
  };

  const feedbackMessage = useMemo(() => {
    if (isCompleted) return "Sequence fully restored! Great job.";
    if (hintMessage) return hintMessage;
    if (attempts === 0) return "Drag to reorder the cards. Lock them in place.";
    if (lockedIds.size === 0) return "Misalignment. Try finding the absolute first step.";
    if (lockedIds.size === total - 2) return "Almost aligned! Just a sequential swap left.";
    return `${lockedIds.size} of ${total} steps secured. Keep repairing the sequence.`;
  }, [isCompleted, hintMessage, attempts, lockedIds.size, total]);

  return (
    <div className="flex flex-col gap-6">
      {/* Question Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 bg-white shadow-xl p-8 text-center"
      >
        <h2 className="text-xl md:text-2xl font-bold leading-relaxed text-slate-900 mb-2">{content.instruction}</h2>
        <p className={cn(
            "inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold shadow-sm",
            isCompleted ? "bg-emerald-100 text-emerald-800" :
            lockedIds.size > 0 ? "bg-amber-100 text-amber-800" :
            "bg-indigo-100 text-indigo-800"
        )}>
            {isCompleted && <Sparkles className="mr-2 size-4 text-emerald-600"/>}
            {feedbackMessage}
        </p>
      </motion.div>

      {/* Sortable List Area */}
      <div className="flex flex-col gap-3 py-4">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={items.map(i => i.id)}
            strategy={verticalListSortingStrategy}
          >
            {items.map((item, index) => (
              <SortableItem 
                key={item.id} 
                item={item} 
                index={index} 
                isLocked={lockedIds.has(item.id)} 
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Action Zone */}
      <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row">
        <div className="flex-1 w-full flex justify-center sm:justify-start">
          {attempts >= 2 && !isCompleted && hintLevel < 3 && (
            <Button
              variant="outline"
              size="lg"
              onClick={handleAskHint}
              className="rounded-xl border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800"
            >
              <Sparkles className="mr-2 size-5" />
              Ask Coach for a hint
            </Button>
          )}
        </div>

        <div className="w-full sm:w-auto">
            {!isCompleted ? (
            <Button
                size="lg"
                onClick={handleVerify}
                disabled={lockedIds.size === total}
                className="w-full min-w-[200px] rounded-2xl bg-indigo-600 px-8 text-lg font-bold text-white shadow-[0_4px_0_0_#4f46e5] hover:translate-y-[2px] hover:bg-indigo-700 hover:shadow-[0_2px_0_0_#4f46e5] active:translate-y-[4px] active:shadow-none transition-all"
            >
                {attempts === 0 ? "Check sequence" : "Check again"}
                <RefreshCcw className="ml-2 size-5" />
            </Button>
            ) : (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full">
                <Button
                size="lg"
                onClick={handleFinish}
                className="w-full min-w-[200px] rounded-2xl bg-emerald-500 px-8 text-lg font-bold text-white shadow-[0_4px_0_0_#059669] hover:translate-y-[2px] hover:bg-emerald-600 hover:shadow-[0_2px_0_0_#059669] active:translate-y-[4px] active:shadow-none transition-all"
                >
                Complete Mission <ArrowRight className="ml-2 size-5" />
                </Button>
            </motion.div>
            )}
        </div>
      </div>
    </div>
  );
}

