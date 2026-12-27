"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;

/** A panel that slides over the page from the right. */
export function SheetContent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-320 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-[min(24rem,100%-3rem)] flex-col bg-ground outline-none transition-transform duration-320 data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none">
        <div className="flex h-19 shrink-0 items-center justify-between pr-4 pl-6">
          <Dialog.Title className="text-muted">{title}</Dialog.Title>
          <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close menu" />}>
            <X aria-hidden />
          </Dialog.Close>
        </div>
        <div className="flex grow flex-col overflow-y-auto overscroll-contain px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  );
}
