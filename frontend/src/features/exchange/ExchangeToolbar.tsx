import { Play } from "lucide-react";
import { howItWorksSteps } from "@/features/exchange/homeSections";

interface ExchangeToolbarProps {
  totalCount: number;
  visibleCount: number;
}

export function ExchangeToolbar({ totalCount, visibleCount }: ExchangeToolbarProps) {
  return (
    <div className="space-y-12">
      <section className="surface-card bookflow-shadow-hero rounded-[34px] border-0 bg-white p-6 md:p-9">
        <h1 className="mb-8 text-center text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight tracking-[-0.03em] text-brand-secondary">
          Hướng dẫn nhanh: Cách bắt đầu trao đổi
        </h1>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative aspect-[1.16] overflow-hidden rounded-[28px] placeholder-grid">
            <button
              aria-label="Xem video hướng dẫn trao đổi sách"
              className="focus-ring absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f2e3ce] text-3xl text-brand-primary shadow-lg"
              type="button"
            >
              <Play aria-hidden className="h-8 w-8 fill-current" />
            </button>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-brand-secondary px-3 py-6 text-xs font-semibold uppercase tracking-[0.2em] text-white [writing-mode:vertical-rl]">
              Hướng dẫn
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {howItWorksSteps.map((step) => (
              <div className="space-y-3" key={step.number}>
                <div className="grid h-12 w-12 place-items-center rounded-full bg-[#dfe9df] text-lg font-semibold text-brand-secondary">{step.number}</div>
                <h3 className="text-xl font-semibold text-brand-ink">{step.title}</h3>
                <p className="text-sm leading-7 text-brand-ink-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="text-sm text-brand-ink-muted">
        Hiển thị {visibleCount} trên {totalCount.toLocaleString("vi-VN")} sách
      </p>
    </div>
  );
}
