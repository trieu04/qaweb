import Fastify from "fastify";

import { toErrorResponse } from "../lib/errors.js";
import { actorContextPlugin } from "../http/middleware/actor-context.js";
import { idempotencyPlugin } from "../http/middleware/idempotency.js";
import { registerListingsRoutes } from "../http/routes/listings-routes.js";
import { registerModerationRoutes } from "../http/routes/moderation-routes.js";
import { registerDiscoveryRoutes } from "../http/routes/discovery-routes.js";
import { registerExchangeRequestRoutes } from "../http/routes/exchange-request-routes.js";
import { registerChatRoutes } from "../http/routes/chat-routes.js";
import { registerReviewRoutes } from "../http/routes/review-routes.js";

export function createApp() {
  const app = Fastify({
    logger: process.env.NODE_ENV !== "test",
  });

  app.register(actorContextPlugin);
  app.register(idempotencyPlugin);
  app.register(registerListingsRoutes);
  app.register(registerModerationRoutes);
  app.register(registerDiscoveryRoutes);
  app.register(registerExchangeRequestRoutes);
  app.register(registerChatRoutes);
  app.register(registerReviewRoutes);

  app.setErrorHandler((error, _request, reply) => {
    const response = toErrorResponse(error);
    reply.status(response.statusCode).send(response.body);
  });

  app.get("/health", async () => ({ status: "ok" }));

  return app;
}
