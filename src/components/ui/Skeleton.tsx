interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

export function SkeletonText({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`flex flex-col gap-2.5 ${className}`}>
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          className="skeleton block h-3.5"
          style={{ width: i === lines - 1 ? "62%" : "100%" }}
        />
      ))}
    </span>
  );
}

/** Table-shaped skeleton used while list data is loading. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading data"
      className="card overflow-hidden"
    >
      <div className="border-b border-mist-soft bg-ivory/70 px-4 py-3.5">
        <span className="skeleton block h-3 w-2/5" />
      </div>
      <div className="divide-y divide-mist-soft">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <span className="skeleton h-8 w-8 shrink-0 rounded-lg" />
            <span className="skeleton h-3.5 flex-[2.4]" />
            <span className="skeleton hidden h-3.5 flex-1 sm:block" />
            <span className="skeleton hidden h-6 w-20 rounded-full sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Stat-card shaped skeletons for dashboard headers. */
export function StatSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading statistics"
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="skeleton h-11 w-11 rounded-xl" />
            <span className="skeleton h-5 w-16 rounded-full" />
          </div>
          <span className="skeleton mt-5 block h-8 w-24" />
          <span className="skeleton mt-2.5 block h-3.5 w-32" />
        </div>
      ))}
    </div>
  );
}
