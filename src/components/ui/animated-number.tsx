"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

const format = (value: number) => Math.round(value).toLocaleString("en");

/**
 * A number that counts to its new value when it changes. With `fromZero` it also counts up
 * the first time it is seen. The real value holds the space, so nothing around it moves.
 */
export function AnimatedNumber({ value, fromZero }: { value: number; fromZero?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 1 });
  const number = useMotionValue(value);
  const text = useTransform(number, format);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return number.jump(value);
    if (fromZero && !seen) return number.jump(0);
    const counting = animate(number, value, {
      duration: fromZero ? 1.6 : 0.5,
      ease: [0.2, 0.7, 0.2, 1],
    });
    return () => counting.stop();
  }, [number, value, fromZero, seen]);

  return (
    <span ref={ref} className="relative inline-block">
      <span className="opacity-0">{format(value)}</span>
      <motion.span aria-hidden className="absolute inset-0">{text}</motion.span>
    </span>
  );
}
