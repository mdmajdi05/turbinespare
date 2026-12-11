'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Cog } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  sizes?: string;
  priority?: boolean;
}

/** Displays an optimized local image and an accessible fallback when it cannot load. */
export function ResilientImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const wrapperClassName = `relative isolate overflow-hidden ${className}`;

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-background p-4 text-center text-muted ${wrapperClassName}`}
      >
        <Cog className="h-7 w-7 text-muted" aria-hidden="true" />
        <span className="line-clamp-2 text-xs font-medium">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onError={() => setFailed(true)}
        className="object-cover"
      />
    </div>
  );
}
