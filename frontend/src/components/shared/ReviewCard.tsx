import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { RatingStars } from "@/components/ui/RatingStars";
import { formatDateLabel } from "@/lib/utils";
import type { BookListing, ReviewEntry, UserProfile } from "@/lib/types";

export function ReviewCard({ review, reviewer, book }: { review: ReviewEntry; reviewer: UserProfile; book: BookListing }) {
  return (
    <Card className="flex flex-col gap-5 p-6">
      <div className="flex items-center gap-4">
        <Avatar name={reviewer.displayName} src={reviewer.avatarUrl} />
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-brand-ink">{reviewer.displayName}</h2>
          <p className="text-sm text-brand-ink-muted">{formatDateLabel(review.createdAt)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <RatingStars value={review.rating} />
        <Badge tone="outline">{book.title}</Badge>
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-brand-ink">{review.headline ?? "Đánh giá từ cộng đồng"}</h3>
        <p className="leading-7 text-brand-ink-muted">{review.body}</p>
      </div>
      <div className="flex gap-4 text-sm text-brand-ink-muted">
        <span>👍 {review.likeCount}</span>
        <span>💬 {review.commentCount}</span>
        <span>🚩 Báo cáo</span>
      </div>
    </Card>
  );
}
