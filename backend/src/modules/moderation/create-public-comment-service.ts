import { randomUUID } from "node:crypto";

import { z } from "zod";

import { getDatabase, withTransaction } from "../../db/connection.js";
import { insertPublicComment, listPublicCommentsBySurface } from "../../db/queries/moderation-queries.js";
import { AppError } from "../../lib/errors.js";
import { parseWithSchema, vietnameseTextSchema } from "../../lib/validation.js";
import { writeModerationAuditEvent } from "../safety/audit-service.js";
import { screenPublicComment } from "./screen-public-comment-service.js";

import type { PublicCommentSubmissionResult, PublicCommentSurfaceType, PublicCommentView, SafeHandoffNotice } from "./types.js";

const createPublicCommentSchema = z.object({
  surfaceType: z.enum(["listing", "review", "public_feed", "other_public_surface"]),
  surfaceId: z.string().trim().min(1, "Mã bề mặt bình luận không được để trống."),
  body: vietnameseTextSchema
    .min(3, "Bình luận phải có ít nhất 3 ký tự.")
    .max(2000, "Bình luận không được vượt quá 2000 ký tự."),
});

const safeHandoffKeywords = [
  "hẹn gặp",
  "hen gap",
  "gặp ở",
  "gap o",
  "trao đổi trực tiếp",
  "giao sách",
  "giao nhan",
  "giao nhận",
  "ship",
  "pickup",
  "nhận sách",
  "gui sach",
  "gửi sách",
];

function normalizeText(value: string) {
  return value.trim().toLocaleLowerCase("vi-VN");
}

function buildSafeHandoffNotice(body: string): SafeHandoffNotice | null {
  const normalizedBody = normalizeText(body);
  const matchedKeywords = safeHandoffKeywords.filter((keyword) => normalizedBody.includes(keyword));

  if (matchedKeywords.length === 0) {
    return null;
  }

  return {
    message: "Nếu bạn hẹn gặp hoặc giao nhận sách, hãy ưu tiên địa điểm công khai, xác nhận rõ thời gian và giữ liên lạc trong Bookflow khi có thể.",
    matchedKeywords,
  };
}

function assertActiveActor(actorId: string | null) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để gửi bình luận.");
  }

  const actor = getDatabase().prepare(`SELECT id FROM user_profiles WHERE id = ? AND is_active = 1`).get(actorId) as { id: string } | undefined;

  if (!actor) {
    throw new AppError("UNAUTHORIZED", "Không tìm thấy thành viên hiện tại.");
  }

  return actor.id;
}

function resolveListingId(surfaceType: PublicCommentSurfaceType, surfaceId: string) {
  const db = getDatabase();

  if (surfaceType === "listing") {
    const listing = db.prepare(`SELECT id FROM book_listings WHERE id = ?`).get(surfaceId) as { id: string } | undefined;

    if (!listing) {
      throw new AppError("NOT_FOUND", "Không tìm thấy đầu sách để bình luận.");
    }

    return listing.id;
  }

  if (surfaceType === "review") {
    const review = db.prepare(`SELECT id FROM review_entries WHERE id = ?`).get(surfaceId) as { id: string } | undefined;

    if (!review) {
      throw new AppError("NOT_FOUND", "Không tìm thấy nội dung đánh giá để bình luận.");
    }
  }

  return null;
}

function buildSubmissionMessage(visibilityStatus: PublicCommentSubmissionResult["visibilityStatus"]) {
  return visibilityStatus === "pending_review"
    ? "Bình luận của bạn đang chờ duyệt."
    : "Bình luận của bạn đã được đăng công khai.";
}

function mapPublicCommentView(comment: {
  id: string;
  surfaceType: PublicCommentSurfaceType;
  surfaceId: string;
  listingId: string | null;
  authorId: string;
  body: string;
  visibilityStatus: PublicCommentView["visibilityStatus"];
  riskSource: PublicCommentView["riskSource"];
  submittedAt: string;
  updatedAt: string;
}): PublicCommentView {
  return {
    ...comment,
    safeHandoffNotice: buildSafeHandoffNotice(comment.body),
  };
}

export function createPublicComment(actorId: string | null, payload: unknown) {
  const authorId = assertActiveActor(actorId);
  const parsed = parseWithSchema(createPublicCommentSchema, payload);
  const listingId = resolveListingId(parsed.surfaceType, parsed.surfaceId);
  const screening = screenPublicComment(parsed.body);
  const visibilityStatus = screening.category === "review" ? "pending_review" : "published";
  const now = new Date().toISOString();
  const comment = {
    id: randomUUID(),
    surfaceType: parsed.surfaceType,
    surfaceId: parsed.surfaceId,
    listingId,
    authorId,
    body: parsed.body,
    visibilityStatus,
    riskSource: screening.riskSource,
    submittedAt: now,
    updatedAt: now,
  } as const;

  withTransaction(() => {
    insertPublicComment(comment);

    if (visibilityStatus === "pending_review") {
      writeModerationAuditEvent({
        actorId: authorId,
        action: "comment.queued",
        commentId: comment.id,
        metadata: {
          surfaceType: comment.surfaceType,
          surfaceId: comment.surfaceId,
          riskSource: comment.riskSource,
          screeningSignals: screening.signals,
        },
      });
    }
  });

  const result: PublicCommentSubmissionResult = {
    id: comment.id,
    visibilityStatus,
    message: buildSubmissionMessage(visibilityStatus),
    safeHandoffNotice: buildSafeHandoffNotice(parsed.body),
  };

  return {
    statusCode: 201,
    body: result,
  };
}

export function getPublicCommentsForSurface(surfaceType: PublicCommentSurfaceType, surfaceId: string) {
  const comments = listPublicCommentsBySurface(surfaceType, surfaceId);
  return {
    items: comments.map(mapPublicCommentView),
  };
}
