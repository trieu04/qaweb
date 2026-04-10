import { getDatabase } from "../../db/connection.js";
import { deleteReviewLike, getReviewLikeCount, incrementReviewLikeCount, insertReviewLike, reviewLikeExists } from "../../db/queries/review-like-queries.js";
import { AppError } from "../../lib/errors.js";
import { writeAuditEvent } from "../safety/audit-service.js";

export function toggleReviewLike(actorId: string | null, reviewId: string) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để tương tác với đánh giá.");
  }

  const actor = getDatabase().prepare(`SELECT id FROM user_profiles WHERE id = ? AND is_active = 1`).get(actorId) as { id: string } | undefined;

  if (!actor) {
    throw new AppError("UNAUTHORIZED", "Không tìm thấy thành viên hiện tại.");
  }

  const review = getDatabase().prepare(`SELECT id FROM review_entries WHERE id = ?`).get(reviewId) as { id: string } | undefined;

  if (!review) {
    throw new AppError("NOT_FOUND", "Không tìm thấy đánh giá.");
  }

  const liked = reviewLikeExists(reviewId, actorId);

  if (liked) {
    deleteReviewLike(reviewId, actorId);
    incrementReviewLikeCount(reviewId, -1);
  } else {
    insertReviewLike(reviewId, actorId, new Date().toISOString());
    incrementReviewLikeCount(reviewId, 1);
  }

  const nextLiked = !liked;
  const likeCount = getReviewLikeCount(reviewId);

  writeAuditEvent({
    actorId,
    action: nextLiked ? "review.liked" : "review.unliked",
    resourceType: "review_entry",
    resourceId: reviewId,
    metadata: { likeCount },
  });

  return {
    reviewId,
    liked: nextLiked,
    likeCount,
  };
}
