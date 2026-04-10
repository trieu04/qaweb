import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedRequestActors() {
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

  insertListing.run(
    "listing-requested",
    "Project Hail Mary",
    "Andy Weir",
    "Sci-Fi",
    "good",
    "Target listing",
    "owner-1",
    "Quận 3, TP. Hồ Chí Minh",
    10.786,
    106.687,
    4.8,
    "available",
    updatedAt
  );

  insertListing.run(
    "listing-offered",
    "Dune",
    "Frank Herbert",
    "Sci-Fi",
    "good",
    "Offered listing",
    "requester-1",
    "Quận 1, TP. Hồ Chí Minh",
    10.776,
    106.701,
    4.7,
    "available",
    updatedAt
  );
}

describe("create exchange request integration", () => {
  it("replays the original response when the same idempotency key is retried", async () => {
    seedRequestActors();

    const payload = {
      requestedBookId: "listing-requested",
      offeredBookIds: ["listing-offered"],
      locationLabel: "Thư viện Tổng hợp Quận 1",
      message: "Mình muốn đổi vào cuối tuần.",
    };

    const firstResponse = await injectJson({
      method: "POST",
      url: "/api/exchange-requests",
      headers: { "x-actor-id": "requester-1", "idempotency-key": "request-create-1" },
      payload,
    });

    const secondResponse = await injectJson({
      method: "POST",
      url: "/api/exchange-requests",
      headers: { "x-actor-id": "requester-1", "idempotency-key": "request-create-1" },
      payload,
    });

    expect(firstResponse.statusCode).toBe(201);
    expect(secondResponse.statusCode).toBe(201);
    expect(secondResponse.json()).toEqual(firstResponse.json());
  });

  it("rejects duplicate pending requests created with a different idempotency key", async () => {
    seedRequestActors();

    const payload = {
      requestedBookId: "listing-requested",
      offeredBookIds: ["listing-offered"],
      locationLabel: "Thư viện Tổng hợp Quận 1",
      message: "Mình muốn đổi vào cuối tuần.",
    };

    const firstResponse = await injectJson({
      method: "POST",
      url: "/api/exchange-requests",
      headers: { "x-actor-id": "requester-1", "idempotency-key": "request-create-1" },
      payload,
    });

    const duplicateResponse = await injectJson({
      method: "POST",
      url: "/api/exchange-requests",
      headers: { "x-actor-id": "requester-1", "idempotency-key": "request-create-2" },
      payload,
    });

    expect(firstResponse.statusCode).toBe(201);
    expect(duplicateResponse.statusCode).toBe(409);
    expect(duplicateResponse.json()).toMatchObject({
      error: {
        code: "CONFLICT",
      },
    });
  });
});
