import type { FastifyInstance } from "fastify";

import { getReviewsHandler, postReviewHandler } from "../handlers/review-handlers.js";
import { postReviewLikeToggleHandler } from "../handlers/post-review-like-toggle.js";

export async function registerReviewRoutes(app: FastifyInstance) {
  app.post("/api/reviews", postReviewHandler);
  app.get("/api/reviews", getReviewsHandler);
  app.post("/api/reviews/:reviewId/like-toggle", postReviewLikeToggleHandler);
}
