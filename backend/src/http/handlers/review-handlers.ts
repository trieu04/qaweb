import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";

import { parseWithSchema } from "../../lib/validation.js";
import { createReview, getReviews } from "../../modules/review/review-service.js";

const reviewQuerySchema = z.object({
  filter: z.string().optional(),
  q: z.string().optional(),
});

export async function postReviewHandler(request: FastifyRequest, reply: FastifyReply) {
  const result = createReview(request.actorId, request.body);
  return reply.status(result.statusCode).send(result.body);
}

export async function getReviewsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = parseWithSchema(reviewQuerySchema, request.query);
  void query.q;
  return reply.send(getReviews(request.actorId, query.filter));
}
