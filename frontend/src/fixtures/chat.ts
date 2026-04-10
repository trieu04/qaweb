import type { ChatMessage, ChatThread } from "@/lib/types";

export const chatThreads: ChatThread[] = [
  {
    id: "thread-1",
    exchangeRequestId: "request-1",
    participantIds: ["user-1", "user-2"],
    contextLabel: "Trao đổi Dế Mèn Phiêu Lưu Ký ↔ Nhà Giả Kim",
    unreadCount: 2,
    lastMessageAt: "2026-04-08T05:30:00.000Z"
  }
];

export const chatMessages: ChatMessage[] = [
  {
    id: "message-1",
    threadId: "thread-1",
    senderId: "user-2",
    body: "Mình xác nhận trao đổi chiều thứ bảy nhé.",
    sentAt: "2026-04-08T05:20:00.000Z",
    deliveryState: "read"
  },
  {
    id: "message-2",
    threadId: "thread-1",
    senderId: "user-1",
    body: "Ổn áp, mình chọn địa điểm đông người như đã thống nhất.",
    sentAt: "2026-04-08T05:30:00.000Z",
    deliveryState: "sent"
  }
];
