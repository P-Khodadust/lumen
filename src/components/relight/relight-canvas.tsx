"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { createRenderer, cropFor, lampAt, type Lighting } from "./renderer";

type Vec3 = Lighting["fill"];

/** The studio with the house lights down (dark theme) and up (light theme). */
const LOOKS: Record<"dark" | "light", { lampColor: Vec3; fill: Vec3 }> = {
  dark: { lampColor: [0.74, 0.65, 0.55], fill: [0.035, 0.04, 0.055] },
  light: { lampColor: [0.42, 0.39, 0.35], fill: [0.9, 0.9, 0.92] },
};
const START = { x: -1, z: 0.2 };
const REST = { x: -0.42, z: 0.72 };

const MAX_PIXELS = 2_600_000;

/** Moves one value towards another at the same speed on every screen. */
const ease = (from: number, to: number, share: number) => from + (to - from) * share;

/**
 * A photo whose light follows the pointer. It draws only while the light is moving.
 * Without WebGL 2, or with reduced motion, it stays empty and the picture behind it shows.
 */
export function RelightCanvas({ scene, className }: { scene: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const look = LOOKS[useTheme().resolvedTheme === "light" ? "light" : "dark"];
  const target = useRef({ lamp: REST, ...look });
  const wake = useRef(() => {});

  useEffect(() => {
    Object.assign(target.current, look);
    wake.current();
  }, [look]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = canvas?.parentElement;
    if (!canvas || !area || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stop = new AbortController();
    const { signal } = stop;
    let frame = 0;
    let last = 0;

    createRenderer(canvas, scene, signal).then(
      (renderer) => {
        const now: Lighting = structuredClone({ ...target.current, lamp: START });

        const step = (time: number) => {
          const share = 1 - Math.exp(-Math.min(time - last, 50) / 140);
          last = time;
          const goal = target.current;
          let distance = 0;
          const move = (from: number, to: number) => {
            distance = Math.max(distance, Math.abs(to - from));
            return ease(from, to, share);
          };
          now.lamp = { x: move(now.lamp.x, goal.lamp.x), z: move(now.lamp.z, goal.lamp.z) };
          now.lampColor = now.lampColor.map((c, i) => move(c, goal.lampColor[i])) as Vec3;
          now.fill = now.fill.map((c, i) => move(c, goal.fill[i])) as Vec3;
          renderer.draw(now);
          frame = distance > 0.0005 ? requestAnimationFrame(step) : 0;
        };
        wake.current = () => {
          if (frame) return;
          last = performance.now();
          frame = requestAnimationFrame(step);
        };

        const resize = new ResizeObserver(() => {
          const { clientWidth, clientHeight } = canvas;
          if (!clientWidth || !clientHeight) return;
          const density = Math.min(
            devicePixelRatio,
            2,
            Math.sqrt(MAX_PIXELS / (clientWidth * clientHeight)),
          );
          canvas.width = Math.round(clientWidth * density);
          canvas.height = Math.round(clientHeight * density);
          renderer.draw(now);
          wake.current();
        });
        resize.observe(canvas);
        signal.addEventListener("abort", () => resize.disconnect());

        area.addEventListener(
          "pointermove",
          (event) => {
            const box = canvas.getBoundingClientRect();
            const point = {
              x: (event.clientX - box.left) / box.width,
              y: 1 - (event.clientY - box.top) / box.height,
            };
            target.current.lamp = lampAt(point, cropFor(box.width, box.height));
            wake.current();
          },
          { signal, passive: true },
        );
        canvas.dataset.ready = "";
      },
      (error: unknown) => {
        if (!signal.aborted) console.warn("The movable light is off.", error);
      },
    );

    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, [scene]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`opacity-0 transition-opacity duration-800 data-ready:opacity-100 ${className ?? ""}`}
    />
  );
}
