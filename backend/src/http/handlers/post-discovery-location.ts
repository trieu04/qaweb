import type { FastifyReply, FastifyRequest } from "fastify";

import { saveDiscoveryLocationPreference } from "../../modules/exchange/discovery-location-service.js";

export async function postDiscoveryLocationHandler(request: FastifyRequest, reply: FastifyReply) {
  const result = saveDiscoveryLocationPreference(request.actorId, request.body);

  return reply.send(result);
}
