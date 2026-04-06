import * as React from "react";
import { cn } from "@/lib/utils";

const Skeleton = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { shimmer?: boolean }>(
  ({ className, shimmer = true, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "animate-pulse rounded-md bg-muted relative overflow-hidden",
        className
      )}
      {...props}
    >
      {shimmer && (
        <div
          className="absolute inset-0 -translate-x-full"
          style={{
            background: 'linear-gradient(90deg, transparent, hsl(var(--foreground) / 0.04), transparent)',
            animation: 'shimmer 1.8s infinite',
          }}
        />
      )}
    </div>
  )
);
Skeleton.displayName = "Skeleton";

export { Skeleton };
