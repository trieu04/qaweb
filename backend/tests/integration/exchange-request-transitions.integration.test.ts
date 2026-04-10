import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedCompetingRequests() {
  const db = getDatabase();

  for (const [id, name, location] of [
    ["requester-1", "Nguyễn An", "Quận 1"],
    ["requester-2", "Trần Bình", "Thủ Đức"],
    ["owner-1", "Lê Chi", "Quận 3"],
  ] as const) {
    db.prepare(
      `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
       VALUES (?, ?, ?, '[]', 'online', 1)`
    ).run(id, name, location);
  }

  const insertListing = db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const updatedAt = new Date().toISOString();

  insertListing.run("listing-requested", "Target", "Author A", "Fiction", "good", "", "owner-1", "Quận 3", 10.786, 106.687, 4.4, "available", updatedAt);
  insertListing.run("listing-offered-1", "Offer 1", "Author B", "Fiction", "good", "", "requester-1", "Quận 1", 10.776, 106.701, 4.1, "available", updatedAt);
  insertListing.run("listing-offered-2", "Offer 2", "Author C", "Fiction", "good", "", "requester-2", "Thủ Đức", 10.849, 106.772, 4.0, "available", updatedAt);

  const insertRequest = db.prepare(
    `INSERT INTO exchange_requests (
      id, requester_id, recipient_id, requested_book_id, message, location_label,
      status, created_at, updated_at, expires_at, accepted_at, completed_at, idempotency_key
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, NULL, NULL, ?)`
  );

  insertRequest.run("request-1", "requester-1", "owner-1", "listing-requested", "Req 1", "Thư viện", updatedAt, updatedAt, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), "key-1");
  insertRequest.run("request-2", "requester-2", "owner-1", "listing-requested", "Req 2", "Nhà văn hóa", updatedAt, updatedAt, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), "key-2");

  db.prepare(`INSERT INTO exchange_request_offered_books (request_id, book_id, created_at) VALUES (?, ?, ?)`)
    .run("request-1", "listing-offered-1", updatedAt);
  db.prepare(`INSERT INTO exchange_request_offered_books (request_id, book_id, created_at) VALUES (?, ?, ?)`)
    .run("request-2", "listing-offered-2", updatedAt);
}

describe("exchange request transition integration", () => {
  it("accepts one request, expires the conflicting one, and creates a chat thread", async () => {
    seedCompetingRequests();

    const response = await injectJson({
      method: "POST",
      url: "/api/exchange-requests/request-1/accept",
      headers: { "x-actor-id": "owner-1" },
    });

    expect(response.statusCode).toBe(200);

    const db = getDatabase();
    const acceptedStatus = db.prepare(`SELECT status FROM exchange_requests WHERE id = ?`).get("request-1") as { status: string };
    const expiredStatus = db.prepare(`SELECT status FROM exchange_requests WHERE id = ?`).get("request-2") as { status: string };
    const chatThread = db.prepare(`SELECT exchange_request_id FROM chat_threads WHERE exchange_request_id = ?`).get("request-1") as { exchange_request_id: string } | undefined;

    expect(acceptedStatus.status).toBe("accepted");
    expect(expiredStatus.status).toBe("expired");
    expect(chatThread?.exchange_request_id).toBe("request-1");
  });

  it("rejects transition attempts from a non-owner", async () => {
    seedCompetingRequests();

    const response = await injectJson({
      method: "POST",
      url: "/api/exchange-requests/request-1/accept",
      headers: { "x-actor-id": "requester-1" },
    });

    expect(response.statusCode).toBe(403);
  });
});
