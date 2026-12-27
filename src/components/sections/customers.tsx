import type { ReactNode } from "react";
import { Marquee } from "@/components/ui/marquee";
import { home } from "@/content/home";

/** Marks of invented brands, drawn for this site. */
const LOGOS: { name: string; mark: ReactNode; className: string }[] = [
  {
    name: "Kiln Street",
    mark: <path d="M3 21V11a9 9 0 0 1 18 0v10h-6v-9a3 3 0 0 0-6 0v9z" />,
    className: "font-wide font-bold tracking-[-0.03em]",
  },
  {
    name: "oat&iron",
    mark: <path d="M2 12a10 10 0 0 1 10-10v20A10 10 0 0 1 2 12zM14 2h8v20h-8z" />,
    className: "font-extrabold tracking-[-0.04em]",
  },
  {
    name: "Nineteen Spoons",
    mark: (
      <path d="M12 1c3 0 5 2.7 5 6 0 2.8-1.4 5-3.5 5.8L14.2 23H9.8l.7-10.2C8.4 12 7 9.8 7 7c0-3.3 2-6 5-6z" />
    ),
    className: "font-light",
  },
  {
    name: "Harbor Knit",
    mark: (
      <path
        d="M2 7l5 4 5-4 5 4 5-4M2 14l5 4 5-4 5 4 5-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
    ),
    className: "font-semibold tracking-[-0.01em]",
  },
  {
    name: "Little Vessel",
    mark: <path d="M8 2h8v3c0 2 5 4.5 5 10 0 4-3 7-6 7H9c-3 0-6-3-6-7C3 9.5 8 7 8 5z" />,
    className: "font-wide font-medium tracking-[-0.04em]",
  },
  {
    name: "Fen + Fold",
    mark: <path d="M2 4l9 4v13l-9-4zM22 4l-9 4v13l9-4z" />,
    className: "font-black tracking-[-0.03em]",
  },
  {
    name: "Pedal & Pine",
    mark: <path d="M12 1l8 13h-6v9h-4v-9H4z" />,
    className: "font-medium",
  },
];

export function Customers() {
  return (
    <section className="pt-16 pb-20 md:pt-20">
      <h2 className="px-5 text-center text-muted">{home.customers}</h2>
      <div className="mt-10">
        <Marquee>
          {LOGOS.map(({ name, mark, className }) => (
            <span key={name} className={`flex items-center gap-3 text-2xl ${className}`}>
              <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-7">
                {mark}
              </svg>
              {name}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
