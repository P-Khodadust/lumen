"use client";

import { motion } from "motion/react";
import { useId } from "react";

/** A row of choices where one is always selected. The marker slides to the new choice. */
export function Segmented<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const id = useId();
  return (
    <fieldset className="flex w-fit rounded-control bg-ground p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-10 cursor-pointer items-center rounded-[4px] px-4 text-[15px] font-medium text-muted outline-offset-2 outline-ink transition-colors hover:text-ink has-checked:text-ground has-focus-visible:outline-2"
        >
          <input
            type="radio"
            name={id}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {option.value === value && (
            <motion.span
              layoutId={id}
              transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
              className="absolute inset-0 rounded-[4px] bg-ink"
            />
          )}
          <span className="pointer-events-none relative">{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
