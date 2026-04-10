import type { FastifyReply, FastifyRequest } from "fastify";

import { getChatThreads, getThreadMessages, sendChatMessage } from "../../modules/chat/chat-service.js";

export async function getChatThreadsHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.send(getChatThreads(request.actorId));
}

export async function getThreadMessagesHandler(
  request: FastifyRequest<{ Params: { threadId: string } }>,
  reply: FastifyReply
) {
  return reply.send(getThreadMessages(request.actorId, request.params.threadId));
}

export async function postThreadMessageHandler(
  request: FastifyRequest<{ Params: { threadId: string } }>,
  reply: FastifyReply
) {
  const result = sendChatMessage(request.actorId, request.params.threadId, request.body);
  return reply.status(result.statusCode).send(result.body);
}
