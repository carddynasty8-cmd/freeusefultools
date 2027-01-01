import { LinkedText } from "@/components/common/LinkedText";
import { ToolGrid } from "@/components/tools/ToolGrid";
import type { ToolGuide } from "@/data/tool-guides";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Tool, ToolFaq as ToolFaqItem } from "@/types/tool";

export function PracticalGuide({ tool, guide }: { tool: Tool; guide: ToolGuide | undefined }) {
  if (!guide) return null;
  const titleId = `guide-${tool.slug}`;
  return (
    <section aria-labelledby={titleId} className="min-w-0 space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
          Practical guide
        </p>
        <h2 id={titleId} className="text-2xl font-bold text-foreground">
          Get better results with {tool.name}
        </h2>
      </div>
      <div className="space-y-5 rounded-2xl border bg-card p-5 text-sm leading-relaxed text-muted-foreground sm:p-6">
        <div>
          <h3 className="mb-2 text-base font-semibold text-foreground">When to use it</h3>
          <p>
            <LinkedText text={guide.purpose} />
          </p>
        </div>
        <div className="rounded-xl border bg-secondary p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Worked example
          </p>
          <h3 className="mb-2 text-base font-semibold text-foreground">{guide.example.title}</h3>
          <p>
            <LinkedText text={guide.example.text} />
          </p>
        </div>
        <div>
          <h3 className="mb-2 text-base font-semibold text-foreground">Tips and common mistakes</h3>
          <ul className="list-disc space-y-2 pl-5">
            {guide.tips.map((tip) => (
              <li key={tip}>
                <LinkedText text={tip} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 text-base font-semibold text-foreground">
            What to check before you finish
          </h3>
          <p>
            <LinkedText text={guide.notes} />
          </p>
        </div>
      </div>
    </section>
  );
}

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
            <AccordionContent
              forceMount
              className="text-sm leading-relaxed text-muted-foreground [[data-state=closed]_&]:hidden"
            >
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
