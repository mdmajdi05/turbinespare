import { Minus, Plus } from 'lucide-react';
import { StructuredData } from '@/components/seo/StructuredData';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

export interface FaqEntry {
  question: string;
  answer: string;
}

interface FaqSectionProps {
  questions: FaqEntry[];
  title?: string;
  description?: string;
  variables?: Record<string, string | number>;
}

/** Renders a restrained accessible accordion and schema that mirrors its visible questions. */
export function FaqSection({
  questions,
  title = 'Frequently Asked Questions',
  description = 'Direct answers to common questions from industrial maintenance and procurement teams.',
  variables = {},
}: FaqSectionProps) {
  if (questions.length === 0) return null;

  const resolveText = (value: string) =>
    Object.entries(variables).reduce((text, [key, replacement]) =>
      text.replaceAll(`{{${key}}}`, String(replacement)), value
    );
  const visibleQuestions = questions.slice(0, 5).map((item) => ({
    question: resolveText(item.question),
    answer: resolveText(item.answer),
  }));
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: visibleQuestions.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <section className="flex flex-col gap-4" aria-labelledby="faq-heading">
      <StructuredData data={faqSchema} />
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-accent">Procurement answers</p>
        <h2 id="faq-heading" className="mt-1 text-2xl font-medium leading-8 text-primary sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      </header>
      <div className="divide-y divide-border border-y border-border bg-surface">
        {visibleQuestions.map((item, index) => (
          <details key={item.question} className="group px-4 py-4 sm:px-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 text-left marker:hidden [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm font-medium leading-6 text-primary sm:text-base">
                {item.question}
              </h3>
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-muted transition-colors group-open:bg-background group-open:text-accent" aria-hidden="true">
                <Plus size={16} className="absolute transition-transform group-open:rotate-90 group-open:opacity-0" />
                <Minus size={16} className="absolute opacity-0 transition-opacity group-open:opacity-100" />
              </span>
            </summary>
            <p className="max-w-4xl pb-2 pr-10 pt-3 text-sm leading-6 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-sm text-muted">Need help with a specific part or equipment reference?</p>
        <RfqTrigger className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-background">
          Request a quote
        </RfqTrigger>
      </div>
    </section>
  );
}
