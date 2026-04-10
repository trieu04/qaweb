import type { ChatMessage, ChatThread } from "@/lib/types";

export const chatThreads: ChatThread[] = [
  {
    id: "thread-1",
    exchangeRequestId: "request-1",
    participantIds: ["user-1", "user-3"],
    contextLabel: "Sapiens đổi lấy The Midnight Library",
    unreadCount: 2,
    lastMessageAt: "2026-04-08T05:30:00.000Z"
  }
];

export const chatMessages: ChatMessage[] = [
  {
    id: "message-1",
    threadId: "thread-1",
    senderId: "user-3",
    body: "Hi! I wanted to ask—what condition is The Midnight Library in? Any annotations or damage?",
    sentAt: "2026-04-08T05:20:00.000Z",
    deliveryState: "read"
  },
  {
    id: "message-2",
    threadId: "thread-1",
    senderId: "user-1",
    body: "It’s in excellent condition! Just a little shelf wear, but no markings inside. 😊",
    sentAt: "2026-04-08T05:30:00.000Z",
    deliveryState: "sent"
  }
];
