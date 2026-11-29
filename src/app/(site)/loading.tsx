export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8" role="status" aria-live="polite">
      <div className="h-10 w-2/3 animate-pulse rounded bg-mist" />
      <div className="mt-6 h-5 w-1/2 animate-pulse rounded bg-mist" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
