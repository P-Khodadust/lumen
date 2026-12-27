"use client";

import { cn } from "cn";
import { Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { navigation, signUp } from "@/content/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

/** Clear at the top of the page, where it lies on the hero photo, and solid after that. */
export function Header() {
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const update = () => setSolid(scrollY > 16);
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  return (
    <header
      // Stays in place while pages change. See globals.css.
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "fixed inset-x-0 top-0 z-30 transition-colors duration-320",
        solid && "bg-ground",
      )}
    >
      <div className="wrap flex h-19 items-center gap-2">
        <Link href="/" aria-label="Lumen home" className="mr-auto rounded-control py-2">
          <Logo />
        </Link>
        <nav aria-label="Main" className="mr-4 hidden lg:block">
          <ul className="flex">
            {navigation.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={buttonVariants({ variant: "ghost", size: "small" })}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
        <Link
          href={signUp.href}
          className={cn(buttonVariants({ size: "small" }), "ml-2 hidden md:inline-flex")}
        >
          {signUp.label}
        </Link>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden" />
            }
          >
            <Menu aria-hidden />
          </SheetTrigger>
          <SheetContent title="Menu">
            <nav aria-label="Main">
              <ul>
                {navigation.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={closeMenu}
                      className="block rounded-control py-3 font-wide text-2xl font-semibold tracking-[-0.02em]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              href={signUp.href}
              onClick={closeMenu}
              className={cn(buttonVariants(), "mt-auto")}
            >
              {signUp.label}
            </Link>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
