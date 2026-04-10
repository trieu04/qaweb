import { randomUUID } from "node:crypto";

import { z } from "zod";

import { AppError } from "../../lib/errors.js";
import { parseWithSchema, optionalTrimmedString, vietnameseTextSchema } from "../../lib/validation.js";
import { consumeRateLimit } from "../safety/rate-limit-service.js";
import { writeAuditEvent } from "../safety/audit-service.js";
import { getChatThread, listChatThreadsForActor, touchChatThread } from "../../db/queries/chat-thread-queries.js";
import { getChatMessageByClientKey, insertChatMessage, listChatMessages } from "../../db/queries/chat-message-queries.js";

const sendChatMessageSchema = z.object({
  body: vietnameseTextSchema.max(1000, "Tin nhắn không được vượt quá 1000 ký tự."),
  clientMessageKey: optionalTrimmedString(120),
});

function requireParticipant(actorId: string | null, threadId: string) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để sử dụng chat.");
  }

  const thread = getChatThread(threadId);

  if (!thread) {
    throw new AppError("NOT_FOUND", "Không tìm thấy cuộc trò chuyện.");
  }

  if (!thread.participantIds.includes(actorId)) {
    throw new AppError("FORBIDDEN", "Bạn không có quyền truy cập cuộc trò chuyện này.");
  }

  return { actorId, thread };
}

export function getChatThreads(actorId: string | null) {
  if (!actorId) {
    throw new AppError("UNAUTHORIZED", "Bạn cần đăng nhập để xem cuộc trò chuyện.");
  }

  return {
    items: listChatThreadsForActor(actorId),
  };
}

export function getThreadMessages(actorId: string | null, threadId: string) {
  requireParticipant(actorId, threadId);

  return {
    items: listChatMessages(threadId),
  };
}

export function sendChatMessage(actorId: string | null, threadId: string, payload: unknown) {
  const { actorId: participantId, thread } = requireParticipant(actorId, threadId);
  const rateLimit = consumeRateLimit(participantId, "chat-send");

  if (!rateLimit.allowed) {
    throw new AppError("RATE_LIMITED", "Bạn đang gửi tin nhắn quá nhanh.");
  }

  const parsed = parseWithSchema(sendChatMessageSchema, payload);

  if (parsed.clientMessageKey) {
    const existingMessage = getChatMessageByClientKey(thread.id, participantId, parsed.clientMessageKey);

    if (existingMessage) {
      return { statusCode: 201, body: existingMessage };
    }
  }

  const message = {
    id: randomUUID(),
    threadId: thread.id,
    senderId: participantId,
    body: parsed.body,
    sentAt: new Date().toISOString(),
    deliveryState: "sent" as const,
    clientMessageKey: parsed.clientMessageKey ?? null,
  };

  insertChatMessage(message);
  touchChatThread(thread.id, message.sentAt);

  writeAuditEvent({
    actorId: participantId,
    action: "chat.message_sent",
    resourceType: "chat_thread",
    resourceId: thread.id,
    metadata: { messageId: message.id },
  });

  return { statusCode: 201, body: message };
}
