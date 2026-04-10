import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedReviewFixtures() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', 1)`
  ).run("reviewer-1", "Nguyễn An");

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', 1)`
  ).run("owner-1", "Lê Bình");

  db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'exchanged', ?)`
  ).run("listing-1", "Book A", "Author A", "Fiction", "good", "", "owner-1", "Quận 3", 10.786, 106.687, 0, new Date().toISOString());
}

describe("reviews integration", () => {
  it("recalculates rating snapshot after a review is created", async () => {
    seedReviewFixtures();

    const response = await injectJson({
      method: "POST",
      url: "/api/reviews",
      headers: { "x-actor-id": "reviewer-1" },
      payload: { bookId: "listing-1", rating: 5, headline: "Rất hay", body: "Một cuốn sách rất đáng đọc và mình rất thích trải nghiệm trao đổi này." },
    });

    expect(response.statusCode).toBe(201);

    const listing = getDatabase().prepare(`SELECT rating_snapshot FROM book_listings WHERE id = ?`).get("listing-1") as { rating_snapshot: number };
    expect(listing.rating_snapshot).toBe(5);
  });

  it("rejects duplicate reviews for the same member and book", async () => {
    seedReviewFixtures();

    const payload = { bookId: "listing-1", rating: 5, headline: "Rất hay", body: "Một cuốn sách rất đáng đọc và mình rất thích trải nghiệm trao đổi này." };

    const firstResponse = await injectJson({ method: "POST", url: "/api/reviews", headers: { "x-actor-id": "reviewer-1" }, payload });
    const duplicateResponse = await injectJson({ method: "POST", url: "/api/reviews", headers: { "x-actor-id": "reviewer-1" }, payload });

    expect(firstResponse.statusCode).toBe(201);
    expect(duplicateResponse.statusCode).toBe(409);
  });
});
