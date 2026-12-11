import { StructuredData } from '@/components/seo/StructuredData';

export interface HowToStep {
  name: string;
  text: string;
}

/** Renders a concise task guide and matching HowTo structured data. */
export function HowToGuide({
  title,
  description,
  steps,
}: {
  title: string;
  description: string;
  steps: HowToStep[];
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: title,
    description,
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm" aria-labelledby="how-to-heading">
      <StructuredData data={schema} />
      <h2 id="how-to-heading" className="text-lg font-semibold text-primary">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
      <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step.name} className="flex gap-3 rounded-xl border border-border bg-background p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-white">
              {index + 1}
            </span>
            <span>
              <strong className="block text-sm text-primary">{step.name}</strong>
              <span className="mt-1 block text-xs leading-relaxed text-muted">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
