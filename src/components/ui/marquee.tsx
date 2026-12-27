"use client";

import { Pause, Play } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "./button";

/** Enough copies to fill very wide screens. */
const COPIES = 4;

/**
 * Content that moves sideways without end. It stops under the pointer and with its own button.
 * With reduced motion it is a plain, wrapped row. Based on Magic UI's Marquee.
 */
export function Marquee({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="relative">
      <div
        data-paused={paused || undefined}
        className="group flex gap-(--gap) overflow-hidden mask-x-from-85% mask-x-to-100% [--gap:4rem] motion-reduce:mask-none"
      >
        {Array.from({ length: COPIES }, (_, copy) => (
          <div
            key={copy}
            aria-hidden={copy > 0 || undefined}
            className="flex shrink-0 animate-marquee items-center gap-(--gap) group-hover:[animation-play-state:paused] group-data-paused:[animation-play-state:paused] motion-reduce:w-full motion-reduce:shrink motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:not-first:hidden"
          >
            {children}
          </div>
        ))}
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={paused ? "Play the moving logos" : "Pause the moving logos"}
        onClick={() => setPaused(!paused)}
        className="absolute top-full right-4 mt-2 text-muted motion-reduce:hidden md:right-10"
      >
        {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
      </Button>
    </div>
  );
}
