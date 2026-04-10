import type { ExchangeRequest } from "@/lib/types";

export const requests: ExchangeRequest[] = [
  {
    id: "request-1",
    requesterId: "user-2",
    recipientId: "user-1",
    requestedBookId: "listing-2",
    offeredBookIds: ["listing-1"],
    message: "Mình rất muốn đổi Nhà giả kim lấy Project Hail Mary nếu bạn thấy ổn.",
    status: "pending",
    createdAt: "2026-04-07T09:00:00.000Z",
    updatedAt: "2026-04-07T09:00:00.000Z",
    locationLabel: "Hồ Chí Minh · 2 giờ trước"
  },
  {
    id: "request-2",
    requesterId: "user-2",
    recipientId: "user-1",
    requestedBookId: "listing-2",
    offeredBookIds: ["listing-1"],
    status: "accepted",
    createdAt: "2026-04-03T09:00:00.000Z",
    updatedAt: "2026-04-04T09:00:00.000Z",
    locationLabel: "ID: #BF88291"
  },
  {
    id: "request-3",
    requesterId: "user-1",
    recipientId: "user-4",
    requestedBookId: "listing-3",
    offeredBookIds: ["listing-4"],
    status: "pending",
    createdAt: "2026-04-06T09:00:00.000Z",
    updatedAt: "2026-04-06T09:00:00.000Z",
    locationLabel: "Bạn đã gửi yêu cầu"
  },
  {
    id: "request-4",
    requesterId: "user-4",
    recipientId: "user-1",
    requestedBookId: "listing-2",
    offeredBookIds: ["listing-6"],
    status: "rejected",
    createdAt: "2026-04-01T09:00:00.000Z",
    updatedAt: "2026-04-01T12:00:00.000Z",
    locationLabel: "Lời mời đã bị từ chối"
  }
];
