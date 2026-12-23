import { LinkedText } from "@/components/common/LinkedText";
import { ToolGrid } from "@/components/tools/ToolGrid";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Tool, ToolFaq as ToolFaqItem } from "@/types/tool";

export function HowItWorks({ title, steps }: { title: string; steps: string[] }) {
  return (
    <section aria-labelledby="how-title">
      <h2 id="how-title" className="text-2xl font-bold text-foreground">
        {title}
      </h2>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step} className="rounded-2xl border bg-card p-5">
            <span className="flex size-8 items-center justify-center rounded-full bg-accent font-display text-sm font-bold text-accent-foreground">
              {index + 1}
            </span>
            <p className="mt-3 text-sm leading-relaxed text-foreground">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ToolFaq({ items }: { items: ToolFaqItem[] }) {
  return (
    <section aria-labelledby="faq-title">
      <h2 id="faq-title" className="text-2xl font-bold text-foreground">
        Frequently asked questions
      </h2>
      <Accordion type="single" collapsible className="mt-4 rounded-2xl border bg-card px-5">
        {items.map((item) => (
          <AccordionItem key={item.question} value={item.question} className="last:border-b-0">
            <AccordionTrigger className="text-left text-base font-medium">
              {item.question}
            </AccordionTrigger>
            <AccordionContent forceMount className="text-sm leading-relaxed text-muted-foreground [[data-state=closed]_&]:hidden">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

/** Sentences that point to the tools people usually need next. */
export function NextSteps({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="next-title">
      <h2 id="next-title" className="text-2xl font-bold text-foreground">
        {title}
      </h2>
      <ul className="mt-4 space-y-3 rounded-2xl border bg-card p-5">
        {items.map((item) => (
          <li key={item} className="text-sm leading-relaxed text-foreground sm:text-base">
            <LinkedText text={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RelatedTools({ tools }: { tools: Tool[] }) {
  if (tools.length === 0) return null;
  return (
    <section aria-labelledby="related-title">
      <h2 id="related-title" className="text-2xl font-bold text-foreground">
        Related tools
      </h2>
      <div className="mt-6">
        <ToolGrid tools={tools} />
      </div>
    </section>
  );
}
