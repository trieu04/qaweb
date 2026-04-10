import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "../contract/helpers/http-client.js";

function seedMemberAndListings() {
  const db = getDatabase();

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, ?, '[]', 'online', 1)`
  ).run("user-1", "Nguyễn An", "Quận 1, TP. Hồ Chí Minh");

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, ?, '[]', 'offline', 1)`
  ).run("owner-1", "Lê Bình", "Quận 1, TP. Hồ Chí Minh");

  db.prepare(
    `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
     VALUES (?, ?, ?, '[]', 'offline', 1)`
  ).run("owner-2", "Trần Chi", "Thủ Đức, TP. Hồ Chí Minh");

  const insertListing = db.prepare(
    `INSERT INTO book_listings (
       id, title, author, genre, condition, description, owner_id,
       owner_area_label, owner_latitude_approx, owner_longitude_approx,
       rating_snapshot, availability_status, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?)`
  );

  const updatedAt = new Date().toISOString();

  insertListing.run(
    "listing-near",
    "Book Near",
    "Author A",
    "Fiction",
    "good",
    "Near listing",
    "owner-1",
    "Quận 1, TP. Hồ Chí Minh",
    10.776,
    106.701,
    4.6,
    updatedAt
  );

  insertListing.run(
    "listing-far",
    "Book Far",
    "Author B",
    "Fiction",
    "good",
    "Far listing",
    "owner-2",
    "Thủ Đức, TP. Hồ Chí Minh",
    10.849,
    106.772,
    4.1,
    updatedAt
  );
}

describe("discovery ranking integration", () => {
  it("ranks nearby listings before farther ones after storing a discovery preference", async () => {
    seedMemberAndListings();

    const idempotencyKey = randomUUID();

    const savePreferenceResponse = await injectJson({
      method: "POST",
      url: "/api/discovery-location",
      headers: { "x-actor-id": "user-1", "idempotency-key": idempotencyKey },
      payload: {
        source: "browser-geolocation",
        areaLabel: "Quận 1, TP. Hồ Chí Minh",
        latitude: 10.7765,
        longitude: 106.7009,
      },
    });

    expect(savePreferenceResponse.statusCode).toBe(200);

    const listingsResponse = await injectJson({
      method: "GET",
      url: "/api/listings?sort=distance",
      headers: { "x-actor-id": "user-1" },
    });

    expect(listingsResponse.statusCode).toBe(200);

    const payload = listingsResponse.json() as {
      items: Array<{ id: string; distancePriorityRank: number }>;
      sort: string;
    };

    expect(payload.sort).toBe("distance");
    expect(payload.items[0]?.id).toBe("listing-near");
    expect(payload.items[0]?.distancePriorityRank).toBe(1);
  });
});
