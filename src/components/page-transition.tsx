import { ViewTransition, type ReactNode } from "react";

/** Between pages the old one goes dark, and light moves over the new one. See globals.css. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
