import { Button } from "./Button";
import { Card } from "./Card";

interface ErrorStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ErrorState({ title, description, actionLabel = "Thử lại", onAction }: ErrorStateProps) {
  return (
    <Card className="flex flex-col items-start gap-4 border-status-danger/30 p-6">
      <span className="text-sm font-semibold uppercase tracking-[0.24em] text-status-danger">Cần kiểm tra</span>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-brand-ink">{title}</h3>
        <p className="text-brand-ink-muted">{description}</p>
      </div>
      <Button onClick={onAction} variant="ghost">{actionLabel}</Button>
    </Card>
  );
}
