import { describe, expect, it } from "vitest";

import { getDatabase } from "../../src/db/connection.js";
import { injectJson } from "./helpers/http-client.js";

describe("POST /api/discovery-location", () => {
  it("accepts browser geolocation input for the current member", async () => {
    getDatabase()
      .prepare(
        `INSERT INTO user_profiles (id, display_name, location_label, trust_badges_json, online_status, is_active)
         VALUES (?, ?, ?, '[]', 'online', 1)`
      )
      .run("user-1", "Nguyễn An", "Quận 1, TP. Hồ Chí Minh");

    const response = await injectJson({
      method: "POST",
      url: "/api/discovery-location",
      headers: { "x-actor-id": "user-1", "idempotency-key": "geo-1" },
      payload: {
        source: "browser-geolocation",
        areaLabel: "Quận 1, TP. Hồ Chí Minh",
        latitude: 10.7765,
        longitude: 106.7009,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      source: "browser-geolocation",
      areaLabel: "Quận 1, TP. Hồ Chí Minh",
    });
  });
});
