"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, SplitText);

/**
 * Switches a headline on letter by letter, as if a lamp passes over it.
 * The element needs the `unlit` class. With reduced motion nothing moves.
 */
export function useLitHeadline(ref: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const headline = ref.current;
    if (!headline) return;
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      SplitText.create(headline, {
        // Words too, so a line never breaks inside a word.
        type: "words,chars",
        autoSplit: true,
        onSplit(split) {
          gsap.set(headline, { opacity: 1 });
          return gsap.fromTo(
            split.chars,
            { opacity: 0.3 },
            {
              opacity: 1,
              duration: 0.8,
              ease: "power2.out",
              stagger: 0.03,
              onComplete: () => split.revert(),
            },
          );
        },
      });
    });
  });
}
