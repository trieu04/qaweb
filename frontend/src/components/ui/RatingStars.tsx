import { cn, formatRating } from "@/lib/utils";

interface RatingStarsProps {
  value: number;
  count?: number;
  compact?: boolean;
}

export function RatingStars({ value, count, compact = false }: RatingStarsProps) {
  const activeStars = Math.round(value);

  return (
    <div className="flex items-center gap-2 text-brand-primary">
      <div aria-hidden className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, index) => (
          <span className={cn(index < activeStars ? "opacity-100" : "opacity-30", compact ? "text-sm" : "text-base")} key={index}>
            ★
          </span>
        ))}
      </div>
      <span className="text-sm font-semibold text-brand-ink">
        {formatRating(value)}
        {count ? <span className="font-normal text-brand-ink-muted"> ({count})</span> : null}
      </span>
    </div>
  );
}
