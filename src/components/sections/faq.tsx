import { Accordion } from "@/components/ui/accordion";
import type { EditableHome } from "@/content/home";

export function Faq({ headline, items }: EditableHome["faq"]) {
  return (
    <section id="faq" className="wrap grid gap-10 pb-20 md:pb-32 lg:grid-cols-[5fr_7fr] lg:gap-6">
      <h2 className="headline max-w-[12ch]">{headline}</h2>
      <Accordion items={items} />
    </section>
  );
}
