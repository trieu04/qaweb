import type { FastifyInstance } from "fastify";

import { getChatThreadsHandler, getThreadMessagesHandler, postThreadMessageHandler } from "../handlers/chat-handlers.js";

export async function registerChatRoutes(app: FastifyInstance) {
  app.get("/api/chat/threads", getChatThreadsHandler);
  app.get("/api/chat/threads/:threadId/messages", getThreadMessagesHandler);
  app.post("/api/chat/threads/:threadId/messages", postThreadMessageHandler);
}
