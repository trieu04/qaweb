import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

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

describe("review endpoints", () => {
  it("creates a review", async () => {
    seedReviewFixtures();

    const response = await injectJson({
      method: "POST",
      url: "/api/reviews",
      headers: { "x-actor-id": "reviewer-1" },
      payload: { bookId: "listing-1", rating: 5, headline: "Rất hay", body: "Một cuốn sách rất đáng đọc và mình rất thích trải nghiệm trao đổi này." },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ bookId: "listing-1", rating: 5, reviewerId: "reviewer-1" });
  });

  it("lists reviews", async () => {
    seedReviewFixtures();
    getDatabase().prepare(
      `INSERT INTO review_entries (id, reviewer_id, book_id, rating, headline, body, created_at, updated_at, like_count, comment_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`
    ).run("review-1", "reviewer-1", "listing-1", 4, "Ổn", "Nội dung đánh giá đủ dài để hợp lệ trong hệ thống kiểm thử này.", new Date().toISOString(), new Date().toISOString());

    const response = await injectJson({ method: "GET", url: "/api/reviews?filter=recent", headers: { "x-actor-id": "reviewer-1" } });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ items: [{ id: "review-1" }] });
  });
});
