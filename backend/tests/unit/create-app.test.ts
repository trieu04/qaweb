import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app/create-app.js";
import { seedBookflowFixtureData } from "../../src/db/seeds/bookflow-seed.js";

describe("createApp", () => {
  it("returns health response", async () => {
    const app = createApp();

    const response = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });

    await app.close();
  });

  it("registers listings scaffolding routes", async () => {
    seedBookflowFixtureData();
    const app = createApp();

    const myListingsResponse = await app.inject({
      method: "GET",
      url: "/api/my/listings",
      headers: {
        "x-actor-id": "user-1",
      },
    });

    const suggestionsResponse = await app.inject({
      method: "POST",
      url: "/api/listings/suggestions",
      payload: {
        title: "Project Hail Mary",
      },
    });

    expect(myListingsResponse.statusCode).toBe(200);
    expect(myListingsResponse.json()).toMatchObject({
      items: expect.any(Array),
    });
    expect(suggestionsResponse.statusCode).toBe(200);
    expect(suggestionsResponse.json()).toEqual({
      title: "Project Hail Mary",
      items: expect.any(Array),
    });

    await app.close();
  });

  it("registers moderation scaffolding routes with moderator access control", async () => {
    seedBookflowFixtureData();
    const app = createApp();

    const forbiddenResponse = await app.inject({
      method: "GET",
      url: "/api/moderation/comments",
      headers: {
        "x-actor-id": "user-1",
      },
    });

    const allowedResponse = await app.inject({
      method: "GET",
      url: "/api/moderation/comments?status=pending_review",
      headers: {
        "x-actor-id": "user-2",
      },
    });

    expect(forbiddenResponse.statusCode).toBe(403);
    expect(allowedResponse.statusCode).toBe(200);
    expect(allowedResponse.json()).toMatchObject({
      items: expect.any(Array),
    });

    await app.close();
  });
});
