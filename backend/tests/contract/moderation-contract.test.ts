import { describe, expect, it } from "vitest";

import { injectJson } from "./helpers/http-client.js";
import { getDatabase } from "../../src/db/connection.js";

function seedModerationFixtures() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, role, is_active)
     VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', ?, 1)`
  ).run("member-1", "Nguyễn An", "member");

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, role, is_active)
     VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', ?, 1)`
  ).run("moderator-1", "Kiểm duyệt viên", "moderator");

  db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`
  ).run("listing-1", "Book A", "Author A", "Fiction", "good", "Mô tả", "member-1", "Quận 3", 10.786, 106.687, 0, new Date().toISOString());
}

describe("moderation endpoints", () => {
  it("submits a safe public comment", async () => {
    seedModerationFixtures();

    const response = await injectJson({
      method: "POST",
      url: "/api/public-comments",
      headers: { "x-actor-id": "member-1" },
      payload: {
        surfaceType: "listing",
        surfaceId: "listing-1",
        body: "Cuốn này còn sẵn để trao đổi không bạn?",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      id: expect.any(String),
      visibilityStatus: "published",
      message: "Bình luận của bạn đã được đăng công khai.",
    });
  });

  it("approves, hides, and restores moderated comments via moderator endpoints", async () => {
    seedModerationFixtures();

    const createResponse = await injectJson({
      method: "POST",
      url: "/api/public-comments",
      headers: { "x-actor-id": "member-1" },
      payload: {
        surfaceType: "listing",
        surfaceId: "listing-1",
        body: "Spam và nhớ gửi ship cho mình nhé.",
      },
    });

    const commentId = createResponse.json().id as string;

    const approveResponse = await injectJson({
      method: "POST",
      url: `/api/moderation/comments/${commentId}/approve`,
      headers: { "x-actor-id": "moderator-1" },
    });

    const hideResponse = await injectJson({
      method: "POST",
      url: `/api/moderation/comments/${commentId}/hide`,
      headers: { "x-actor-id": "moderator-1" },
      payload: {
        reasonCode: "ABUSIVE_LANGUAGE",
        reasonDetail: "Nội dung cần được ẩn lại để xem xét thêm.",
      },
    });

    const restoreResponse = await injectJson({
      method: "POST",
      url: `/api/moderation/comments/${commentId}/restore`,
      headers: { "x-actor-id": "moderator-1" },
    });

    expect(approveResponse.statusCode).toBe(200);
    expect(approveResponse.json()).toMatchObject({ visibilityStatus: "published" });
    expect(hideResponse.statusCode).toBe(200);
    expect(hideResponse.json()).toMatchObject({ visibilityStatus: "hidden" });
    expect(restoreResponse.statusCode).toBe(200);
    expect(restoreResponse.json()).toMatchObject({ visibilityStatus: "restored" });
  });
});
