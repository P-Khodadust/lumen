"use client";

import Image from "next/image";
import { useState } from "react";

const SIZES = "(min-width: 64rem) 58vw, 100vw";

/** Two versions of a photo with an edge between them that people can drag. */
export function Compare() {
  const [edge, setEdge] = useState(50);
  return (
    <div className="absolute inset-0">
      <Image
        src="/use-cases/fruit-plain.webp"
        alt="Apples and lemons in a wooden bowl, in flat light"
        fill
        sizes={SIZES}
        className="object-cover object-[50%_72%]"
      />
      <Image
        src="/use-cases/fruit-relit.webp"
        alt="The same bowl in low morning sun"
        fill
        sizes={SIZES}
        className="object-cover object-[50%_72%]"
        style={{ clipPath: `inset(0 0 0 ${edge}%)` }}
      />
      <input
        type="range"
        aria-label="Edge between the old and the new light"
        value={edge}
        onChange={(event) => setEdge(event.target.valueAsNumber)}
        className="peer absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white outline-offset-4 outline-white peer-focus-visible:outline-2"
        style={{ left: `${edge}%` }}
      >
        <span className="absolute top-1/2 left-1/2 size-11 -translate-1/2 rounded-full border-2 border-white bg-black/40 before:absolute before:inset-0 before:m-auto before:h-3 before:w-4 before:border-x-2 before:border-white" />
      </div>
    </div>
  );
}
