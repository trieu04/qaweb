import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

function seedAcceptedRequestWithThread() {
  const db = getDatabase();

  for (const [id, name] of [
    ["requester-1", "Nguyễn An"],
    ["owner-1", "Lê Bình"],
  ] as const) {
    db.prepare(
      `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
       VALUES (?, ?, 'TP. Hồ Chí Minh', '[]', 'online', 1)`
    ).run(id, name);
  }

  db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
  ).run(
    "listing-requested",
    "Target",
    "Author A",
    "Fiction",
    "good",
    "",
    "owner-1",
    "Quận 3",
    10.786,
    106.687,
    4.4,
    new Date().toISOString()
  );

  db.prepare(
    `INSERT INTO exchange_requests (
      id, requester_id, recipient_id, requested_book_id, message, location_label,
      status, created_at, updated_at, expires_at, accepted_at, completed_at, idempotency_key
    ) VALUES (?, ?, ?, ?, ?, ?, 'accepted', ?, ?, ?, ?, NULL, ?)`
  ).run(
    "request-1",
    "requester-1",
    "owner-1",
    "listing-requested",
    "Xin đổi sách",
    "Thư viện",
    new Date().toISOString(),
    new Date().toISOString(),
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    new Date().toISOString(),
    "req-key-1"
  );

  db.prepare(
    `INSERT INTO chat_threads (
      id, exchange_request_id, participant_ids_json, context_label, unread_count_by_user_json, last_message_at, created_at
    ) VALUES (?, ?, ?, ?, '{}', NULL, ?)`
  ).run("thread-1", "request-1", JSON.stringify(["requester-1", "owner-1"]), "Trao đổi cho yêu cầu request-1", new Date().toISOString());
}

describe("chat endpoints", () => {
  it("lists chat threads for a participant", async () => {
    seedAcceptedRequestWithThread();

    const response = await injectJson({
      method: "GET",
      url: "/api/chat/threads",
      headers: { "x-actor-id": "requester-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ items: [{ id: "thread-1" }] });
  });

  it("sends a chat message for a participant", async () => {
    seedAcceptedRequestWithThread();

    const response = await injectJson({
      method: "POST",
      url: "/api/chat/threads/thread-1/messages",
      headers: { "x-actor-id": "requester-1" },
      payload: { body: "Mình xác nhận gặp ở thư viện nhé.", clientMessageKey: "msg-1" },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ threadId: "thread-1", senderId: "requester-1", deliveryState: "sent" });
  });
});
