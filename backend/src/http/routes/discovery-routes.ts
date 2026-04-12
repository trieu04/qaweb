import type { FastifyInstance } from "fastify";

import { getListingDetailHandler, getListingsHandler } from "../handlers/get-listings.js";
import { postDiscoveryLocationHandler } from "../handlers/post-discovery-location.js";

export async function registerDiscoveryRoutes(app: FastifyInstance) {
  app.post("/api/discovery-location", postDiscoveryLocationHandler);
  app.get("/api/listings", getListingsHandler);
  app.get("/api/listings/:listingId", getListingDetailHandler);
}
