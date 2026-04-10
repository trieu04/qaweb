import type { ReviewEntry } from "@/lib/types";

export const reviews: ReviewEntry[] = [
  {
    id: "review-1",
    reviewerId: "user-1",
    bookId: "listing-2",
    rating: 5,
    headline: "Một kiệt tác khoa học viễn tưởng",
    body: "Project Hail Mary giữ nhịp cực kỳ cuốn hút, nhân vật giàu năng lượng và cách triển khai khoa học vừa thông minh vừa giàu cảm xúc.",
    createdAt: "2026-04-02T09:00:00.000Z",
    likeCount: 24,
    commentCount: 5
  },
  {
    id: "review-2",
    reviewerId: "user-3",
    bookId: "listing-1",
    rating: 4,
    headline: "Bầu không khí huyền hoặc và rất khó quên",
    body: "Circe có giọng kể mềm nhưng rất sắc, khiến mình cảm nhận rõ sức mạnh, nỗi cô đơn và cách một nhân vật tự tái định nghĩa bản thân.",
    createdAt: "2026-03-28T09:00:00.000Z",
    likeCount: 18,
    commentCount: 3
  },
  {
    id: "review-3",
    reviewerId: "user-4",
    bookId: "listing-6",
    rating: 5,
    headline: "Một cuốn sách khiến mình dừng lại rất nhiều lần để suy nghĩ",
    body: "Sapiens không phải cuốn sách dễ đọc nhanh, nhưng cách tác giả kết nối lịch sử, niềm tin và cấu trúc xã hội khiến mình thấy cực kỳ đáng giá.",
    createdAt: "2026-03-21T09:00:00.000Z",
    likeCount: 30,
    commentCount: 9
  },
  {
    id: "review-4",
    reviewerId: "user-2",
    bookId: "listing-5",
    rating: 5,
    headline: "Nhịp kể ấm áp và chữa lành đúng lúc",
    body: "The Midnight Library cho mình cảm giác được lùi lại để nhìn đời sống từ một góc khác. Phù hợp với ai đang muốn đọc thứ gì đó dịu nhưng vẫn gợi suy nghĩ.",
    createdAt: "2026-03-17T08:00:00.000Z",
    likeCount: 22,
    commentCount: 6
  },
  {
    id: "review-5",
    reviewerId: "user-3",
    bookId: "listing-3",
    rating: 3,
    headline: "Ý tưởng hay nhưng nhịp đọc hơi chậm ở giữa sách",
    body: "Mình thích cách cuốn sách đặt ra câu hỏi về ký ức và lựa chọn, tuy nhiên phần giữa hơi dài. Dù vậy đoạn kết vẫn đủ mạnh để giữ cảm xúc lại.",
    createdAt: "2026-03-10T14:30:00.000Z",
    likeCount: 9,
    commentCount: 2
  }
];
