import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

function seedReviewLikeFixture() {
  const db = getDatabase();

  db.prepare(`INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active) VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', 1)`).run("user-1", "Nguyễn An");
  db.prepare(`INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active) VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', 1)`).run("owner-1", "Lê Bình");
  db.prepare(`INSERT INTO book_listings (id, title, author, genre, condition, description, owner_id, owner_area_label, owner_latitude_approx, owner_longitude_approx, rating_snapshot, availability_status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'exchanged', ?)`).run("listing-1", "Book A", "Author A", "Fiction", "good", "", "owner-1", "Quận 3", 10.786, 106.687, 0, new Date().toISOString());
  db.prepare(`INSERT INTO review_entries (id, reviewer_id, book_id, rating, headline, body, created_at, updated_at, like_count, comment_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`).run("review-1", "owner-1", "listing-1", 5, "Hay", "Nội dung đánh giá đủ dài để hợp lệ trong hệ thống hiện tại.", new Date().toISOString(), new Date().toISOString());
}

describe("POST /api/reviews/{reviewId}/like-toggle", () => {
  it("toggles a review like", async () => {
    seedReviewLikeFixture();

    const response = await injectJson({
      method: "POST",
      url: "/api/reviews/review-1/like-toggle",
      headers: { "x-actor-id": "user-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ reviewId: "review-1", liked: true, likeCount: 1 });
  });
});
