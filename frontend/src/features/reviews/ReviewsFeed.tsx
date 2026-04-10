import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReviewCard } from "@/components/shared/ReviewCard";
import type { BookListing, ReviewEntry, UserProfile } from "@/lib/types";

export interface EnrichedReview {
  review: ReviewEntry;
  reviewer: UserProfile;
  book: BookListing;
}

interface ReviewsFeedProps {
  items: EnrichedReview[];
  trendingBooks: BookListing[];
  actionsDisabled?: boolean;
  onResetFilters?: () => void;
}

export function ReviewsFeed({ items, trendingBooks, actionsDisabled = false, onResetFilters }: ReviewsFeedProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        actionLabel="Xoá bộ lọc"
        description="Không có review nào khớp với từ khoá hoặc bộ lọc hiện tại. Hãy thử mở rộng lựa chọn để khám phá thêm góc nhìn từ cộng đồng Bookflow."
        onAction={onResetFilters}
        title="Chưa tìm thấy review phù hợp"
      />
    );
  }

  return (
    <section className="space-y-6">
      <div className="review-feed-header flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-[1.9rem] font-semibold text-brand-secondary">Bảng tin đánh giá</h2>
          <p className="mt-2 text-brand-ink-muted">Khám phá những ghi chú chân thật từ cộng đồng trước khi quyết định trao đổi.</p>
        </div>
        <Button className="orange-button-shadow rounded-full px-7" disabled={actionsDisabled}>+ Viết đánh giá</Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6">
          {items.map(({ book, review, reviewer }) => (
            <ReviewCard actionsDisabled={actionsDisabled} book={book} key={review.id} review={review} reviewer={reviewer} />
          ))}
        </div>

        <aside className="surface-card h-fit rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
          <h3 className="text-[1.35rem] font-semibold text-brand-secondary">Sách thịnh hành</h3>
          <div className="mt-5 space-y-4">
            {trendingBooks.map((book) => (
              <div className="review-trending-card flex items-center gap-4" key={book.id}>
                <img alt={book.title} className="h-20 w-14 rounded-[14px] object-cover" src={book.coverImageUrl} />
                <div>
                  <p className="font-semibold text-brand-ink">{book.title}</p>
                  <p className="text-sm text-brand-ink-muted">{book.author}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand-primary">{book.genre}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
