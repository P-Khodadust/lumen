"use client";

import { useRef } from "react";
import { EmailForm } from "@/components/email-form";
import { home } from "@/content/home";
import { signUp } from "@/content/site";
import { useScrollLit } from "@/hooks/use-scroll-lit";

/** The rose paper of the hero photo, lit from the top left. The same in both themes. */
export function EarlyAccess() {
  const { headline, text } = home.earlyAccess;
  const headlineRef = useRef<HTMLHeadingElement>(null);
  useScrollLit(headlineRef);
  return (
    <section
      id="early-access"
      className="bg-[radial-gradient(120%_140%_at_18%_0%,#f9bccb,#e88ba4_45%,#d06f8a)] text-[#1c1c1c]"
    >
      <div className="wrap py-24 md:py-40">
        <h2
          ref={headlineRef}
          className="max-w-[13ch] font-wide text-[clamp(2.375rem,8vw,8.5rem)]/[1] font-semibold tracking-[-0.04em] [font-kerning:none]"
        >
          {headline}
        </h2>
        <p className="mt-8 max-w-[40ch] text-lg/relaxed text-pretty md:text-xl/relaxed">{text}</p>
        <EmailForm button={signUp.label} className="mt-8" />
      </div>
    </section>
  );
}
