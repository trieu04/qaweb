import type { FastifyReply, FastifyRequest } from "fastify";

import { rejectExchangeRequest } from "../../modules/exchange/transition-exchange-request-service.js";

export async function postExchangeRequestRejectHandler(
  request: FastifyRequest<{ Params: { requestId: string } }>,
  reply: FastifyReply
) {
  const result = rejectExchangeRequest(request.actorId, request.params.requestId);
  return reply.send(result);
}
