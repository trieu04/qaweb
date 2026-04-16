import type {
  AgeVisibilityPolicyRecord,
  BookCoverSuggestionRecord,
  MyPostedListingSummary,
  PostedBookListingRecord,
  PostedListingAvailabilityStatus,
} from "../../modules/listings/types.js";

import { getDatabase } from "../connection.js";

type PostedListingRow = {
  id: string;
  owner_id: string;
  title: string;
  author: string;
  genre: string;
  condition: string;
  description: string | null;
  cover_image_url: string | null;
  photo_image_urls_json: string;
  photo_guidance_shown_at: string | null;
  visibility_label: PostedBookListingRecord["visibilityLabel"];
  posting_status: PostedListingAvailabilityStatus;
  created_at: string;
  published_at: string | null;
  updated_at: string;
};

type CoverSuggestionRow = {
  id: string;
  listing_draft_key: string;
  source_title: string;
  cover_image_url: string | null;
  subtitle: string | null;
  author: string | null;
  genre: string | null;
  confidence_label: BookCoverSuggestionRecord["confidenceLabel"];
  created_at: string;
};

function mapPostedListing(row: PostedListingRow): PostedBookListingRecord {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    author: row.author,
    genre: row.genre,
    condition: row.condition,
    description: row.description,
    selectedCoverImageUrl: row.cover_image_url,
    photoImageUrls: JSON.parse(row.photo_image_urls_json) as string[],
    photoGuidanceShownAt: row.photo_guidance_shown_at,
    visibilityLabel: row.visibility_label,
    availabilityStatus: row.posting_status,
    createdAt: row.created_at,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

function mapCoverSuggestion(row: CoverSuggestionRow): BookCoverSuggestionRecord {
  return {
    id: row.id,
    listingDraftKey: row.listing_draft_key,
    sourceTitle: row.source_title,
    coverImageUrl: row.cover_image_url,
    subtitle: row.subtitle,
    author: row.author,
    genre: row.genre,
    confidenceLabel: row.confidence_label,
    createdAt: row.created_at,
  };
}

export function listPostedListingsByOwner(ownerId: string, status?: PostedListingAvailabilityStatus): MyPostedListingSummary[] {
  const values: Array<string> = [ownerId];
  let statusClause = "";

  if (status) {
    statusClause = " AND posting_status = ?";
    values.push(status);
  }

  const rows = getDatabase()
    .prepare(
      `SELECT id, title, cover_image_url, visibility_label, posting_status, updated_at
       FROM book_listings
       WHERE owner_id = ?${statusClause}
       ORDER BY updated_at DESC, id ASC`
    )
    .all(...values) as Array<{
      id: string;
      title: string;
      cover_image_url: string | null;
      visibility_label: PostedBookListingRecord["visibilityLabel"];
      posting_status: PostedListingAvailabilityStatus;
      updated_at: string;
    }>;

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    selectedCoverImageUrl: row.cover_image_url,
    visibilityLabel: row.visibility_label,
    availabilityStatus: row.posting_status,
    updatedAt: row.updated_at,
  }));
}

export function getPostedListingById(listingId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, owner_id, title, author, genre, condition, description, cover_image_url, photo_image_urls_json,
              photo_guidance_shown_at, visibility_label, posting_status, created_at, published_at, updated_at
       FROM book_listings
       WHERE id = ?`
    )
    .get(listingId) as PostedListingRow | undefined;

  if (!row) {
    return null;
  }

  return mapPostedListing(row);
}

export function insertPostedListing(input: {
  id: string;
  ownerId: string;
  title: string;
  author: string;
  genre: string;
  condition: string;
  description: string | null;
  selectedCoverImageUrl: string | null;
  photoImageUrls: string[];
  photoGuidanceShownAt: string | null;
  visibilityLabel: PostedBookListingRecord["visibilityLabel"];
  availabilityStatus: PostedListingAvailabilityStatus;
  createdAt: string;
  publishedAt: string | null;
  updatedAt: string;
  sourceSuggestionId?: string | null;
}) {
  getDatabase()
    .prepare(
      `INSERT INTO book_listings (
        id, title, author, genre, condition, cover_image_url, description, owner_id,
        owner_area_label, owner_latitude_approx, owner_longitude_approx, rating_snapshot,
        availability_status, updated_at, created_at, published_at, posting_status,
        visibility_label, photo_image_urls_json, photo_guidance_shown_at, source_suggestion_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, 0, 'available', ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.title,
      input.author,
      input.genre,
      input.condition,
      input.selectedCoverImageUrl,
      input.description,
      input.ownerId,
      input.updatedAt,
      input.createdAt,
      input.publishedAt,
      input.availabilityStatus,
      input.visibilityLabel,
      JSON.stringify(input.photoImageUrls),
      input.photoGuidanceShownAt,
      input.sourceSuggestionId ?? null
    );
}

export function insertBookCoverSuggestions(
  suggestions: Array<{
    id: string;
    listingDraftKey: string;
    sourceTitle: string;
    coverImageUrl: string | null;
    subtitle: string | null;
    author: string | null;
    genre: string | null;
    confidenceLabel: BookCoverSuggestionRecord["confidenceLabel"];
    createdAt: string;
  }>
) {
  const statement = getDatabase().prepare(
    `INSERT INTO book_cover_suggestions (
      id, listing_draft_key, source_title, cover_image_url, subtitle, author, genre, confidence_label, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const suggestion of suggestions) {
    statement.run(
      suggestion.id,
      suggestion.listingDraftKey,
      suggestion.sourceTitle,
      suggestion.coverImageUrl,
      suggestion.subtitle,
      suggestion.author,
      suggestion.genre,
      suggestion.confidenceLabel,
      suggestion.createdAt
    );
  }
}

export function listBookCoverSuggestionsByDraftKey(listingDraftKey: string) {
  const rows = getDatabase()
    .prepare(
      `SELECT id, listing_draft_key, source_title, cover_image_url, subtitle, author, genre, confidence_label, created_at
       FROM book_cover_suggestions
       WHERE listing_draft_key = ?
       ORDER BY created_at DESC, id ASC`
    )
    .all(listingDraftKey) as CoverSuggestionRow[];

  return rows.map(mapCoverSuggestion);
}

export function listBookCoverSuggestionsBySourceTitle(sourceTitle: string) {
  const rows = getDatabase()
    .prepare(
      `SELECT id, listing_draft_key, source_title, cover_image_url, subtitle, author, genre, confidence_label, created_at
       FROM book_cover_suggestions
       WHERE LOWER(source_title) = LOWER(?)
       ORDER BY created_at DESC, id ASC`
    )
    .all(sourceTitle.trim()) as CoverSuggestionRow[];

  return rows.map(mapCoverSuggestion);
}

export function getBookCoverSuggestionById(suggestionId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, listing_draft_key, source_title, cover_image_url, subtitle, author, genre, confidence_label, created_at
       FROM book_cover_suggestions
       WHERE id = ?`
    )
    .get(suggestionId) as CoverSuggestionRow | undefined;

  if (!row) {
    return null;
  }

  return mapCoverSuggestion(row);
}

export function getAgeVisibilityPolicy(resourceType: AgeVisibilityPolicyRecord["resourceType"], resourceId: string) {
  const row = getDatabase()
    .prepare(
      `SELECT id, resource_type, resource_id, restriction_label, policy_version, applied_at
       FROM age_visibility_policies
       WHERE resource_type = ? AND resource_id = ?`
    )
    .get(resourceType, resourceId) as
    | {
        id: string;
        resource_type: AgeVisibilityPolicyRecord["resourceType"];
        resource_id: string;
        restriction_label: AgeVisibilityPolicyRecord["restrictionLabel"];
        policy_version: string;
        applied_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    restrictionLabel: row.restriction_label,
    policyVersion: row.policy_version,
    appliedAt: row.applied_at,
  } satisfies AgeVisibilityPolicyRecord;
}

export function upsertAgeVisibilityPolicy(input: AgeVisibilityPolicyRecord) {
  getDatabase()
    .prepare(
      `INSERT INTO age_visibility_policies (
        id, resource_type, resource_id, restriction_label, policy_version, applied_at
      ) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(resource_type, resource_id) DO UPDATE SET
        id = excluded.id,
        restriction_label = excluded.restriction_label,
        policy_version = excluded.policy_version,
        applied_at = excluded.applied_at`
    )
    .run(input.id, input.resourceType, input.resourceId, input.restrictionLabel, input.policyVersion, input.appliedAt);
}
