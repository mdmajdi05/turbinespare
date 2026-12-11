'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { X, ArrowRight, ShieldCheck, Clock, Layers } from 'lucide-react';
import type { PartItem } from '@/types/catalog';
import { getCategoryImage } from '@/lib/catalog/product-content';
import { getPartDescription } from '@/lib/catalog/presentation';
import { ResilientImage } from '@/components/ui/ResilientImage';

interface PartDetailsModalProps {
  part: PartItem | null;
  onClose: () => void;
  onRequestQuote: (part: PartItem) => void;
}

export function PartDetailsModal({ part, onClose, onRequestQuote }: PartDetailsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!part) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [part?.id]);

  if (!part) return null;

  const imgSrc = part.img || getCategoryImage(part.cat);
  const description = getPartDescription(part);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/70 p-4"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="part-modal-title"
        className="bg-surface border border-border rounded-xl max-w-2xl w-full shadow-sm overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
            {part.oem} · {part.cat}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close part specification"
            className="w-9 h-9 rounded-lg bg-background hover:bg-background text-primary flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 bg-background border border-border rounded-2xl p-2.5">
              <ResilientImage
                src={imgSrc}
                alt={part.img ? part.title : `${part.cat} catalogue reference image`}
                className="w-full h-44 object-cover rounded-xl"
              />
            </div>
            <div className="sm:col-span-7 flex flex-col gap-2">
              <div className="font-mono text-xs font-semibold text-muted tabular-nums">
                Part No: {part.part}
              </div>
              <h2 id="part-modal-title" className="text-xl font-semibold text-primary leading-[1.4]">
                {part.title}
              </h2>
              <p className="text-xs text-muted leading-relaxed mt-1">{description}</p>
              <div className="text-xs font-semibold text-accent pt-1">
                Availability and documentation confirmed by quotation
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-background border border-border rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent ">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>OEM &amp; System</span>
              </div>
              <div className="font-semibold text-primary mt-1">
                {part.oem} · {part.cat}
              </div>
            </div>
            <div className="bg-background border border-border rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent ">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Supply Condition</span>
              </div>
              <div className="font-semibold text-primary mt-1">Confirm requested condition by quotation</div>
            </div>
            <div className="bg-background border border-border rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent ">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dispatch &amp; QA</span>
              </div>
              <div className="font-semibold text-primary mt-1">Documentation and destination terms quoted</div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-background border-t border-border flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/products/${encodeURIComponent(part.slug)}`}
            onClick={onClose}
            className="text-xs font-semibold text-accent hover:underline whitespace-nowrap"
          >
            Open Full Spec Page →
          </Link>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface border border-border hover:border-primary text-xs font-semibold text-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onRequestQuote(part)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Request Quote</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
