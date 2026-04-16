import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedViewer(input: {
  id: string;
  birthDate?: string;
  ageVerificationState?: "verified" | "unverified";
}) {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (
      id, display_name, location_label, trust_badges_json, online_status, birth_date, age_verification_state, is_active
    ) VALUES (?, ?, ?, '[]', 'online', ?, ?, 1)`
  ).run(
    input.id,
    `Thành viên ${input.id}`,
    "TP. Hồ Chí Minh",
    input.birthDate ?? null,
    input.ageVerificationState ?? "unverified"
  );
}

function seedListingOwner() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (
      id, display_name, location_label, trust_badges_json, online_status, birth_date, age_verification_state, is_active
    ) VALUES (?, ?, ?, '["uy tín"]', 'online', ?, 'verified', 1)`
  ).run("owner-1", "Chủ sách trưởng thành", "Quận 3, TP. Hồ Chí Minh", "1988-09-18");
}

function seedListing(input: {
  id: string;
  title: string;
  visibilityLabel: "public" | "restricted_18_plus";
}) {
  const db = getDatabase();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, cover_image_url, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx, rating_snapshot,
      availability_status, updated_at, created_at, published_at, posting_status,
      visibility_label, photo_image_urls_json, photo_guidance_shown_at, source_suggestion_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?, 'active', ?, ?, ?, ?)`
  ).run(
    input.id,
    input.title,
    "Tác giả kiểm thử",
    "Novel",
    "good",
    "https://cdn.example.com/covers/test.jpg",
    `Mô tả cho ${input.title}`,
    "owner-1",
    "Quận 3, TP. Hồ Chí Minh",
    10.78,
    106.68,
    4.9,
    now,
    now,
    now,
    input.visibilityLabel,
    JSON.stringify([]),
    null,
    null
  );

  if (input.visibilityLabel === "restricted_18_plus") {
    db.prepare(
      `INSERT INTO age_visibility_policies (id, resource_type, resource_id, restriction_label, policy_version, applied_at)
       VALUES (?, 'listing', ?, 'restricted_18_plus', '2026-04-14', ?)`
    ).run(`policy-${input.id}`, input.id, now);
  }
}

function seedPublicComment(input: { id: string; listingId: string; body: string; visibilityStatus?: "published" | "restored" }) {
  const db = getDatabase();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO public_comments (
      id, surface_type, surface_id, listing_id, author_id, body, visibility_status, risk_source, submitted_at, updated_at
    ) VALUES (?, 'listing', ?, ?, 'owner-1', ?, ?, 'none', ?, ?)`
  ).run(input.id, input.listingId, input.listingId, input.body, input.visibilityStatus ?? "published", now, now);
}

describe("age visibility integration", () => {
  it("returns restricted listings only to adult viewers in public list reads", async () => {
    seedListingOwner();
    seedViewer({ id: "viewer-adult", birthDate: "1995-04-02", ageVerificationState: "verified" });
    seedViewer({ id: "viewer-underage", birthDate: "2011-04-02", ageVerificationState: "verified" });
    seedListing({ id: "listing-public-1", title: "Dune", visibilityLabel: "public" });
    seedListing({ id: "listing-restricted-1", title: "Norwegian Wood 18+", visibilityLabel: "restricted_18_plus" });

    const adultResponse = await injectJson({
      method: "GET",
      url: "/api/listings",
      headers: { "x-actor-id": "viewer-adult" },
    });
    const underageResponse = await injectJson({
      method: "GET",
      url: "/api/listings",
      headers: { "x-actor-id": "viewer-underage" },
    });

    expect(adultResponse.statusCode).toBe(200);
    expect(underageResponse.statusCode).toBe(200);
    expect(adultResponse.json().items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "listing-public-1", visibilityLabel: "public" }),
        expect.objectContaining({ id: "listing-restricted-1", visibilityLabel: "restricted_18_plus" }),
      ])
    );
    expect(underageResponse.json().items).toEqual([
      expect.objectContaining({ id: "listing-public-1", visibilityLabel: "public" }),
    ]);
  });

  it("blocks direct-link reads for blocked viewers, suppresses restricted comments, and records an audit event", async () => {
    seedListingOwner();
    seedViewer({ id: "viewer-adult", birthDate: "1990-01-01", ageVerificationState: "verified" });
    seedViewer({ id: "viewer-unverified", birthDate: "1990-01-01", ageVerificationState: "unverified" });
    seedListing({ id: "listing-restricted-2", title: "Flowers in the Attic", visibilityLabel: "restricted_18_plus" });
    seedPublicComment({ id: "comment-1", listingId: "listing-restricted-2", body: "Bình luận công khai cần bị ẩn với người bị chặn." });

    const adultResponse = await injectJson({
      method: "GET",
      url: "/api/listings/listing-restricted-2",
      headers: { "x-actor-id": "viewer-adult" },
    });
    const blockedResponse = await injectJson({
      method: "GET",
      url: "/api/listings/listing-restricted-2",
      headers: { "x-actor-id": "viewer-unverified" },
    });

    expect(adultResponse.statusCode).toBe(200);
    expect(adultResponse.json()).toMatchObject({
      id: "listing-restricted-2",
      title: "Flowers in the Attic",
      description: "Mô tả cho Flowers in the Attic",
      visibilityLabel: "restricted_18_plus",
      owner: {
        id: "owner-1",
        displayName: "Chủ sách trưởng thành",
      },
      publicComments: [
        {
          id: "comment-1",
          body: "Bình luận công khai cần bị ẩn với người bị chặn.",
        },
      ],
    });

    expect(blockedResponse.statusCode).toBe(200);
    expect(blockedResponse.json()).toEqual({
      restricted: true,
      reason: "AGE_RESTRICTED",
      message: "Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi.",
      listingId: "listing-restricted-2",
    });
    expect(blockedResponse.json().title).toBeUndefined();
    expect(blockedResponse.json().coverImageUrl).toBeUndefined();
    expect(blockedResponse.json().owner).toBeUndefined();
    expect(blockedResponse.json().description).toBeUndefined();
    expect(blockedResponse.json().publicComments).toBeUndefined();

    const auditEvent = getDatabase()
      .prepare(
        `SELECT actor_id, action, resource_type, resource_id, metadata_json
         FROM audit_events
         WHERE resource_id = ?
         ORDER BY occurred_at DESC
         LIMIT 1`
      )
      .get("listing-restricted-2") as {
      actor_id: string | null;
      action: string;
      resource_type: string;
      resource_id: string;
      metadata_json: string;
    };

    expect(auditEvent).toMatchObject({
      actor_id: "viewer-unverified",
      action: "listing.restricted_view_blocked",
      resource_type: "listing",
      resource_id: "listing-restricted-2",
    });
    expect(JSON.parse(auditEvent.metadata_json)).toMatchObject({
      ageEligibilityStatus: "unverified",
      surface: "detail",
      reason: "AGE_RESTRICTED",
    });
  });
});
