"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { home } from "@/content/home";
import { PINNED, usePinnedScroll } from "@/hooks/use-pinned-scroll";

/**
 * Photos that move past a light. On large screens scrolling down moves them sideways, and on
 * small ones people swipe. The edge of the light moves from left to right at the same time.
 */
export function UseCases() {
  const { headline, items } = home.useCases;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  /** Lights every photo up to the edge. `shift` is how far the row has moved, in pixels. */
  const light = (progress: number, shift: number) => {
    const edge = innerWidth * (0.35 + progress);
    for (const card of trackRef.current!.children as Iterable<HTMLElement>) {
      const part = (edge - card.offsetLeft + shift) / card.offsetWidth;
      card.style.setProperty("--lit", `${Math.min(Math.max(part, -1), 2) * 100}%`);
    }
  };
  const distance = () => trackRef.current!.offsetWidth - innerWidth;

  usePinnedScroll(
    sectionRef,
    distance,
    (progress) => {
      const shift = progress * distance();
      trackRef.current!.style.transform = progress ? `translate3d(${-shift}px, 0, 0)` : "";
      light(progress, shift);
    },
    `${PINNED} and (min-width: 64rem)`,
  );
  useEffect(() => light(0, 0), []);

  return (
    // The clipping sits around the section. On the pinned element itself, browsers would count
    // the change to a fixed position as a layout shift.
    <div className="overflow-x-clip">
      <section
        ref={sectionRef}
        id="use-cases"
        className="bg-ground py-20 lg:pinned:flex lg:pinned:h-svh lg:pinned:flex-col lg:pinned:justify-center lg:pinned:pt-24 lg:pinned:pb-8"
      >
        <div className="wrap">
          <h2 className="headline">{headline}</h2>
        </div>
        <ul
          ref={trackRef}
          // Keyboard users need to reach the row where it scrolls.
          tabIndex={0}
          aria-label={headline}
          onScroll={({ currentTarget: { scrollLeft, scrollWidth, clientWidth } }) =>
            light(scrollLeft / (scrollWidth - clientWidth), scrollLeft)
          }
          className="relative mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 -outline-offset-2 [scrollbar-width:none] md:scroll-px-10 md:gap-8 md:px-10 lg:mt-10 lg:pinned:w-max lg:pinned:overflow-visible lg:pinned:px-[max(2.5rem,50vw-840px)]"
        >
          {items.map(({ name, light, image, alt }) => (
            <li key={name} className="w-[78vw] max-w-105 shrink-0 snap-start lg:w-auto lg:max-w-none">
              <div className="relative aspect-4/5 overflow-hidden rounded-panel lg:h-[min(62svh,44rem)]">
                <Image
                  src={`/use-cases/${image}-plain.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 35rem, 78vw"
                />
                <Image
                  src={`/use-cases/${image}-relit.webp`}
                  alt={alt}
                  fill
                  sizes="(min-width: 64rem) 35rem, 78vw"
                  className="mask-[linear-gradient(to_right,#000_calc(var(--lit,200%)-20%),transparent_calc(var(--lit,200%)+20%))] motion-reduce:mask-none"
                />
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.01em]">{name}</h3>
              <p className="mt-1 text-muted">{light}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
