import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

function seedMemberActor() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, ?, '[]', 'online', 1)`
  ).run("member-1", "Phạm Minh", "Quận 5, TP. Hồ Chí Minh");
}

function seedOwnedListing(input: {
  id: string;
  title: string;
  postingStatus: "draft" | "active";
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
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    input.id,
    input.title,
    "Tác giả mẫu",
    "Fiction",
    "good",
    "https://cdn.example.com/covers/sample.jpg",
    "Mô tả thử nghiệm",
    "member-1",
    "Quận 5, TP. Hồ Chí Minh",
    10.762,
    106.66,
    4.6,
    now,
    now,
    input.postingStatus === "active" ? now : null,
    input.postingStatus,
    input.visibilityLabel,
    JSON.stringify([]),
    null,
    null
  );
}

function seedCoverSuggestion() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO book_cover_suggestions (
      id, listing_draft_key, source_title, cover_image_url, subtitle, author, genre, confidence_label, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "suggestion-1",
    "draft-the-hobbit",
    "The Hobbit",
    "https://cdn.example.com/covers/hobbit.jpg",
    "An unexpected journey",
    "J.R.R. Tolkien",
    "Fantasy",
    "high",
    new Date().toISOString()
  );
}

describe("listings management contract", () => {
  it("returns the signed-in member's listings filtered by status", async () => {
    seedMemberActor();
    seedOwnedListing({ id: "listing-active-1", title: "Dune", postingStatus: "active", visibilityLabel: "public" });
    seedOwnedListing({ id: "listing-draft-1", title: "Neuromancer", postingStatus: "draft", visibilityLabel: "restricted_18_plus" });

    const response = await injectJson({
      method: "GET",
      url: "/api/my/listings?status=active",
      headers: { "x-actor-id": "member-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      items: [
        {
          id: "listing-active-1",
          title: "Dune",
          visibilityLabel: "public",
          availabilityStatus: "active",
        },
      ],
    });
  });

  it("returns cached cover suggestions for a title", async () => {
    seedCoverSuggestion();

    const response = await injectJson({
      method: "POST",
      url: "/api/listings/suggestions",
      payload: { title: "The Hobbit" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      title: "The Hobbit",
      items: [
        {
          id: "suggestion-1",
          coverImageUrl: "https://cdn.example.com/covers/hobbit.jpg",
          author: "J.R.R. Tolkien",
          genre: "Fantasy",
          confidenceLabel: "high",
        },
      ],
    });
  });

  it("creates a member listing from the selected suggestion", async () => {
    seedMemberActor();
    seedCoverSuggestion();

    const response = await injectJson({
      method: "POST",
      url: "/api/my/listings",
      headers: { "x-actor-id": "member-1" },
      payload: {
        title: "The Hobbit",
        selectedSuggestionId: "suggestion-1",
        photoImageUrls: ["https://cdn.example.com/photos/hobbit-1.jpg"],
        visibilityLabel: "public",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      title: "The Hobbit",
      visibilityLabel: "public",
      availabilityStatus: "active",
      updatedAt: expect.any(String),
    });
  });
});
