import { cn } from "cn";
import Link from "next/link";
import { LitHeadline } from "@/components/lit-headline";
import { RelightCanvas } from "@/components/relight/relight-canvas";
import type { LOOKS } from "@/components/relight/renderer";
import { buttonVariants } from "@/components/ui/button";
import { home } from "@/content/home";
import { signUp } from "@/content/site";

/** What shows before the movable light starts, and instead of it with reduced motion. */
function Still({ theme, className }: { theme: keyof typeof LOOKS; className: string }) {
  return (
    // Not next/image: the picture is already small, and it needs one size for every screen.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/scenes/still-life/${theme}.webp`}
      alt="A white jug on a red block, with a blue cup and three green pears"
      width={1600}
      height={2025}
      // The browser then skips the still of the other theme.
      loading="lazy"
      className={cn("still", className)}
    />
  );
}

export function Hero() {
  const { headline, text, secondary } = home.hero;
  return (
    <section className="relative flex h-svh min-h-170 touch-pan-y flex-col overflow-hidden bg-raised @container-size">
      <Still theme="dark" className="hidden dark:block" />
      <Still theme="light" className="dark:hidden" />
      <RelightCanvas scene="still-life" className="peer absolute inset-0 size-full" />
      <div className="relative mx-auto w-full max-w-[1760px] px-5 pt-24 md:px-10 md:pt-32 lg:my-auto lg:pt-10 lg:pb-24">
        <LitHeadline className="max-w-[11ch] font-wide text-[clamp(2.375rem,7.5vw,4rem)]/[1.02] font-semibold tracking-[-0.03em] lg:text-[clamp(3.5rem,5.6vw,6.5rem)]/[1.02]">
          {headline}
        </LitHeadline>
        <p className="mt-5 max-w-[38ch] text-base/relaxed text-pretty md:text-lg/relaxed 2xl:text-xl/relaxed">{text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={signUp.href} className={buttonVariants()}>
            {signUp.label}
          </Link>
          <Link href={secondary.href} className={buttonVariants({ variant: "quiet" })}>
            {secondary.label}
          </Link>
        </div>
      </div>
      <p className="pointer-events-none absolute right-[max(2.5rem,calc(50%-840px))] bottom-8 rounded-control bg-ground/85 px-3 py-2 text-sm opacity-0 transition-opacity delay-1000 duration-800 peer-data-ready:opacity-100 max-lg:hidden pointer-coarse:hidden">
        Your cursor is the lamp
      </p>
    </section>
  );
}
