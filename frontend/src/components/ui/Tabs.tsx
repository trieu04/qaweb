import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string> {
  label: string;
  value: T;
  badge?: string;
}

interface TabsProps<T extends string> {
  label: string;
  items: readonly TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  panels?: Partial<Record<T, ReactNode>>;
}

export function Tabs<T extends string>({ label, items, value, onChange, panels }: TabsProps<T>) {
  return (
    <div className="flex flex-col gap-4">
      <div aria-label={label} className="flex flex-wrap gap-2 rounded-full bg-brand-cream p-2" role="tablist">
        {items.map((item) => {
          const active = item.value === value;

          return (
            <button
              aria-selected={active}
              className={cn(
                "focus-ring rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                active ? "bg-white text-brand-secondary shadow-bookflow-soft" : "text-brand-ink-muted hover:text-brand-ink"
              )}
              key={item.value}
              onClick={() => onChange(item.value)}
              role="tab"
              type="button"
            >
              <span>{item.label}</span>
              {item.badge ? <span className="ml-2 text-xs text-brand-primary-muted">{item.badge}</span> : null}
            </button>
          );
        })}
      </div>
      {panels?.[value] ? <div role="tabpanel">{panels[value]}</div> : null}
    </div>
  );
}
