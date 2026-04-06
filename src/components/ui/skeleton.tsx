import { cn } from "@/lib/utils";

function Skeleton({ className, shimmer = true, ...props }: React.HTMLAttributes<HTMLDivElement> & { shimmer?: boolean }) {
  return (
    <div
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
  );
}

export { Skeleton };
