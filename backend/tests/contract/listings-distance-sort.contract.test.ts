import { describe, expect, it } from "vitest";

import { injectJson } from "./helpers/http-client.js";

describe("GET /api/listings?sort=distance", () => {
  it("returns ranked listings with distance metadata", async () => {
    const response = await injectJson({
      method: "GET",
      url: "/api/listings?sort=distance",
      headers: { "x-actor-id": "user-1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      items: expect.any(Array),
      sort: "distance",
      distanceSource: expect.any(String),
    });
  });
});
