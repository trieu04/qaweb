import type { ChatMessage, ChatThread } from "@/lib/types";

export const chatThreads: ChatThread[] = [
  {
    id: "thread-1",
    exchangeRequestId: "request-1",
    participantIds: ["user-1", "user-2"],
    contextLabel: "Nhà giả kim đổi lấy Project Hail Mary",
    unreadCount: 2,
    lastMessageAt: "2026-04-08T05:30:00.000Z"
  },
  {
    id: "thread-2",
    exchangeRequestId: "request-3",
    participantIds: ["user-1", "user-4"],
    contextLabel: "The Shadow of the Wind đổi lấy The Name of the Rose",
    unreadCount: 0,
    lastMessageAt: "2026-04-07T13:40:00.000Z"
  }
];

export const chatMessages: ChatMessage[] = [
  {
    id: "message-1",
    threadId: "thread-1",
    senderId: "user-2",
    body: "Chào bạn, mình muốn hỏi Project Hail Mary hiện còn chắc tay không? Có ghi chú hay gấp mép nhiều không?",
    sentAt: "2026-04-08T05:20:00.000Z",
    deliveryState: "read"
  },
  {
    id: "message-2",
    threadId: "thread-1",
    senderId: "user-1",
    body: "Sách còn rất ổn nhé, chỉ có vài vết xước nhẹ ở bìa thôi, bên trong không có ghi chú gì cả 😊",
    sentAt: "2026-04-08T05:30:00.000Z",
    deliveryState: "sent"
  },
  {
    id: "message-3",
    threadId: "thread-1",
    senderId: "user-2",
    body: "Perfect. Nếu tiện, mình muốn hẹn ở thư viện công cộng cuối tuần này nhé.",
    sentAt: "2026-04-08T05:34:00.000Z",
    deliveryState: "read"
  },
  {
    id: "message-4",
    threadId: "thread-2",
    senderId: "user-4",
    body: "Mình đang giữ The Name of the Rose và có thể gặp ở quán cà phê sáng rõ gần trung tâm vào chiều thứ bảy.",
    sentAt: "2026-04-07T13:34:00.000Z",
    deliveryState: "read"
  },
  {
    id: "message-5",
    threadId: "thread-2",
    senderId: "user-1",
    body: "Tuyệt vời, mình sẽ mang The Shadow of the Wind bản bọc plastic. Tối nay mình xác nhận lại điểm hẹn công cộng nhé.",
    sentAt: "2026-04-07T13:40:00.000Z",
    deliveryState: "read"
  }
];
