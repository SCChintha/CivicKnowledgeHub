export function SkeletonCard() {
  return (
    <div
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-civic-indigo/70 p-6 animate-pulse"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-24 rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="h-5 w-28 rounded-full bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-slate-700 mb-3" />
      <div className="space-y-2 mb-4">
        <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="h-16 w-full rounded-lg bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      role="status"
      aria-label="Loading content"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}
