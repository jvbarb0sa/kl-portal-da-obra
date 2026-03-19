import { Skeleton } from '@/components/ui/skeleton';

interface PageSkeletonProps {
  variant?: 'dashboard' | 'table' | 'cards';
}

export function PageSkeleton({ variant = 'table' }: PageSkeletonProps) {
  if (variant === 'dashboard') {
    return (
      <div className="p-4 md:p-8 space-y-6 md:space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 md:h-32 rounded-lg" />
          ))}
        </div>
        <div className="space-y-3 md:grid md:grid-cols-3 md:gap-6 md:space-y-0">
          <div className="md:col-span-2 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
          <div className="space-y-3 md:space-y-4">
            <Skeleton className="h-32 md:h-40 rounded-lg" />
            <Skeleton className="h-32 md:h-40 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div className="p-4 md:p-8 space-y-6 md:space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-9 w-24 md:w-32" />
        </div>
        <div className="space-y-3 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:space-y-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 md:h-48 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-9 w-24 md:w-32" />
      </div>
      <Skeleton className="h-10 w-full md:w-64" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
