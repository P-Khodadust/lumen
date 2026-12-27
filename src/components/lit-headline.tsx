"use client";

import { cn } from "cn";
import { useRef } from "react";
import { useLitHeadline } from "@/hooks/use-lit-headline";

/** The page's main headline, which lights up letter by letter. */
export function LitHeadline({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLitHeadline(ref);
  return (
    <h1 ref={ref} className={cn("unlit", className)}>
      {children}
    </h1>
  );
}
