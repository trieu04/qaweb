import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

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
    "Tác giả mẫu",
    "Fiction",
    "good",
    "https://cdn.example.com/covers/sample.jpg",
    "Mô tả thử nghiệm",
    "owner-1",
    "Quận 1, TP. Hồ Chí Minh",
    10.776,
    106.7,
    4.8,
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

function seedListingOwner() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (
      id, display_name, location_label, trust_badges_json, online_status, birth_date, age_verification_state, is_active
    ) VALUES (?, ?, ?, '["verified"]', 'online', ?, 'verified', 1)`
  ).run("owner-1", "Chủ sách", "Quận 1, TP. Hồ Chí Minh", "1990-03-10");
}

describe("age visibility contract", () => {
  it("filters restricted listings out of GET /api/listings for blocked viewers", async () => {
    seedListingOwner();
    seedViewer({ id: "viewer-underage", birthDate: "2012-05-01", ageVerificationState: "verified" });
    seedListing({ id: "listing-public-1", title: "Dune", visibilityLabel: "public" });
    seedListing({ id: "listing-restricted-1", title: "Lolita", visibilityLabel: "restricted_18_plus" });

    const response = await injectJson({
      method: "GET",
      url: "/api/listings",
      headers: { "x-actor-id": "viewer-underage" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      items: [
        {
          id: "listing-public-1",
          title: "Dune",
          visibilityLabel: "public",
        },
      ],
    });
    expect(response.json().items).toHaveLength(1);
  });

  it("returns a restricted payload from GET /api/listings/:listingId for blocked viewers", async () => {
    seedListingOwner();
    seedViewer({ id: "viewer-unknown" });
    seedListing({ id: "listing-restricted-2", title: "American Psycho", visibilityLabel: "restricted_18_plus" });

    const response = await injectJson({
      method: "GET",
      url: "/api/listings/listing-restricted-2",
      headers: { "x-actor-id": "viewer-unknown" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      restricted: true,
      reason: "AGE_RESTRICTED",
      message: "Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi.",
      listingId: "listing-restricted-2",
    });
  });
});
