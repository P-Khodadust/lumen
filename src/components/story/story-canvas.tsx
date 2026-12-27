"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createRenderer, fitCanvas } from "@/components/relight/renderer";
import { drawStory, markerAt, storyAt } from "./story";

const LAMP_COLORS = ["bg-[#ffd9ae]", "bg-[#9cc4ff]"];
const SETTLED = 5000;
const VERSION_NAMES = ["Shop page", "Evening campaign", "Winter sale", "Social post"];

/**
 * Draws the picture of the scroll story. Call `showRef.current` with a moment of the story.
 * It starts once the page has settled, or when it is about to come into view. Without WebGL 2 it stays empty and never calls `onReady`.
 */
export function StoryCanvas({
  showRef,
  onReady,
}: {
  showRef: RefObject<(now: number) => void>;
  onReady: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markersRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const markers = markersRef.current;
    const names = namesRef.current;
    if (!canvas || !markers || !names) return;

    const stop = new AbortController();
    const { signal } = stop;
    let now = 0;
    showRef.current = (moment) => {
      now = moment;
    };

    const start = async () => {
      const renderer = await createRenderer(canvas, "still-life", signal);
      const draw = () => {
        drawStory(renderer, canvas, now);
        const { lighting, split, markers: visible } = storyAt(now);
        markers.style.opacity = String(visible);
        [...markers.children].forEach((marker, i) => {
          const { left, bottom } = markerAt(lighting.lamps[i]);
          Object.assign((marker as HTMLElement).style, {
            left: `${left * 100}%`,
            bottom: `${bottom * 100}%`,
            opacity: lighting.lamps[i].color.some(Boolean) ? "1" : "0",
          });
        });
        names.style.opacity = String(Math.max(0, split * 4 - 3));
      };
      showRef.current = (moment) => {
        now = moment;
        draw();
      };
      const resize = new ResizeObserver(() => {
        if (fitCanvas(canvas)) draw();
      });
      resize.observe(canvas);
      signal.addEventListener("abort", () => resize.disconnect());
      onReady();
    };

    const startOnce = () => {
      near.disconnect();
      clearTimeout(settled);
      start().catch((error: unknown) => {
        if (!signal.aborted) console.warn("The scroll story shows still images.", error);
      });
    };
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && startOnce(), {
      rootMargin: "25% 0px",
    });
    near.observe(canvas);
    // The hero sets up its own light first, and its lamp swings. Then there is time for this one.
    const settled = setTimeout(startOnce, SETTLED);

    return () => {
      stop.abort();
      near.disconnect();
      clearTimeout(settled);
    };
  }, [showRef, onReady]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
      <div ref={markersRef} aria-hidden className="opacity-0">
        {LAMP_COLORS.map((color) => (
          <span
            key={color}
            className={`absolute size-5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_6px_rgb(0_0_0/0.35)] ${color}`}
          />
        ))}
      </div>
      <ul
        ref={namesRef}
        aria-hidden
        className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-[1.2%] text-sm font-medium opacity-0"
      >
        {VERSION_NAMES.map((name) => (
          <li key={name} className="flex items-end p-2 md:p-3">
            <span className="rounded-control bg-ground/85 px-2 py-1">{name}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
