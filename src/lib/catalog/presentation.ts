import type { PartItem } from '@/types/catalog';

/** Returns the source description or a neutral summary built only from the catalogue fields. */
export function getPartDescription(part: Pick<PartItem, 'description' | 'title' | 'part' | 'oem' | 'cat'>): string {
  const description = part.description.trim();
  if (description) return description;

  return `${part.title} is listed in the TurbineSpare catalogue under ${part.cat} for OEM reference ${part.part} from ${part.oem}. Confirm equipment application and supply details through an RFQ.`;
}
