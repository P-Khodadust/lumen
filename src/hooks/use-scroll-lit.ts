"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Switches a headline on letter by letter while it scrolls into the middle of the screen. */
export function useScrollLit(ref: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      SplitText.create(ref.current, {
        // Words too, so a line never breaks inside a word.
        type: "words,chars",
        autoSplit: true,
        onSplit: (split) =>
          gsap.from(split.chars, {
            opacity: 0.2,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 55%", scrub: true },
          }),
      });
    });
  });
}
