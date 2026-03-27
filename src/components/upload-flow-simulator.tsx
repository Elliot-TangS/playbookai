"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FrameworkGraph } from "@/components/framework-graph";
import { cn } from "@/lib/utils";
import { saveWorld } from "@/store/world-store";
import { getProfileForAI } from "@/store/profile-store";
import type { World } from "@/types/learning";

type Step = "upload" | "configure" | "compiling" | "preview";

const compilingSteps = [
  "Parsing PDF content",
  "Extracting key concepts",
  "Building zone structure",
  "Generating missions & checkpoints",
  "Creating challenge questions",
];

export function UploadFlowSimulator() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zoneCount, setZoneCount] = useState("3");
  const [difficulty, setDifficulty] = useState("intermediate");

  const [compilingIndex, setCompilingIndex] = useState(-1);
  const [world, setWorld] = useState<World | null>(null);
  const [error, setError] = useState("");

  const onFileSelected = (f: File) => {
    setFile(f);
    const nameWithoutExt = f.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
    setTitle(nameWithoutExt.charAt(0).toUpperCase() + nameWithoutExt.slice(1));
    setStep("configure");
  };

  const startCompile = async () => {
    if (!file) return;
    setStep("compiling");
    setError("");
    setCompilingIndex(0);

    const timer = setInterval(() => {
      setCompilingIndex((prev) => {
        if (prev >= compilingSteps.length - 1) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 600);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("description", description);
      formData.append("zoneCount", zoneCount);
      formData.append("difficulty", difficulty);
      // 将 learner profile 传给 AI，用于个性化生成
      const learnerProfile = getProfileForAI();
      formData.append("learnerProfile", JSON.stringify(learnerProfile));

      const res = await fetch("/api/compile", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Compilation failed");

      const data: World = await res.json();

      clearInterval(timer);
      setCompilingIndex(compilingSteps.length - 1);

      await new Promise((r) => setTimeout(r, 400));
      saveWorld(data);
      setWorld(data);
      setStep("preview");
    } catch {
      clearInterval(timer);
      setError("Something went wrong. Please try again.");
      setStep("configure");
    }
  };

  const handleNodeClick = (nodeId: string) => {
    if (world) {
      router.push(`/world/${world.id}/mission/${nodeId}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Step indicator */}
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
        {(["upload", "configure", "compiling", "preview"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            {i > 0 ? <span className="text-slate-200">—</span> : null}
            <span className={cn(step === s ? "text-slate-900" : s === "compiling" && step === "preview" ? "text-emerald-500" : "")}>
              {s === "upload" ? "Upload" : s === "configure" ? "Configure" : s === "compiling" ? "Compile" : "Preview"}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── Step 1: Upload PDF ─────────────────────────── */}
        {step === "upload" ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) onFileSelected(f);
              }}
              className="flex h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white text-center transition-all duration-200 hover:border-slate-300 hover:bg-slate-50"
            >
              <UploadCloud className="mb-4 size-10 text-slate-400" />
              <p className="text-base font-medium text-slate-900">
                Drop your PDF here or click to browse
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Textbook chapter, notes, handbook — any learning material
              </p>
              <Input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onFileSelected(f);
                }}
              />
            </button>
          </motion.div>
        ) : null}

        {/* ── Step 2: Configure ──────────────────────────── */}
        {step === "configure" ? (
          <motion.div
            key="configure"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            {/* File indicator */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <FileText className="size-5 text-slate-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{file?.name}</p>
                <p className="text-xs text-slate-500">
                  {file ? `${(file.size / 1024).toFixed(0)} KB` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); setStep("upload"); }}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
              >
                Change
              </button>
            </div>

            {/* Config form */}
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="world-title" className="text-sm font-medium text-slate-500 pl-1">
                  World title
                </label>
                <Input
                  id="world-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Machine Learning Foundations"
                  className="h-11 rounded-xl border-slate-200 bg-white px-4 text-sm shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="world-desc" className="text-sm font-medium text-slate-500 pl-1">
                  Description <span className="text-slate-300">(optional)</span>
                </label>
                <Input
                  id="world-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this material about?"
                  className="h-11 rounded-xl border-slate-200 bg-white px-4 text-sm shadow-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="zone-count" className="text-sm font-medium text-slate-500 pl-1">
                    Number of zones
                  </label>
                  <select
                    id="zone-count"
                    value={zoneCount}
                    onChange={(e) => setZoneCount(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-sm"
                  >
                    <option value="2">2 zones</option>
                    <option value="3">3 zones</option>
                    <option value="4">4 zones</option>
                    <option value="5">5 zones</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="difficulty" className="text-sm font-medium text-slate-500 pl-1">
                    Difficulty
                  </label>
                  <select
                    id="difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-sm"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
            </div>

            {error ? (
              <p className="text-sm text-rose-500 bg-rose-50 border border-rose-100 p-3 rounded-xl">{error}</p>
            ) : null}

            <div className="flex items-center gap-3 pt-2">
              <Button
                onClick={startCompile}
                disabled={!title.trim()}
                className="h-11 rounded-xl px-6"
              >
                Compile World
                <ArrowRight className="ml-2 size-4" />
              </Button>
              <Button
                variant="ghost"
                className="text-slate-500 hover:text-slate-900"
                onClick={() => { setFile(null); setStep("upload"); }}
              >
                <ArrowLeft className="mr-2 size-4" />
                Back
              </Button>
            </div>
          </motion.div>
        ) : null}

        {/* ── Step 3: Compiling ──────────────────────────── */}
        {step === "compiling" ? (
          <motion.div
            key="compiling"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3">
              <Loader2 className="size-5 animate-spin text-slate-900" />
              <p className="text-base font-medium text-slate-900">Compiling your learning world...</p>
            </div>

            <div className="space-y-2">
              {compilingSteps.map((label, i) => {
                const done = i < compilingIndex || (i === compilingIndex && step !== "compiling");
                const active = i === compilingIndex;
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      done ? "text-emerald-600 bg-emerald-50" : active ? "text-slate-900 bg-slate-50" : "text-slate-400",
                    )}
                  >
                    {done ? (
                      <CheckCircle2 className="size-4" />
                    ) : active ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <span className="flex size-4 items-center justify-center text-xs">
                        {i + 1}
                      </span>
                    )}
                    <span>{label}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : null}

        {/* ── Step 4: Preview ────────────────────────────── */}
        {step === "preview" && world ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <CheckCircle2 className="size-6 text-emerald-500" />
              <div>
                <p className="text-base font-medium text-slate-900">{world.title}</p>
                <p className="text-sm text-slate-500">
                  {world.zones.length} zones · {Object.keys(world.nodes).length} nodes · Ready to learn
                </p>
              </div>
            </div>

            <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <FrameworkGraph world={world} onNodeClick={handleNodeClick} />
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={() => {
                  const activeNode = world.nodes[world.currentNodeId];
                  if (activeNode) {
                    router.push(`/world/${world.id}/mission/${activeNode.id}`);
                  }
                }}
                className="h-11 rounded-xl px-6"
              >
                Start learning
                <ArrowRight className="ml-2 size-4" />
              </Button>
              <Button
                variant="ghost"
                className="text-slate-500 hover:text-slate-900"
                onClick={() => {
                  setWorld(null);
                  setStep("configure");
                }}
              >
                <ArrowLeft className="mr-2 size-4" />
                Reconfigure
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
