import Link from "next/link";
import { EmailForm } from "@/components/email-form";
import { navigation, newsletter } from "@/content/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="wrap py-16 md:py-20">
      <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr]">
        <Link href="/" aria-label="Lumen home" className="w-fit self-start rounded-control">
          <Logo />
        </Link>
        <nav aria-label="Footer">
          <ul className="grid gap-1">
            {navigation.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-block rounded-control py-1.5 text-muted hover:text-ink"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="md:col-span-2 lg:col-span-1 lg:justify-self-end">
          <h2 className="text-2xl font-semibold tracking-[-0.01em]">{newsletter.headline}</h2>
          <p className="mt-1 mb-6 text-muted">{newsletter.text}</p>
          <EmailForm button="Subscribe" />
        </section>
      </div>
      <p className="mt-16 max-w-[80ch] text-sm/relaxed text-muted">
        Lumen is a fictional product and a portfolio project. Its customers, quotes, numbers and
        prices are invented. The photos are rendered from free 3D models by Poly Haven.
      </p>
    </footer>
  );
}
