import type { FastifyInstance } from "fastify";

import { getPublicListingDetailHandler, getPublicListingsHandler } from "../handlers/listings-handlers.js";
import { postDiscoveryLocationHandler } from "../handlers/post-discovery-location.js";

export async function registerDiscoveryRoutes(app: FastifyInstance) {
  app.post("/api/discovery-location", postDiscoveryLocationHandler);
  app.get("/api/listings", getPublicListingsHandler);
  app.get("/api/listings/:listingId", getPublicListingDetailHandler);
}
