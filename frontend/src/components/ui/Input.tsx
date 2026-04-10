import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export function Input({ className, id, label, hint, ...props }: InputProps) {
  const inputId = id ?? props.name ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <label className="flex w-full flex-col gap-2 text-sm font-medium text-brand-ink" htmlFor={inputId}>
      {label ? <span>{label}</span> : null}
      <input
        className={cn(
          "focus-ring w-full rounded-[16px] border border-brand-border bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-ink-muted",
          className
        )}
        id={inputId}
        {...props}
      />
      {hint ? <span className="text-xs font-normal text-brand-ink-muted">{hint}</span> : null}
    </label>
  );
}
