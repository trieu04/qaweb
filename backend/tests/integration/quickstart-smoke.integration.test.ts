import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedSmokeFlow() {
  const db = getDatabase();
  const now = new Date().toISOString();

  for (const [id, name, location] of [
    ["requester-1", "Nguyễn An", "Quận 1"],
    ["owner-1", "Lê Bình", "Quận 3"],
  ] as const) {
    db.prepare(`INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active) VALUES (?, ?, ?, '[]', 'online', 1)`).run(id, name, location);
  }

  db.prepare(`INSERT INTO book_listings (id, title, author, genre, condition, description, owner_id, owner_area_label, owner_latitude_approx, owner_longitude_approx, rating_snapshot, availability_status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?)`)
    .run("listing-requested", "Project Hail Mary", "Andy Weir", "Sci-Fi", "good", "", "owner-1", "Quận 3", 10.786, 106.687, 4.8, now);
  db.prepare(`INSERT INTO book_listings (id, title, author, genre, condition, description, owner_id, owner_area_label, owner_latitude_approx, owner_longitude_approx, rating_snapshot, availability_status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?)`)
    .run("listing-offered", "Dune", "Frank Herbert", "Sci-Fi", "good", "", "requester-1", "Quận 1", 10.776, 106.701, 4.7, now);
}

describe("quickstart smoke", () => {
  it("executes nearby discovery through review like flow", async () => {
    seedSmokeFlow();

    const discoveryResponse = await injectJson({
      method: "POST",
      url: "/api/discovery-location",
      headers: { "x-actor-id": "requester-1", "idempotency-key": "discovery-smoke" },
      payload: { source: "browser-geolocation", areaLabel: "Quận 1", latitude: 10.7765, longitude: 106.7009 },
    });
    expect(discoveryResponse.statusCode).toBe(200);

    const createRequestResponse = await injectJson({
      method: "POST",
      url: "/api/exchange-requests",
      headers: { "x-actor-id": "requester-1", "idempotency-key": "request-smoke" },
      payload: {
        requestedBookId: "listing-requested",
        offeredBookIds: ["listing-offered"],
        locationLabel: "Thư viện Tổng hợp",
        message: "Mình muốn đổi vào cuối tuần.",
      },
    });
    expect(createRequestResponse.statusCode).toBe(201);

    const requestId = (createRequestResponse.json() as { id: string }).id;

    const acceptResponse = await injectJson({ method: "POST", url: `/api/exchange-requests/${requestId}/accept`, headers: { "x-actor-id": "owner-1" } });
    expect(acceptResponse.statusCode).toBe(200);

    const threadsResponse = await injectJson({ method: "GET", url: "/api/chat/threads", headers: { "x-actor-id": "requester-1" } });
    const threadId = (threadsResponse.json() as { items: Array<{ id: string }> }).items[0]?.id;
    expect(threadId).toBeTruthy();

    const chatResponse = await injectJson({ method: "POST", url: `/api/chat/threads/${threadId}/messages`, headers: { "x-actor-id": "requester-1" }, payload: { body: "Mình xác nhận gặp ở thư viện nhé.", clientMessageKey: "msg-smoke" } });
    expect(chatResponse.statusCode).toBe(201);

    const completeResponse = await injectJson({ method: "POST", url: `/api/exchange-requests/${requestId}/complete`, headers: { "x-actor-id": "requester-1" } });
    expect(completeResponse.statusCode).toBe(200);

    const reviewResponse = await injectJson({ method: "POST", url: "/api/reviews", headers: { "x-actor-id": "requester-1" }, payload: { bookId: "listing-requested", rating: 5, headline: "Rất hay", body: "Một cuốn sách rất đáng đọc và trải nghiệm trao đổi cũng rất tuyệt vời." } });
    expect(reviewResponse.statusCode).toBe(201);

    const reviewId = (reviewResponse.json() as { id: string }).id;
    const likeResponse = await injectJson({ method: "POST", url: `/api/reviews/${reviewId}/like-toggle`, headers: { "x-actor-id": "owner-1" } });
    expect(likeResponse.statusCode).toBe(200);
  });
});
