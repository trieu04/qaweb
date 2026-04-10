import { Button } from "./Button";
import { Card } from "./Card";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-start gap-4 p-6">
      <span className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-primary">Không có dữ liệu</span>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-brand-ink">{title}</h3>
        <p className="text-brand-ink-muted">{description}</p>
      </div>
      {actionLabel ? <Button onClick={onAction} variant="ghost">{actionLabel}</Button> : null}
    </Card>
  );
}
