import type { FastifyInstance } from "fastify";

import { getMyListingsHandler, postCreateListingHandler, postListingSuggestionsHandler } from "../handlers/listings-handlers.js";

export async function registerListingsRoutes(app: FastifyInstance) {
  app.get("/api/my/listings", getMyListingsHandler);
  app.post("/api/listings/suggestions", postListingSuggestionsHandler);
  app.post("/api/my/listings", postCreateListingHandler);
}
