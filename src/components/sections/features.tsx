import { cn } from "cn";
import type { ReactNode } from "react";
import { Colors } from "@/components/features/colors";
import { Compare } from "@/components/features/compare";
import { Folder } from "@/components/features/folder";
import { Sizes } from "@/components/features/sizes";
import { Warmth } from "@/components/features/warmth";
import type { EditableHome } from "@/content/home";

function Tile({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <li className={cn("isolate flex flex-col gap-6 rounded-panel bg-raised p-6 md:p-8", className)}>
      <div>
        <h3 className="text-2xl font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="mt-2 max-w-[44ch] text-pretty text-muted">{text}</p>
      </div>
      {children}
    </li>
  );
}

/** Every tile is a small working piece of the product. */
export function Features({
  headline,
  compare,
  warmth,
  folder,
  sizes,
  colors,
}: EditableHome["features"]) {
  return (
    <section id="features" className="wrap py-20 md:py-32">
      <h2 className="headline max-w-[18ch]">{headline}</h2>
      <ul className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-12 lg:gap-6">
        <li className="relative isolate flex min-h-120 flex-col overflow-hidden rounded-panel lg:col-span-7 lg:row-span-2">
          <Compare />
          <div className="pointer-events-none relative m-3 w-fit rounded-control bg-ground px-4 py-3 md:m-4">
            <h3 className="text-2xl font-semibold tracking-[-0.01em]">{compare.title}</h3>
            <p className="mt-1 text-muted">{compare.text}</p>
          </div>
        </li>
        <Tile {...warmth} className="lg:col-span-5">
          <Warmth />
        </Tile>
        <Tile {...folder} className="lg:col-span-5">
          <Folder />
        </Tile>
        <Tile {...sizes} className="lg:col-span-5">
          <Sizes />
        </Tile>
        <Tile {...colors} className="lg:col-span-7">
          <Colors />
        </Tile>
      </ul>
    </section>
  );
}
