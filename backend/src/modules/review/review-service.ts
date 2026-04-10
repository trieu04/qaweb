import { randomUUID } from "node:crypto";

import { z } from "zod";

import { AppError } from "../../lib/errors.js";
import { optionalTrimmedString, parseWithSchema } from "../../lib/validation.js";
import { getDatabase } from "../../db/connection.js";
import { getAverageRatingForBook, insertReviewEntry, listReviewEntries, updateBookRatingSnapshot } from "../../db/queries/review-queries.js";
import { writeAuditEvent } from "../safety/audit-service.js";

const createReviewSchema = z.object({
  bookId: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5),
  headline: optionalTrimmedString(120),
  body: z.string().trim().min(20, "Nội dung đánh giá phải có ít nhất 20 ký tự.").max(2000, "Nội dung đánh giá không được vượt quá 2000 ký tự."),
});

export function createReview(actorId: string | null, payload: unknown) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để viết đánh giá.");
  }

  const actor = getDatabase().prepare(`SELECT id FROM user_profiles WHERE id = ? AND is_active = 1`).get(actorId) as { id: string } | undefined;

  if (!actor) {
    throw new AppError("UNAUTHORIZED", "Không tìm thấy thành viên hiện tại.");
  }

  const parsed = parseWithSchema(createReviewSchema, payload);
  const book = getDatabase().prepare(`SELECT id FROM book_listings WHERE id = ?`).get(parsed.bookId) as { id: string } | undefined;

  if (!book) {
    throw new AppError("NOT_FOUND", "Không tìm thấy đầu sách để đánh giá.");
  }

  const existingReview = getDatabase()
    .prepare(`SELECT id FROM review_entries WHERE reviewer_id = ? AND book_id = ?`)
    .get(actorId, parsed.bookId) as { id: string } | undefined;

  if (existingReview) {
    throw new AppError("CONFLICT", "Bạn đã đánh giá đầu sách này rồi.");
  }

  const now = new Date().toISOString();
  const review = {
    id: randomUUID(),
    reviewerId: actorId,
    bookId: parsed.bookId,
    rating: parsed.rating,
    headline: parsed.headline ?? null,
    body: parsed.body,
    createdAt: now,
    updatedAt: now,
    likeCount: 0,
    commentCount: 0,
  };

  insertReviewEntry(review);
  updateBookRatingSnapshot(parsed.bookId, getAverageRatingForBook(parsed.bookId));

  writeAuditEvent({
    actorId,
    action: "review.created",
    resourceType: "review_entry",
    resourceId: review.id,
    metadata: { bookId: parsed.bookId, rating: parsed.rating },
  });

  return { statusCode: 201, body: review };
}

export function getReviews(_actorId: string | null, filter?: string) {
  return {
    items: listReviewEntries(filter),
  };
}
