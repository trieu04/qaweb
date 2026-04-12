import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { RatingStars } from "@/components/ui/RatingStars";
import { formatDateLabel } from "@/lib/utils";
import type { BookListing, ReviewEntry, UserProfile } from "@/lib/types";

export function ReviewCard({
  review,
  reviewer,
  book,
  actionsDisabled = false,
  onToggleLike,
}: {
  review: ReviewEntry;
  reviewer: UserProfile;
  book: BookListing;
  actionsDisabled?: boolean;
  onToggleLike?: (reviewId: string) => void;
}) {
  return (
    <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-7 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={reviewer.displayName} src={reviewer.avatarUrl} />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-brand-ink">{reviewer.displayName}</h2>
            <p className="text-sm text-brand-ink-muted">{formatDateLabel(review.createdAt)}</p>
          </div>
        </div>
        <RatingStars value={review.rating} />
      </div>
      <div className="mt-5 space-y-3">
        <h3 className="text-[1.4rem] font-semibold text-brand-ink">{review.headline ?? "Đánh giá từ cộng đồng"}</h3>
        <p className="leading-8 text-brand-ink-muted">{review.body}</p>
      </div>
      <div className="mt-6 rounded-[24px] bg-white p-4 shadow-[0_10px_24px_rgba(49,49,49,0.06)] ring-1 ring-[#f1ece3]">
        <div className="flex items-center gap-4">
          <img alt={book.title} className="h-24 w-18 rounded-[16px] object-cover" src={book.coverImageUrl} />
          <div className="space-y-2">
            <h4 className="text-lg font-semibold text-brand-ink">{book.title}</h4>
            <p className="text-sm text-brand-ink-muted">{book.author}</p>
            <Badge tone="success">{book.genre}</Badge>
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-4 text-sm text-brand-ink-muted">
        <Button className="flex items-center gap-2 rounded-full px-3 py-1 " disabled={actionsDisabled} onClick={() => onToggleLike?.(review.id)} type="button"><Heart className="h-4 w-4" /> {review.likeCount}</Button>
        <span className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /> {review.commentCount}</span>
        <Button className="rounded-full px-4 py-2 text-sm" disabled={actionsDisabled} variant="ghost"><Share2 className="h-4 w-4" /> Chia sẻ</Button>
      </div>
    </Card>
  );
}
