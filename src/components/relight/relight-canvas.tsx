"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { createRenderer, cropFor, fitCanvas, lampAt, LOOKS, REST, type Vec3 } from "./renderer";

/** After loading, the lamp swings to the right and back once, to show that it can move. */
const SWING = { x: 0.95, z: 0.2, duration: 3200 };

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
        const now = structuredClone(target.current);
        const draw = () =>
          renderer.draw({ lamps: [{ ...now.lamp, color: now.lampColor }], fill: now.fill });

        const begin = performance.now();
        let moved = false;
        const pointAt = (lamp: typeof REST) => {
          moved = true;
          target.current.lamp = lamp;
          wake.current();
        };

        const step = (time: number) => {
          const swing = (time - begin) / SWING.duration;
          const swinging = !moved && swing < 1;
          if (swinging) {
            const out = Math.sin(Math.max(swing, 0) * Math.PI);
            target.current.lamp = { x: REST.x + SWING.x * out, z: REST.z + SWING.z * out };
          }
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
          draw();
          frame = swinging || distance > 0.0005 ? requestAnimationFrame(step) : 0;
        };
        wake.current = () => {
          if (frame) return;
          last = performance.now();
          frame = requestAnimationFrame(step);
        };

        const resize = new ResizeObserver(() => {
          if (!fitCanvas(canvas)) return;
          draw();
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
            pointAt(lampAt(point, cropFor(box.width, box.height)));
          },
          { signal, passive: true },
        );
        if (matchMedia("(hover: none)").matches) {
          // Touch screens have no pointer to follow, so scrolling moves the lamp too.
          addEventListener(
            "scroll",
            () => {
              const progress = scrollY / innerHeight;
              if (progress < 1) pointAt({ x: REST.x + progress * 1.6, z: REST.z });
            },
            { signal, passive: true },
          );
        }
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
