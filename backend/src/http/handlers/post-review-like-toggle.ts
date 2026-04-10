import type { FastifyReply, FastifyRequest } from "fastify";

import { toggleReviewLike } from "../../modules/review/review-like-service.js";

export async function postReviewLikeToggleHandler(
  request: FastifyRequest<{ Params: { reviewId: string } }>,
  reply: FastifyReply
) {
  return reply.send(toggleReviewLike(request.actorId, request.params.reviewId));
}
