import { randomUUID } from "node:crypto";

import { z } from "zod";

import { getDatabase, withTransaction } from "../../db/connection.js";
import {
  getBookCoverSuggestionById,
  insertPostedListing,
  upsertAgeVisibilityPolicy,
} from "../../db/queries/listings-queries.js";
import { AppError } from "../../lib/errors.js";
import { optionalTrimmedString, parseWithSchema, vietnameseTextSchema } from "../../lib/validation.js";
import { writeListingAuditEvent } from "../safety/audit-service.js";

import type { BookCoverSuggestionRecord, ListingVisibilityLabel } from "./types.js";

const AGE_POLICY_VERSION = "2026-04-14";

const createPostedListingSchema = z.object({
  title: vietnameseTextSchema.max(200, "Tên sách không được vượt quá 200 ký tự."),
  selectedSuggestionId: z.string().trim().min(1).optional(),
  selectedCoverImageUrl: z.string().trim().url("Ảnh bìa đã chọn không hợp lệ.").optional(),
  photoImageUrls: z.array(z.string().trim().url("Ảnh chụp sách không hợp lệ.")).max(6, "Bạn chỉ có thể thêm tối đa 6 ảnh.").default([]),
  visibilityLabel: z.enum(["public", "restricted_18_plus"]).default("public"),
  author: optionalTrimmedString(160),
  genre: optionalTrimmedString(120),
  condition: optionalTrimmedString(80),
  description: optionalTrimmedString(1000),
  photoGuidanceShownAt: z.string().datetime({ offset: true, message: "Thời điểm hiển thị hướng dẫn ảnh không hợp lệ." }).optional(),
});

function normalizeTitle(title: string) {
  return title.trim().replace(/\s+/g, " ");
}

function normalizeSourceTitle(title: string) {
  return normalizeTitle(title).toLocaleLowerCase("vi");
}

function getActiveUser(id: string) {
  return getDatabase()
    .prepare(`SELECT id FROM user_profiles WHERE id = ? AND is_active = 1`)
    .get(id) as { id: string } | undefined;
}

function resolveSelectedSuggestion(selectedSuggestionId: string | undefined, title: string) {
  if (!selectedSuggestionId) {
    return null;
  }

  const suggestion = getBookCoverSuggestionById(selectedSuggestionId);

  if (!suggestion) {
    throw new AppError("BAD_REQUEST", "Không tìm thấy gợi ý bìa đã chọn.");
  }

  if (normalizeSourceTitle(suggestion.sourceTitle) !== normalizeSourceTitle(title)) {
    throw new AppError("BAD_REQUEST", "Gợi ý bìa đã chọn không khớp với tiêu đề hiện tại.");
  }

  return suggestion;
}

function resolvePhotoGuidanceShownAt(input: { photoGuidanceShownAt?: string | undefined; photoImageUrls: string[] }) {
  if (input.photoGuidanceShownAt) {
    return input.photoGuidanceShownAt;
  }

  if (input.photoImageUrls.length > 0) {
    return new Date().toISOString();
  }

  return null;
}

function buildListingMetadata(input: {
  title: string;
  selectedCoverImageUrl?: string | undefined;
  author?: string | undefined;
  genre?: string | undefined;
  condition?: string | undefined;
  description?: string | undefined;
  photoGuidanceShownAt?: string | undefined;
  photoImageUrls: string[];
  visibilityLabel: ListingVisibilityLabel;
  suggestion: BookCoverSuggestionRecord | null;
}) {
  return {
    title: normalizeTitle(input.title),
    author: input.author ?? input.suggestion?.author ?? "Chưa rõ tác giả",
    genre: input.genre ?? input.suggestion?.genre ?? "Chưa phân loại",
    condition: input.condition ?? "good",
    description: input.description ?? null,
    selectedCoverImageUrl: input.selectedCoverImageUrl ?? input.suggestion?.coverImageUrl ?? null,
    photoImageUrls: input.photoImageUrls,
    photoGuidanceShownAt: resolvePhotoGuidanceShownAt({
      photoGuidanceShownAt: input.photoGuidanceShownAt,
      photoImageUrls: input.photoImageUrls,
    }),
    visibilityLabel: input.visibilityLabel,
  };
}

export function createPostedListing(input: { actorId: string | null; payload: unknown }) {
  if (!input.actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để đăng sách trao đổi.");
  }

  const actor = getActiveUser(input.actorId);

  if (!actor) {
    throw new AppError("UNAUTHORIZED", "Không tìm thấy thành viên hiện tại.");
  }

  const parsed = parseWithSchema(createPostedListingSchema, input.payload);
  const suggestion = resolveSelectedSuggestion(parsed.selectedSuggestionId, parsed.title);
  const listing = buildListingMetadata({
    ...parsed,
    suggestion,
  });
  const now = new Date().toISOString();
  const listingId = randomUUID();

  const response = withTransaction(() => {
    insertPostedListing({
      id: listingId,
      ownerId: actor.id,
      title: listing.title,
      author: listing.author,
      genre: listing.genre,
      condition: listing.condition,
      description: listing.description,
      selectedCoverImageUrl: listing.selectedCoverImageUrl,
      photoImageUrls: listing.photoImageUrls,
      photoGuidanceShownAt: listing.photoGuidanceShownAt,
      visibilityLabel: listing.visibilityLabel,
      availabilityStatus: "active",
      createdAt: now,
      publishedAt: now,
      updatedAt: now,
      sourceSuggestionId: parsed.selectedSuggestionId ?? null,
    });

    if (listing.visibilityLabel === "restricted_18_plus") {
      upsertAgeVisibilityPolicy({
        id: randomUUID(),
        resourceType: "listing",
        resourceId: listingId,
        restrictionLabel: "restricted_18_plus",
        policyVersion: AGE_POLICY_VERSION,
        appliedAt: now,
      });
    }

    writeListingAuditEvent({
      actorId: actor.id,
      action: "listing.created",
      listingId,
      metadata: {
        visibilityLabel: listing.visibilityLabel,
        sourceSuggestionId: parsed.selectedSuggestionId ?? null,
        photoCount: listing.photoImageUrls.length,
      },
    });

    return {
      id: listingId,
      title: listing.title,
      visibilityLabel: listing.visibilityLabel,
      availabilityStatus: "active" as const,
      updatedAt: now,
    };
  });

  return response;
}
