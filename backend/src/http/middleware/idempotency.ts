import type { HTTPMethods } from "fastify";
import { createHash } from "node:crypto";

import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyRequest {
    idempotencyKey: string | null;
    idempotencyHash: string | null;
  }
}

function shouldCaptureIdempotency(method: HTTPMethods) {
  return method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
}

export const idempotencyPlugin = fp(async (app) => {
  app.decorateRequest("idempotencyKey", null);
  app.decorateRequest("idempotencyHash", null);

  app.addHook("preHandler", async (request) => {
    if (!shouldCaptureIdempotency(request.method as HTTPMethods)) {
      return;
    }

    const idempotencyKey = request.headers["idempotency-key"];

    if (typeof idempotencyKey === "string" && idempotencyKey.trim().length > 0) {
      request.idempotencyKey = idempotencyKey.trim();
      request.idempotencyHash = createHash("sha256")
        .update(JSON.stringify(request.body ?? {}))
        .digest("hex");
    }
  });
});
