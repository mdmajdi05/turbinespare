'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/site';

/** Shows the TurbineSpare brand mark briefly on the first application load. */
export function LogoLoader() {
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    // The root layout remains mounted during App Router navigation, so this runs once per full load.
    const timeoutId = window.setTimeout(() => setMounted(false), 1_350);
    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!mounted) return null;

  return (
    <div
      className="logo-splash"
      role="status"
      aria-label="Loading TurbineSpare"
      aria-live="polite"
      aria-busy="true"
    >
      <Image
        src={SITE_CONFIG.logoSrc}
        alt="TurbineSpare logo"
        width={420}
        height={140}
        priority
        sizes="(max-width: 640px) 76vw, 420px"
        className="logo-splash__image"
      />
      <span className="logo-splash__spinner" aria-hidden="true" />
      <span className="sr-only">Loading website content</span>
    </div>
  );
}
