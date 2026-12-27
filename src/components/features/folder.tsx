"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { home } from "@/content/home";

/** Five photos that get their light one after the other. */
export function Folder() {
  const [lit, setLit] = useState(false);
  return (
    <div className="flex grow flex-col justify-end gap-6">
      <ul className="grid grid-cols-5 gap-2">
        {home.useCases.items.map(({ image, name }, index) => (
          <li key={image} className="group relative aspect-4/5 overflow-hidden rounded-control">
            <Image src={`/use-cases/${image}-plain.webp`} alt={name} fill sizes="8rem" />
            <Image
              src={`/use-cases/${image}-relit.webp`}
              alt=""
              fill
              sizes="8rem"
              data-lit={lit || undefined}
              style={{ transitionDelay: `${index * 90}ms` }}
              className="opacity-0 transition-opacity duration-320 group-hover:opacity-100 group-hover:delay-0! data-lit:opacity-100"
            />
          </li>
        ))}
      </ul>
      <Button variant="quiet" size="small" className="self-start" onClick={() => setLit(!lit)}>
        {lit ? "Turn the lamps off" : "Relight all five"}
      </Button>
    </div>
  );
}
