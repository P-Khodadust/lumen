"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { EditableHome } from "@/content/home";

/** Quotes that people swipe, or move with the buttons. Nothing moves by itself. */
export function Testimonials({ headline, items }: EditableHome["testimonials"]) {
  const listRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  const show = (index: number) => {
    const list = listRef.current!;
    const smooth = matchMedia("(prefers-reduced-motion: no-preference)").matches;
    list.scrollTo({ left: index * list.clientWidth, behavior: smooth ? "smooth" : "instant" });
  };

  return (
    <section aria-label={headline} aria-roledescription="carousel" className="bg-raised">
      <div className="wrap py-20 md:py-28">
        <div className="flex items-center gap-2">
          <h2 className="mr-auto text-2xl font-semibold tracking-[-0.01em]">{headline}</h2>
          <p aria-live="polite" className="mr-2 whitespace-nowrap text-muted">
            <span className="sr-only">Quote </span>
            {current + 1} of {items.length}
          </p>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous quote"
            // Not `disabled`, because a button that turns off under the finger loses the focus.
            aria-disabled={current === 0}
            onClick={() => show(Math.max(current - 1, 0))}
            className="aria-disabled:opacity-40"
          >
            <ArrowLeft aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next quote"
            aria-disabled={current === items.length - 1}
            onClick={() => show(Math.min(current + 1, items.length - 1))}
            className="aria-disabled:opacity-40"
          >
            <ArrowRight aria-hidden />
          </Button>
        </div>
        <ul
          ref={listRef}
          tabIndex={0}
          aria-label="Quotes"
          onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
            setCurrent(Math.round(scrollLeft / clientWidth))
          }
          className="mt-8 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:mt-12"
        >
          {items.map(({ quote, name, role, image }) => (
            <li key={name} className="w-full shrink-0 snap-start">
              <figure className="grid h-full gap-8 lg:grid-cols-[1fr_auto] lg:grid-rows-[auto_1fr] lg:gap-x-16">
                <div className="relative aspect-3/2 overflow-hidden rounded-panel lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-4/5 lg:h-120">
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(min-width: 64rem) 24rem, 100vw"
                    className="object-cover object-[50%_60%]"
                  />
                </div>
                <blockquote className="max-w-[30ch] text-[clamp(1.5rem,3.4vw,3.25rem)]/[1.2] font-medium tracking-[-0.02em] text-pretty">
                  <p>{quote}</p>
                </blockquote>
                <figcaption className="lg:self-end">
                  <span className="block font-semibold">{name}</span>
                  <span className="text-muted">{role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
