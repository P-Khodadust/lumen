import { AnimatedNumber } from "@/components/ui/animated-number";
import { home } from "@/content/home";

export function Stats() {
  return (
    <section aria-label="Lumen in numbers" className="wrap py-20 md:py-32">
      <p className="max-w-[24ch] font-wide text-[clamp(1.75rem,5.2vw,5.5rem)]/[1.15] font-semibold tracking-[-0.03em] text-muted">
        {home.stats.map(({ before, value, after }) => (
          <span key={before}>
            {before}{" "}
            <strong className="font-semibold text-ink">
              <AnimatedNumber value={value} fromZero />
            </strong>{" "}
            {after}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
