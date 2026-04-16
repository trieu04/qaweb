import { useEffect, useMemo, useState } from "react";
import { CommentStatusNotice } from "@/components/shared/CommentStatusNotice";
import { PublicCommentForm } from "@/components/shared/PublicCommentForm";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReviewCard } from "@/components/shared/ReviewCard";
import { currentUser } from "@/fixtures/users";
import { mergeSurfaceComments, subscribeToStoredPublicComments } from "@/lib/publicCommentSession";
import type { BookListing, PublicComment, ReviewEntry, UserProfile } from "@/lib/types";
import { formatDateLabel } from "@/lib/utils";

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
  onCreateReview?: () => void;
  onToggleLike?: (reviewId: string) => void;
}

export function ReviewsFeed({ items, trendingBooks, actionsDisabled = false, onResetFilters, onCreateReview, onToggleLike }: ReviewsFeedProps) {
  const [surfaceComments, setSurfaceComments] = useState<PublicComment[]>(() => mergeSurfaceComments([], "public_feed", "reviews-feed"));

  const publishedComments = useMemo(
    () => surfaceComments.filter((comment) => comment.visibilityStatus === "published" || comment.visibilityStatus === "restored"),
    [surfaceComments]
  );
  const statusComments = useMemo(
    () => surfaceComments.filter((comment) => comment.visibilityStatus !== "published" && comment.visibilityStatus !== "restored" && comment.authorId === currentUser.id),
    [surfaceComments]
  );

  useEffect(() => {
    setSurfaceComments(mergeSurfaceComments([], "public_feed", "reviews-feed"));

    return subscribeToStoredPublicComments(() => {
      setSurfaceComments(mergeSurfaceComments([], "public_feed", "reviews-feed"));
    });
  }, []);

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
          <p className="mt-2 text-brand-ink-muted">Khám phá những ghi chú chân thật từ cộng đồng trước khi quyết định trao đổi, rồi dùng bình luận công khai để giữ thảo luận an toàn trên bề mặt mở.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button className="orange-button-shadow rounded-full px-7" disabled={actionsDisabled} onClick={onCreateReview}>+ Viết đánh giá</Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6">
          {items.map(({ book, review, reviewer }) => (
            <ReviewCard actionsDisabled={actionsDisabled} book={book} key={review.id} onToggleLike={onToggleLike} review={review} reviewer={reviewer} />
          ))}
        </div>

        <aside className="grid h-fit gap-6">
          <PublicCommentForm
            guidanceMode="auto"
            placeholder="Ví dụ: mình đồng ý với review này, hoặc muốn nhắc thêm một lưu ý an toàn cho khâu trao đổi mà không nêu thông tin riêng tư."
            submitLabel="Gửi bình luận cho bảng tin"
            surfaceId="reviews-feed"
            surfaceLabel="Bảng tin Góc độc giả"
            surfaceType="public_feed"
            title="Bình luận công khai cho bảng tin review"
          />

          <Card className="flex flex-col gap-5 p-6">
            <div className="space-y-2">
              <h3 className="text-[1.35rem] font-semibold text-brand-secondary">Nhịp phản hồi của cộng đồng</h3>
              <p className="text-sm leading-7 text-brand-ink-muted">Những bình luận an toàn sẽ hiện ngay trên bề mặt này. Nếu nội dung cần rà soát thêm, bạn vẫn thấy trạng thái kiểm duyệt của chính mình.</p>
            </div>

            {statusComments.length > 0 ? (
              <div className="grid gap-3">
                {statusComments.map((comment) => (
                  <CommentStatusNotice key={comment.id} message={comment.message} status={comment.visibilityStatus} title={`Cập nhật gần đây · ${comment.body}`} updatedAt={comment.updatedAt} />
                ))}
              </div>
            ) : null}

            {publishedComments.length > 0 ? (
              <div className="grid gap-3">
                {publishedComments.map((comment) => (
                  <div className="rounded-[22px] border border-brand-border bg-white px-4 py-4" key={comment.id}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-brand-ink">{comment.author?.displayName ?? "Thành viên Bookflow"}</p>
                      <span className="text-sm text-brand-ink-muted">{formatDateLabel(comment.updatedAt)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-7 text-brand-ink-muted">{comment.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[22px] bg-brand-cream/45 px-4 py-4 text-sm leading-7 text-brand-ink-muted">
                Chưa có bình luận công khai nào đang hiển thị cho bảng tin review. Hãy giữ góp ý ngắn gọn, tôn trọng và bám đúng ngữ cảnh đọc sách hoặc trao đổi.
              </div>
            )}
          </Card>

          <aside className="surface-card rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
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
        </aside>
      </div>
    </section>
  );
}
