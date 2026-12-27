"use client";

import { cn } from "cn";
import Link from "next/link";
import { useState } from "react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { buttonVariants } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { home } from "@/content/home";
import { signUp } from "@/content/site";

const PERIODS: { value: "monthly" | "yearly"; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

/** The plan in the middle stands in the light: it has the colors of the other theme. */
const LIT = 1;

export function Pricing() {
  const { headline, note, plans } = home.pricing;
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  return (
    <section id="pricing" className="wrap py-20 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
        <h2 className="headline max-w-[14ch]">{headline}</h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="text-muted">{note}</p>
          <div className="rounded-control bg-raised">
            <Segmented
              label="How you pay"
              options={PERIODS}
              value={period}
              onChange={setPeriod}
            />
          </div>
        </div>
      </div>
      <ul className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-3 lg:gap-6">
        {plans.map(({ name, text, details, ...price }, index) => (
          <li
            key={name}
            className={cn(
              "flex flex-col rounded-panel p-6 md:p-8",
              index === LIT ? "bg-ink text-ground" : "bg-raised",
            )}
          >
            <h3 className="text-2xl font-semibold tracking-[-0.01em]">{name}</h3>
            <p className={cn("mt-1", index !== LIT && "text-muted")}>{text}</p>
            <p className="mt-8 flex items-baseline gap-2">
              <span className="font-wide text-[3.5rem]/none font-semibold tracking-[-0.04em]">
                $<AnimatedNumber value={price[period]} />
              </span>
              a month
            </p>
            <p className={cn("mt-2 text-sm", index !== LIT && "text-muted")}>
              {period === "yearly"
                ? `$${(price.yearly * 12).toLocaleString("en")} once a year`
                : "Paid every month"}
            </p>
            <dl className="mt-8 mb-8 grid gap-3">
              {Object.entries(details).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className={cn(index !== LIT && "text-muted")}>{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={signUp.href}
              className={cn(
                buttonVariants({ variant: "quiet" }),
                "mt-auto",
                index === LIT && "hover:bg-ground/85",
              )}
            >
              Start with {name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
