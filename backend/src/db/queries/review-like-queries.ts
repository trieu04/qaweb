import { getDatabase } from "../connection.js";

export function reviewLikeExists(reviewId: string, userId: string) {
  const row = getDatabase()
    .prepare(`SELECT review_id FROM review_likes WHERE review_id = ? AND user_id = ?`)
    .get(reviewId, userId) as { review_id: string } | undefined;

  return Boolean(row);
}

export function insertReviewLike(reviewId: string, userId: string, createdAt: string) {
  getDatabase()
    .prepare(`INSERT INTO review_likes (review_id, user_id, created_at) VALUES (?, ?, ?)`)
    .run(reviewId, userId, createdAt);
}

export function deleteReviewLike(reviewId: string, userId: string) {
  getDatabase().prepare(`DELETE FROM review_likes WHERE review_id = ? AND user_id = ?`).run(reviewId, userId);
}

export function incrementReviewLikeCount(reviewId: string, delta: 1 | -1) {
  getDatabase()
    .prepare(`UPDATE review_entries SET like_count = MAX(like_count + ?, 0) WHERE id = ?`)
    .run(delta, reviewId);
}

export function getReviewLikeCount(reviewId: string) {
  const row = getDatabase().prepare(`SELECT like_count FROM review_entries WHERE id = ?`).get(reviewId) as { like_count: number } | undefined;

  return row?.like_count ?? 0;
}
