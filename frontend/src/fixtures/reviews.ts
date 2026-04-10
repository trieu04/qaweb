import type { ReviewEntry } from "@/lib/types";

export const reviews: ReviewEntry[] = [
  {
    id: "review-1",
    reviewerId: "user-2",
    bookId: "listing-3",
    rating: 5,
    headline: "Trao đổi rất mượt và đúng hẹn",
    body: "Đóng gói sách cẩn thận, trao đổi ở nơi công cộng an toàn và phản hồi rất nhanh.",
    createdAt: "2026-04-02T09:00:00.000Z",
    likeCount: 18,
    commentCount: 4
  },
  {
    id: "review-2",
    reviewerId: "user-3",
    bookId: "listing-1",
    rating: 4,
    headline: "Sách đúng mô tả",
    body: "Bìa có vài vết xước nhỏ nhưng nội dung sạch, trao đổi thân thiện.",
    createdAt: "2026-03-28T09:00:00.000Z",
    likeCount: 11,
    commentCount: 2
  }
];
