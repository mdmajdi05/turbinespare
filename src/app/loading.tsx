/** Provides a lightweight loading state while route content is being prepared. */
export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-[1320px] items-center justify-center px-6 py-16" aria-busy="true" aria-live="polite">
      <div className="w-full max-w-xl  space-y-4">
        <div className="h-4 w-28 rounded bg-border" />
        <div className="h-8 w-3/4 rounded bg-border" />
        <div className="h-4 w-full rounded bg-border" />
        <div className="h-4 w-5/6 rounded bg-border" />
        <span className="sr-only">Loading page content…</span>
      </div>
    </div>
  );
}
