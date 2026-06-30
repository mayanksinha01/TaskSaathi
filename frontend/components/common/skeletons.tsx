import { Skeleton } from '@/components/ui/skeleton';

/** Card-shaped skeleton placeholder. */
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card/60 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className="h-4" style={{ width: `${90 - i * 12}%` }} />
        ))}
      </div>
    </div>
  );
}

/** Full AI Home loading skeleton (used by route-level Suspense/loading). */
export function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
      <CardSkeleton lines={2} />
      <CardSkeleton lines={4} />
      <CardSkeleton lines={3} />
      <CardSkeleton lines={3} />
      <div className="lg:col-span-2">
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
      <CardSkeleton lines={4} />
    </div>
  );
}
