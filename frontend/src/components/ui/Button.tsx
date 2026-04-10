import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "focus-ring inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-brand-primary px-5 py-3 text-white hover:bg-brand-primary-muted",
        secondary: "bg-brand-secondary px-5 py-3 text-white hover:opacity-90",
        ghost: "border border-brand-border bg-white px-5 py-3 text-brand-ink hover:bg-brand-cream",
        subtle: "bg-brand-cream px-4 py-2.5 text-brand-secondary hover:bg-brand-background"
      },
      size: {
        sm: "text-sm",
        md: "text-base",
        lg: "text-lg"
      },
      fullWidth: {
        true: "w-full",
        false: "w-auto"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false
    }
  }
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, fullWidth, type = "button", ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, fullWidth }), className)} type={type} {...props} />;
}
