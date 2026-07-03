import { cn } from "@/lib/utils";

export function Skeleton({ className }) {
  return (
    <div className={cn("bg-bg-elevated rounded-lg animate-pulse", className)} />
  );
}

export function EventCardSkeleton() {
  return (
    <div className="bg-bg-secondary border border-border-subtle rounded-xl overflow-hidden">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-bg-secondary border border-border-subtle rounded-xl p-6 space-y-2">
      <Skeleton className="h-10 w-20" />
      <Skeleton className="h-4 w-28" />
    </div>
  );
}
