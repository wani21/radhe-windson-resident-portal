interface LoadingSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function LoadingSkeleton({ rows = 5, columns = 4, className = '' }: LoadingSkeletonProps) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 overflow-hidden ${className}`}>
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex gap-4">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="h-3 bg-slate-200 rounded-full animate-pulse flex-1" />
        ))}
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="px-4 py-4 flex gap-4 items-center">
            <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse flex-shrink-0" />
            {Array.from({ length: columns - 1 }).map((_, colIdx) => (
              <div
                key={colIdx}
                className="h-3 bg-slate-100 rounded-full animate-pulse flex-1"
                style={{ animationDelay: `${(rowIdx * columns + colIdx) * 50}ms` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 animate-pulse" />
            <div className="space-y-2 flex-1">
              <div className="h-3 bg-slate-200 rounded-full w-3/4 animate-pulse" />
              <div className="h-2.5 bg-slate-100 rounded-full w-1/2 animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
          <div className="h-2 bg-slate-100 rounded-full animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function StatsCardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-slate-100 animate-pulse mb-3" />
          <div className="h-6 bg-slate-200 rounded w-10 animate-pulse mb-2" />
          <div className="h-2.5 bg-slate-100 rounded-full w-16 animate-pulse" />
        </div>
      ))}
    </div>
  );
}

