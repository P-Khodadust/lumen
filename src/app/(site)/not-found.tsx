import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center py-32">
      <h1 className="headline font-semibold">There is no page here</h1>
      <p className="mt-4 max-w-[44ch] text-lg text-muted">
        The link may be old, or the address has a typo in it.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-8" })}>
        Go to the home page
      </Link>
    </div>
  );
}
