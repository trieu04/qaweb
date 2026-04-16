import type { FastifyInstance } from "fastify";

import {
  getModerationCommentsHandler,
  postApproveModerationCommentHandler,
  postHideModerationCommentHandler,
  postPublicCommentHandler,
  postRestoreModerationCommentHandler,
} from "../handlers/moderation-handlers.js";

export async function registerModerationRoutes(app: FastifyInstance) {
  app.post("/api/public-comments", postPublicCommentHandler);
  app.get("/api/moderation/comments", getModerationCommentsHandler);
  app.post("/api/moderation/comments/:commentId/approve", postApproveModerationCommentHandler);
  app.post("/api/moderation/comments/:commentId/hide", postHideModerationCommentHandler);
  app.post("/api/moderation/comments/:commentId/restore", postRestoreModerationCommentHandler);
}
