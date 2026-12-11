import { serializeSafeJsonLd } from '@/lib/security/sanitize';

type StructuredDataProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
};

/** Renders safely serialized JSON-LD for search and answer engines. */
export function StructuredData({ data }: StructuredDataProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(data) }}
    />
  );
}
