"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      {/* Subtle dot grid background */}
      <div className="dot-grid-bg pointer-events-none absolute inset-0 opacity-40" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative z-10 mx-auto max-w-2xl space-y-8"
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
          <Sparkles className="size-3.5 text-slate-400" />
          AI-powered learning compiler
        </div>

        <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight text-slate-900 md:text-6xl">
          Turn knowledge into
          <br />
          playable worlds
        </h1>

        <p className="mx-auto max-w-md text-lg leading-relaxed text-slate-500">
          Upload any material. AI compiles it into zones, missions, checkpoints,
          repairs, and boss challenges you can actually play through.
        </p>

        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-xl px-6"
          >
            <Link href="/onboarding">
              Get started
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-xl px-6"
          >
            <Link href="/dashboard">See demo</Link>
          </Button>
        </div>
      </motion.div>

      <footer className="absolute inset-x-0 bottom-0 px-6 py-6 text-center text-xs text-slate-400">
        AI-compiled learning worlds with mastery tracking, repair branches, and review loops.
      </footer>
    </div>
  );
}

