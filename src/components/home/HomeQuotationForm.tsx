import { ArrowRight } from 'lucide-react';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

/** Replaces the embedded duplicate form with a clear trigger for the site-wide RFQ dialog. */
export function HomeQuotationForm() {
  return (
    <div className="flex flex-col gap-4 lg:col-span-7">
      <div className="border border-border bg-background p-5 sm:p-6">
        <h3 className="text-lg font-medium leading-7 text-primary">Prepare a spare-parts enquiry</h3>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
          Add your contact details, part number, model and required quantity. The RFQ window prepares an email addressed to the TurbineSpare sales desk; you review and send it from your email app.
        </p>
        <RfqTrigger className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
          Request a quotation <ArrowRight size={16} aria-hidden="true" />
        </RfqTrigger>
      </div>
    </div>
  );
}
