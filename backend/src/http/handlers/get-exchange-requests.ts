import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";

import { parseWithSchema } from "../../lib/validation.js";
import { getExchangeRequests } from "../../modules/exchange/create-exchange-request-service.js";

const exchangeRequestsQuerySchema = z.object({
  tab: z.enum(["incoming", "outgoing"]),
  status: z.string().optional(),
});

export async function getExchangeRequestsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = parseWithSchema(exchangeRequestsQuerySchema, request.query);
  const input: { tab: "incoming" | "outgoing"; status?: string } = { tab: query.tab };

  if (query.status !== undefined) {
    input.status = query.status;
  }

  const result = getExchangeRequests(request.actorId, input);

  return reply.send(result);
}
