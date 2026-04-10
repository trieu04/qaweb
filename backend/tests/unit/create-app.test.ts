import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app/create-app.js";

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
});
