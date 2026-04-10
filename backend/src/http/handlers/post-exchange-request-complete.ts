import type { FastifyReply, FastifyRequest } from "fastify";

import { completeExchangeRequest } from "../../modules/exchange/transition-exchange-request-service.js";

export async function postExchangeRequestCompleteHandler(
  request: FastifyRequest<{ Params: { requestId: string } }>,
  reply: FastifyReply
) {
  const result = completeExchangeRequest(request.actorId, request.params.requestId);
  return reply.send(result);
}
