import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";

import { parseWithSchema, optionalTrimmedString, vietnameseTextSchema } from "../../lib/validation.js";
import { applyModerationDecision } from "../../modules/moderation/apply-moderation-decision-service.js";
import { createPublicComment } from "../../modules/moderation/create-public-comment-service.js";
import { getModerationQueue } from "../../modules/moderation/list-moderation-queue-service.js";

const moderationQueueQuerySchema = z.object({
  status: z.enum(["pending_review", "published", "hidden", "rejected", "restored"]).optional(),
});

const moderationParamsSchema = z.object({
  commentId: z.string().trim().min(1, "Mã bình luận không được để trống."),
});

const hideCommentBodySchema = z.object({
  reasonCode: vietnameseTextSchema.max(120, "Mã lý do không được vượt quá 120 ký tự."),
  reasonDetail: optionalTrimmedString(280),
});

export async function postPublicCommentHandler(request: FastifyRequest, reply: FastifyReply) {
  const result = createPublicComment(request.actorId, request.body);
  return reply.status(result.statusCode).send(result.body);
}

export async function getModerationCommentsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = parseWithSchema(moderationQueueQuerySchema, request.query);
  return reply.send(getModerationQueue(request.actorId, query.status));
}

export async function postApproveModerationCommentHandler(request: FastifyRequest, reply: FastifyReply) {
  const params = parseWithSchema(moderationParamsSchema, request.params);
  const result = applyModerationDecision({
    actorId: request.actorId,
    commentId: params.commentId,
    decision: "approve",
    reasonCode: "APPROVED",
  });
  return reply.status(result.statusCode).send(result.body);
}

export async function postHideModerationCommentHandler(request: FastifyRequest, reply: FastifyReply) {
  const params = parseWithSchema(moderationParamsSchema, request.params);
  const body = parseWithSchema(hideCommentBodySchema, request.body);
  const result = applyModerationDecision({
    actorId: request.actorId,
    commentId: params.commentId,
    decision: "hide",
    reasonCode: body.reasonCode,
    ...(body.reasonDetail ? { reasonDetail: body.reasonDetail } : {}),
  });
  return reply.status(result.statusCode).send(result.body);
}

export async function postRestoreModerationCommentHandler(request: FastifyRequest, reply: FastifyReply) {
  const params = parseWithSchema(moderationParamsSchema, request.params);
  const result = applyModerationDecision({
    actorId: request.actorId,
    commentId: params.commentId,
    decision: "restore",
    reasonCode: "RESTORED",
  });
  return reply.status(result.statusCode).send(result.body);
}
