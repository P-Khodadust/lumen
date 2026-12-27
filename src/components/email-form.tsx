"use client";

import { cn } from "cn";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

/**
 * Checks an email address and then says that this is a demo. Nothing is sent or saved.
 * To make it real, send the address to a route handler where `setState("done")` is.
 */
export function EmailForm({ button, className }: { button: string; className?: string }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"open" | "invalid" | "done">("open");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const input = inputRef.current!;
    if (input.validity.valid) return setState("done");
    setState("invalid");
    input.focus();
  };

  return (
    <form noValidate onSubmit={submit} className={cn("w-full max-w-120", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        Email address
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          ref={inputRef}
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder="name@example.com"
          aria-invalid={state === "invalid"}
          aria-describedby={`${id}-message`}
          onChange={() => setState("open")}
          className="h-12 min-w-56 flex-1 rounded-control border border-control bg-ground px-4 text-ink placeholder:text-muted aria-invalid:border-2 aria-invalid:border-current"
        />
        <Button type="submit">{button}</Button>
      </div>
      <p id={`${id}-message`} role="status" className="mt-3 min-h-6 text-sm">
        {state === "invalid" && "Enter an address like name@example.com."}
        {state === "done" && "This is a demo, so your address was not sent or saved."}
      </p>
    </form>
  );
}
