import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";

import { parseWithSchema } from "../../lib/validation.js";
import { getDiscoveryListingDetail, getDiscoveryListings } from "../../modules/exchange/listing-discovery-service.js";

const listingsQuerySchema = z.object({
  query: z.string().optional(),
  genre: z.string().optional(),
  condition: z.string().optional(),
  sort: z.enum(["default", "distance"]).optional(),
});

export async function getListingsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = parseWithSchema(listingsQuerySchema, request.query);
  const discoveryInput: {
    actorId: string | null;
    query?: string;
    genre?: string;
    condition?: string;
    sort?: "default" | "distance";
  } = {
    actorId: request.actorId,
  };

  if (query.query !== undefined) {
    discoveryInput.query = query.query;
  }

  if (query.genre !== undefined) {
    discoveryInput.genre = query.genre;
  }

  if (query.condition !== undefined) {
    discoveryInput.condition = query.condition;
  }

  if (query.sort !== undefined) {
    discoveryInput.sort = query.sort;
  }

  const result = getDiscoveryListings(discoveryInput);

  return reply.send(result);
}

export async function getListingDetailHandler(
  request: FastifyRequest<{ Params: { listingId: string } }>,
  reply: FastifyReply
) {
  return reply.send(getDiscoveryListingDetail(request.params.listingId));
}
