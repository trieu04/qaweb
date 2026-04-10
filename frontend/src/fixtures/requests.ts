import type { ExchangeRequest } from "@/lib/types";

export const requests: ExchangeRequest[] = [
  {
    id: "request-1",
    requesterId: "user-1",
    recipientId: "user-2",
    requestedBookId: "listing-1",
    offeredBookIds: ["listing-2"],
    message: "Mình có thể trao vào cuối tuần tại quán cà phê đông người.",
    status: "pending",
    createdAt: "2026-04-07T09:00:00.000Z",
    updatedAt: "2026-04-07T09:00:00.000Z",
    locationLabel: "Nhà sách Cá Chép - địa điểm công cộng"
  },
  {
    id: "request-2",
    requesterId: "user-3",
    recipientId: "user-1",
    requestedBookId: "listing-3",
    offeredBookIds: ["listing-1"],
    status: "accepted",
    createdAt: "2026-04-03T09:00:00.000Z",
    updatedAt: "2026-04-04T09:00:00.000Z",
    locationLabel: "Sảnh thư viện - có bảo vệ"
  }
];
