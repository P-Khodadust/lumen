"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** When a scene may pin. The `pinned:` variant in globals.css repeats it. */
export const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 35rem)";

/**
 * Holds a section in place while the page scrolls on, and reports how far that is, from 0 to 1.
 * `distance` is the length of the scroll in pixels. `onProgress` gets 0 again when pinning ends,
 * for example because the window became too small. Both must only use refs and state setters.
 */
export function usePinnedScroll(
  ref: RefObject<HTMLElement | null>,
  distance: () => number,
  onProgress: (progress: number) => void,
  media = PINNED,
) {
  useGSAP(() => {
    gsap.matchMedia().add(media, () => {
      gsap.to(
        {},
        {
          ease: "none",
          onUpdate() {
            onProgress(this.progress());
          },
          scrollTrigger: {
            trigger: ref.current,
            pin: true,
            scrub: true,
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
          },
        },
      );
      return () => onProgress(0);
    });
  });
}
