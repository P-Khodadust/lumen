"use client";

import { cn } from "cn";
import { useRef, useState } from "react";
import { StoryCanvas } from "@/components/story/story-canvas";
import { LENGTH, stepAt } from "@/components/story/story";
import { home } from "@/content/home";
import { usePinnedScroll } from "@/hooks/use-pinned-scroll";

/** How far the page scrolls during the story, in screen heights. */
const SCREENS = 3.6;

/**
 * The scroll story. The section holds still while scrolling plays its four steps. On very low
 * screens and with reduced motion, it is a plain list with one picture per step.
 */
export function HowItWorks() {
  const { headline, steps } = home.story;
  const sectionRef = useRef<HTMLElement>(null);
  const showRef = useRef<(now: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [onReady] = useState(() => () => setLive(true));

  usePinnedScroll(
    sectionRef,
    () => innerHeight * SCREENS,
    (progress) => {
      showRef.current(progress * LENGTH);
      setActive(stepAt(progress * LENGTH));
    },
  );


  return (
    <section ref={sectionRef} id="how-it-works" className="bg-ground pinned:h-svh">
      <div className="wrap grid gap-x-16 py-20 pinned:h-full pinned:content-center pinned:gap-y-6 pinned:pt-24 pinned:pb-6 lg:pinned:grid-cols-2 lg:pinned:grid-rows-[1fr_auto_auto_1fr] lg:pinned:pb-10">
        <h2 className="headline max-w-[14ch] lg:pinned:row-start-2">
          {headline}
        </h2>
        <ol className="mt-12 grid gap-16 pinned:order-last pinned:mt-0 pinned:content-start pinned:gap-0 lg:pinned:order-none lg:pinned:row-start-3 lg:pinned:mt-6 lg:pinned:gap-[min(1.75rem,2.6svh)]">
          {steps.map(({ title, text, image, alt }, index) => (
            <li
              key={title}
              data-active={index === active || undefined}
              className="grid items-center gap-6 transition duration-320 md:grid-cols-2 md:gap-16 pinned:block pinned:text-muted pinned:data-active:text-ink max-lg:pinned:[grid-area:1/1] max-lg:pinned:opacity-0 max-lg:pinned:data-active:opacity-100"
            >
              <div>
                <h3 className="text-2xl font-semibold tracking-[-0.01em]">
                  {index + 1}. {title}
                </h3>
                <p className="mt-2 max-w-[44ch] text-base/relaxed text-pretty lg:text-lg/relaxed">
                  {text}
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- already small, one size */}
              <img
                src={image}
                alt={alt}
                width={1000}
                height={1000}
                loading="lazy"
                className="w-full rounded-panel pinned:hidden"
              />
            </li>
          ))}
        </ol>
        <div className="relative hidden aspect-square overflow-hidden rounded-panel pinned:block max-lg:pinned:h-[min(50svh,100vw-2.5rem)] md:max-lg:pinned:h-[min(62svh,100vw-5rem)] lg:pinned:col-start-2 lg:pinned:row-span-4 lg:pinned:row-start-1 lg:pinned:h-[min(100svh-9rem,50vw-4.5rem)] lg:pinned:self-center lg:pinned:justify-self-end">
          {/* eslint-disable-next-line @next/next/no-img-element -- already small, one size */}
          <img
            // Stills follow the steps until the live picture runs, and where it cannot.
            src={steps[live ? 0 : active].image}
            alt={steps[active].alt}
            width={1000}
            height={1000}
            loading="lazy"
            className={cn("absolute inset-0 size-full", live && "opacity-0")}
          />
          <StoryCanvas showRef={showRef} onReady={onReady} />
        </div>
      </div>
    </section>
  );
}
