import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

function seedPendingRequest() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, ?, '[]', 'online', 1)`
  ).run("requester-1", "Nguyễn An", "Quận 1, TP. Hồ Chí Minh");
  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, ?, '[]', 'online', 1)`
  ).run("owner-1", "Lê Bình", "Quận 3, TP. Hồ Chí Minh");

  const insertListing = db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const updatedAt = new Date().toISOString();

  insertListing.run("listing-requested", "Target", "Author A", "Fiction", "good", "", "owner-1", "Quận 3", 10.786, 106.687, 4.4, "available", updatedAt);
  insertListing.run("listing-offered", "Offer", "Author B", "Fiction", "good", "", "requester-1", "Quận 1", 10.776, 106.701, 4.1, "available", updatedAt);

  db.prepare(
    `INSERT INTO exchange_requests (
      id, requester_id, recipient_id, requested_book_id, message, location_label,
      status, created_at, updated_at, expires_at, accepted_at, completed_at, idempotency_key
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, NULL, NULL, ?)`
  ).run(
    "request-1",
    "requester-1",
    "owner-1",
    "listing-requested",
    "Xin đổi sách",
    "Thư viện Tổng hợp",
    updatedAt,
    updatedAt,
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    "req-key-1"
  );

  db.prepare(`INSERT INTO exchange_request_offered_books (request_id, book_id, created_at) VALUES (?, ?, ?)`)
    .run("request-1", "listing-offered", updatedAt);
}

describe("exchange request transition endpoints", () => {
  it("accepts a pending request for the owner", async () => {
    seedPendingRequest();

    const response = await injectJson({
      method: "POST",
      url: "/api/exchange-requests/request-1/accept",
      headers: { "x-actor-id": "owner-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: "request-1", status: "accepted" });
  });

  it("rejects a pending request for the owner", async () => {
    seedPendingRequest();

    const response = await injectJson({
      method: "POST",
      url: "/api/exchange-requests/request-1/reject",
      headers: { "x-actor-id": "owner-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: "request-1", status: "rejected" });
  });

  it("completes an accepted request for a participant", async () => {
    seedPendingRequest();
    getDatabase().prepare(`UPDATE exchange_requests SET status = 'accepted', accepted_at = ?, updated_at = ? WHERE id = ?`).run(new Date().toISOString(), new Date().toISOString(), "request-1");

    const response = await injectJson({
      method: "POST",
      url: "/api/exchange-requests/request-1/complete",
      headers: { "x-actor-id": "requester-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: "request-1", status: "completed" });
  });
});
