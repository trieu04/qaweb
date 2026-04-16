import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface AdultContentWarningProps {
  title?: string;
  description: string;
  className?: string;
}

export function AdultContentWarning({
  title = "Nội dung 18+ đang được hiển thị",
  description,
  className,
}: AdultContentWarningProps) {
  return (
    <Card className={cn("flex flex-col gap-4 border-status-warning/25 bg-brand-card p-5 md:p-6", className)}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-cream text-status-warning">
          <AlertTriangle aria-hidden className="h-5 w-5" />
        </span>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-status-warning">Cảnh báo độ tuổi</p>
          <div className="flex flex-wrap gap-2">
            <Badge tone="outline">18+</Badge>
            <Badge tone="accent">Tài khoản của bạn đủ điều kiện xem</Badge>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-brand-ink md:text-[1.75rem]">{title}</h2>
        <p className="max-w-3xl text-sm leading-7 text-brand-ink-muted md:text-base">{description}</p>
      </div>
    </Card>
  );
}
