import { describe, expect, it } from "vitest";

import { injectJson } from "../contract/helpers/http-client.js";
import { getDatabase } from "../../src/db/connection.js";
import { getPublicCommentById, getLatestModerationDecision } from "../../src/db/queries/moderation-queries.js";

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
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, role, is_active)
     VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', ?, 1)`
  ).run("admin-1", "Quản trị viên", "admin");

  db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`
  ).run("listing-1", "Book A", "Author A", "Fiction", "good", "Mô tả", "member-1", "Quận 3", 10.786, 106.687, 0, new Date().toISOString());
}

describe("public comment moderation integration", () => {
  it("keeps safe comments public and adds safe-handoff guidance when exchange context is mentioned", async () => {
    seedModerationFixtures();

    const response = await injectJson({
      method: "POST",
      url: "/api/public-comments",
      headers: { "x-actor-id": "member-1" },
      payload: {
        surfaceType: "listing",
        surfaceId: "listing-1",
        body: "Mình có thể hẹn gặp ở quán cà phê để trao đổi trực tiếp không?",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      visibilityStatus: "published",
      safeHandoffNotice: {
        message: expect.stringContaining("ưu tiên địa điểm công khai"),
        matchedKeywords: expect.arrayContaining(["hẹn gặp", "trao đổi trực tiếp"]),
      },
    });
  });

  it("defaults risky comments to pending review for keyword and ai screening signals", async () => {
    seedModerationFixtures();

    const response = await injectJson({
      method: "POST",
      url: "/api/public-comments",
      headers: { "x-actor-id": "member-1" },
      payload: {
        surfaceType: "listing",
        surfaceId: "listing-1",
        body: "Đồ ngu, nhớ gửi ship và cho mình số điện thoại nhé.",
      },
    });

    const body = response.json();
    const comment = getPublicCommentById(body.id as string);

    expect(response.statusCode).toBe(201);
    expect(body).toMatchObject({ visibilityStatus: "pending_review", message: "Bình luận của bạn đang chờ duyệt." });
    expect(comment).toMatchObject({ visibilityStatus: "pending_review", riskSource: "multiple" });

    const auditRow = getDatabase()
      .prepare(`SELECT action, metadata_json FROM audit_events WHERE resource_id = ? ORDER BY occurred_at DESC LIMIT 1`)
      .get(body.id) as { action: string; metadata_json: string };

    expect(auditRow.action).toBe("comment.queued");
    expect(JSON.parse(auditRow.metadata_json)).toMatchObject({ riskSource: "multiple" });
  });

  it("limits queue access to moderator/admin actors", async () => {
    seedModerationFixtures();

    const unauthorizedResponse = await injectJson({ method: "GET", url: "/api/moderation/comments?status=pending_review" });
    const forbiddenResponse = await injectJson({
      method: "GET",
      url: "/api/moderation/comments?status=pending_review",
      headers: { "x-actor-id": "member-1" },
    });

    expect(unauthorizedResponse.statusCode).toBe(401);
    expect(forbiddenResponse.statusCode).toBe(403);
  });

  it("allows moderators to restore hidden comments and records the decision", async () => {
    seedModerationFixtures();

    const createResponse = await injectJson({
      method: "POST",
      url: "/api/public-comments",
      headers: { "x-actor-id": "member-1" },
      payload: {
        surfaceType: "listing",
        surfaceId: "listing-1",
        body: "Spam quá nên mình cần kiểm duyệt lại.",
      },
    });

    const commentId = createResponse.json().id as string;

    const hideResponse = await injectJson({
      method: "POST",
      url: `/api/moderation/comments/${commentId}/hide`,
      headers: { "x-actor-id": "moderator-1" },
      payload: {
        reasonCode: "SPAM",
        reasonDetail: "Ẩn tạm để xác minh thêm.",
      },
    });

    const restoreResponse = await injectJson({
      method: "POST",
      url: `/api/moderation/comments/${commentId}/restore`,
      headers: { "x-actor-id": "admin-1" },
    });

    const comment = getPublicCommentById(commentId);
    const decision = getLatestModerationDecision(commentId);

    expect(hideResponse.statusCode).toBe(200);
    expect(restoreResponse.statusCode).toBe(200);
    expect(comment).toMatchObject({ visibilityStatus: "restored" });
    expect(decision).toMatchObject({ decision: "restore", reasonCode: "RESTORED", moderatorId: "admin-1" });
  });
});
