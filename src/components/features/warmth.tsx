"use client";

import { useState } from "react";

const COLDEST = 7500;
const WARMEST = 2000;

/** A ball under a lamp whose color can change. */
export function Warmth() {
  const [kelvin, setKelvin] = useState(2900);
  const cold = ((kelvin - WARMEST) / (COLDEST - WARMEST)) * 100;
  // Through white in the middle, as real lamps do.
  const color =
    cold < 60
      ? `color-mix(in oklab, #fff4e6 ${cold / 0.6}%, #ff9a3d)`
      : `color-mix(in oklab, #8fbcff ${(cold - 60) / 0.4}%, #fff4e6)`;
  return (
    <div className="flex grow flex-col justify-end">
      <div
        aria-hidden
        className="relative mx-auto mb-2 flex grow items-end justify-center pb-5"
        style={{ "--lamp": color } as React.CSSProperties}
      >
        <span className="size-32 rounded-full bg-[radial-gradient(circle_at_32%_26%,white,var(--lamp)_22%,color-mix(in_oklab,var(--lamp)_45%,#2b2626)_58%,#1b1819_88%)]" />
        <span className="absolute bottom-3 left-[calc(50%-2rem)] -z-1 h-5 w-40 rounded-[50%] bg-black/45 blur-md" />
      </div>
      <label className="flex items-center gap-5">
        <input
          type="range"
          aria-label="Color of the lamp in kelvin"
          min={WARMEST}
          max={COLDEST}
          step={100}
          value={kelvin}
          onChange={(event) => setKelvin(event.target.valueAsNumber)}
          className="slider min-w-0 grow"
        />
        <span className="w-16 text-right">{kelvin.toLocaleString("en")} K</span>
      </label>
    </div>
  );
}
