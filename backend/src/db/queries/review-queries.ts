import { getDatabase } from "../connection.js";

export type ReviewInsert = {
  id: string;
  reviewerId: string;
  bookId: string;
  rating: number;
  headline: string | null;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export function insertReviewEntry(input: ReviewInsert) {
  getDatabase()
    .prepare(
      `INSERT INTO review_entries (
        id, reviewer_id, book_id, rating, headline, body, created_at, updated_at, like_count, comment_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`
    )
    .run(input.id, input.reviewerId, input.bookId, input.rating, input.headline, input.body, input.createdAt, input.updatedAt);
}

export function listReviewEntries(filter?: string) {
  const rows = getDatabase()
    .prepare(
      `SELECT id, reviewer_id, book_id, rating, headline, body, created_at, updated_at, like_count, comment_count
       FROM review_entries
       ORDER BY created_at DESC, id ASC`
    )
    .all() as Array<{
      id: string;
      reviewer_id: string;
      book_id: string;
      rating: number;
      headline: string | null;
      body: string;
      created_at: string;
      updated_at: string;
      like_count: number;
      comment_count: number;
    }>;

  void filter;

  return rows.map((row) => ({
    id: row.id,
    reviewerId: row.reviewer_id,
    bookId: row.book_id,
    rating: row.rating,
    headline: row.headline,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    likeCount: row.like_count,
    commentCount: row.comment_count,
  }));
}

export function getAverageRatingForBook(bookId: string) {
  const row = getDatabase()
    .prepare(`SELECT AVG(rating) AS average_rating FROM review_entries WHERE book_id = ?`)
    .get(bookId) as { average_rating: number | null };

  return row.average_rating ?? 0;
}

export function updateBookRatingSnapshot(bookId: string, ratingSnapshot: number) {
  getDatabase()
    .prepare(`UPDATE book_listings SET rating_snapshot = ? WHERE id = ?`)
    .run(ratingSnapshot, bookId);
}
