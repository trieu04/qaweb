import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", {
  variants: {
    tone: {
      neutral: "bg-brand-cream text-brand-ink",
      accent: "bg-brand-primary/15 text-brand-primary-muted",
      success: "bg-status-success/12 text-status-success",
      outline: "border border-brand-border bg-white text-brand-ink"
    }
  },
  defaultVariants: {
    tone: "neutral"
  }
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
