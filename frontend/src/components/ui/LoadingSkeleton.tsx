import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
}

export function LoadingSkeleton({ className, lines = 3 }: LoadingSkeletonProps) {
  return (
    <div className={cn("surface-card flex animate-pulse flex-col gap-3 p-6", className)}>
      {Array.from({ length: lines }, (_, index) => (
        <div className="h-4 rounded-full bg-brand-cream" key={index} style={{ width: `${100 - index * 12}%` }} />
      ))}
    </div>
  );
}
