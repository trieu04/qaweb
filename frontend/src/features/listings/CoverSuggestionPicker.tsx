import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { BookCoverSuggestion } from "@/lib/types";

const loadingSuggestionIds = ["loading-cover-a", "loading-cover-b"];

const confidenceLabels: Record<BookCoverSuggestion["confidenceLabel"], string> = {
  high: "Khớp cao",
  medium: "Khớp vừa",
  low: "Cần kiểm tra lại",
};

const confidenceTone: Record<BookCoverSuggestion["confidenceLabel"], "success" | "accent" | "outline"> = {
  high: "success",
  medium: "accent",
  low: "outline",
};

interface CoverSuggestionPickerProps {
  suggestions: BookCoverSuggestion[];
  selectedSuggestionId?: string;
  onSelect: (suggestion: BookCoverSuggestion) => void;
  onSelectManual: () => void;
  title: string;
  errorMessage?: string | null;
  isLoading?: boolean;
}

export function CoverSuggestionPicker({
  suggestions,
  selectedSuggestionId,
  onSelect,
  onSelectManual,
  title,
  errorMessage,
  isLoading = false,
}: CoverSuggestionPickerProps) {
  if (isLoading) {
    return (
      <Card className="flex flex-col gap-4 p-5 md:p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Bước 2 · Chọn bìa gợi ý</p>
        <p className="text-sm leading-7 text-brand-ink-muted">Bookflow đang tìm ảnh bìa phù hợp cho tiêu đề bạn vừa nhập.</p>
        <div className="grid gap-3 md:grid-cols-2">
          {loadingSuggestionIds.map((itemId) => (
            <div className="animate-pulse rounded-[24px] border border-brand-border bg-brand-cream/45 p-4" key={itemId}>
              <div className="h-48 rounded-[18px] bg-white/80" />
              <div className="mt-4 h-4 w-24 rounded-full bg-white/80" />
              <div className="mt-3 h-4 w-3/4 rounded-full bg-white/70" />
              <div className="mt-2 h-4 w-1/2 rounded-full bg-white/70" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Card className="flex flex-col gap-3 border-status-danger/25 p-5 md:p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-status-danger">Không tải được gợi ý</p>
        <p className="text-sm leading-7 text-brand-ink-muted">{errorMessage}</p>
      </Card>
    );
  }

  if (suggestions.length === 0) {
    return (
      <Card className="flex flex-col gap-4 p-5 md:p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Bước 2 · Chưa có gợi ý bìa</p>
        <div className="rounded-[22px] bg-brand-cream/55 px-4 py-4 text-sm leading-7 text-brand-ink-muted">
          Chưa tìm thấy ảnh bìa phù hợp cho <span className="font-semibold text-brand-ink">{title}</span>. Bạn vẫn có thể tiếp tục với tiêu đề này và bổ sung ảnh thật của sách ở bước tiếp theo.
        </div>
        <button className="focus-ring rounded-[20px] border border-brand-border bg-white px-4 py-3 text-left text-sm font-semibold text-brand-secondary" onClick={onSelectManual} type="button">
          Tiếp tục không dùng ảnh bìa gợi ý
        </button>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-4 p-5 md:p-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Bước 2 · Chọn bìa gợi ý</p>
        <p className="text-sm leading-7 text-brand-ink-muted">Những gợi ý này chỉ để hỗ trợ nhanh. Bạn vẫn có thể giữ nguyên tiêu đề và chỉnh lại metadata theo cuốn sách thật của mình.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
        {suggestions.map((suggestion) => {
          const isSelected = selectedSuggestionId === suggestion.id;

          return (
            <button
              className={cn(
                "focus-ring overflow-hidden rounded-[24px] border bg-white text-left transition-colors",
                isSelected ? "border-brand-primary shadow-[0_14px_34px_rgba(209,122,34,0.16)]" : "border-brand-border hover:bg-brand-cream/35"
              )}
              key={suggestion.id}
              onClick={() => onSelect(suggestion)}
              type="button"
            >
              <div className="grid gap-4 p-4 sm:grid-cols-[8.5rem_1fr] sm:items-start">
                <div className="overflow-hidden rounded-[18px] bg-brand-cream/60">
                  {suggestion.coverImageUrl ? (
                    <img alt={suggestion.sourceTitle ?? title} className="aspect-[0.74] w-full object-cover" src={suggestion.coverImageUrl} />
                  ) : (
                    <div className="flex aspect-[0.74] items-center justify-center px-4 text-center text-sm font-semibold text-brand-primary">
                      Chưa có ảnh bìa
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={confidenceTone[suggestion.confidenceLabel]}>{confidenceLabels[suggestion.confidenceLabel]}</Badge>
                    {isSelected ? <Badge tone="accent">Đang chọn</Badge> : null}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-brand-ink">{suggestion.sourceTitle ?? title}</p>
                    {suggestion.subtitle ? <p className="mt-1 text-sm text-brand-ink-muted">{suggestion.subtitle}</p> : null}
                  </div>
                  <div className="grid gap-1 text-sm text-brand-ink-muted">
                    <p><span className="font-semibold text-brand-ink">Tác giả:</span> {suggestion.author ?? "Bạn sẽ tự bổ sung"}</p>
                    <p><span className="font-semibold text-brand-ink">Thể loại:</span> {suggestion.genre ?? "Bạn sẽ tự bổ sung"}</p>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <button className="focus-ring rounded-[20px] border border-dashed border-brand-border bg-brand-background/60 px-4 py-3 text-left text-sm font-semibold text-brand-secondary" onClick={onSelectManual} type="button">
        Không dùng gợi ý nào, mình sẽ tiếp tục với ảnh thật của sách
      </button>
    </Card>
  );
}
