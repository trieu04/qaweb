import type { FastifyReply, FastifyRequest } from "fastify";

import { acceptExchangeRequest } from "../../modules/exchange/transition-exchange-request-service.js";

export async function postExchangeRequestAcceptHandler(
  request: FastifyRequest<{ Params: { requestId: string } }>,
  reply: FastifyReply
) {
  const result = acceptExchangeRequest(request.actorId, request.params.requestId);
  return reply.send(result);
}
