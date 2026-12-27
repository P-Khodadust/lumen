"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";

/** Questions that open one at a time. The browser's page search also finds closed answers. */
export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <AccordionPrimitive.Root hiddenUntilFound className="grid gap-2">
      {items.map(({ question, answer }) => (
        <AccordionPrimitive.Item key={question} className="rounded-panel bg-raised">
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-6 rounded-panel px-5 py-5 text-left text-lg font-medium md:px-7 md:py-6">
              {question}
              <Plus
                aria-hidden
                className="size-5 shrink-0 transition-transform duration-320 group-data-panel-open:rotate-45 motion-reduce:transition-none"
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-320 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
            <p className="max-w-[62ch] px-5 pb-6 text-pretty text-muted md:px-7">{answer}</p>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
