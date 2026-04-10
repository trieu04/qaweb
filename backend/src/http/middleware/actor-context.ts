import fp from "fastify-plugin";
import type { FastifyRequest } from "fastify";

declare module "fastify" {
  interface FastifyRequest {
    actorId: string | null;
  }
}

function getActorId(request: FastifyRequest) {
  const headerValue = request.headers["x-actor-id"];

  if (typeof headerValue === "string" && headerValue.trim().length > 0) {
    return headerValue.trim();
  }

  return null;
}

export const actorContextPlugin = fp(async (app) => {
  app.decorateRequest("actorId", null);

  app.addHook("onRequest", async (request) => {
    request.actorId = getActorId(request);
  });
});
