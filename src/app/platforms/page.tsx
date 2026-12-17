import type { Metadata } from 'next';
import { InternalLinksBlock } from '@/components/ui/InternalLinksBlock';
import { CORE_INTERNAL_LINKS } from '@/lib/seo/internal-links';
import { PlatformsClient } from '@/components/sections/PlatformsClient';
import { FaqSection } from '@/components/seo/FaqSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { createBreadcrumbSchema, createItemListSchema } from '@/lib/seo/schema';
import { PLATFORMS } from '@/lib/catalog/product-content';

import FAQS from '@/data/faqs.json';

export const metadata: Metadata = {
  title: 'Gas Turbine Platforms & Control Systems | TurbineSpare',
  description:
    'Explore catalogue platform references for GE heavy-duty and LM-series turbines, Siemens SGT and Alstom units, plus legacy controls and vibration-monitoring systems.',
  alternates: { canonical: '/platforms' },
};

export default function PlatformsPage() {
  const platformList = createItemListSchema(
    'TurbineSpare turbine and control-system platforms',
    PLATFORMS.map((platform) => ({
      name: `${platform.tag}: ${platform.title}`,
      path: `/platforms/${platform.slug}`,
      description: platform.description,
    }))
  );

  return (
    <>
      <StructuredData
        data={[
          createBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Platforms', path: '/platforms' },
          ]),
          platformList,
        ]}
      />
      <PlatformsClient />
      <div className="mx-auto w-full max-w-[1320px] px-6 pb-10">
        <InternalLinksBlock links={CORE_INTERNAL_LINKS} />
        <FaqSection questions={FAQS.platforms} variables={{ 'PLATFORMS.length': PLATFORMS.length }} />
      </div>
    </>
  );
}