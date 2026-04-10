import type { FastifyReply, FastifyRequest } from "fastify";

import { createExchangeRequest } from "../../modules/exchange/create-exchange-request-service.js";

export async function postExchangeRequestHandler(request: FastifyRequest, reply: FastifyReply) {
  const result = createExchangeRequest({
    actorId: request.actorId,
    idempotencyKey: request.idempotencyKey,
    idempotencyHash: request.idempotencyHash,
    payload: request.body,
  });

  return reply.status(result.statusCode).send(result.body);
}
