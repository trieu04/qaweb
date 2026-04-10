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
    reviewerId: "user-1",
    bookId: "listing-2",
    rating: 4,
    headline: "Vừa vui nhộn vừa hồi hộp đến cuối cùng",
    body: "Một cuốn sách khiến mình muốn gạch chân liên tục. Nếu bạn thích sci-fi có nhịp tốt và cảm giác rất điện ảnh thì đây là lựa chọn tuyệt vời.",
    createdAt: "2026-03-28T09:00:00.000Z",
    likeCount: 18,
    commentCount: 3
  },
  {
    id: "review-3",
    reviewerId: "user-1",
    bookId: "listing-2",
    rating: 5,
    headline: "Đọc xong chỉ muốn giới thiệu cho tất cả bạn bè",
    body: "Bookflow nên có nhiều đầu sách kiểu này hơn trong mục sci-fi. Mình rất thích tốc độ kể chuyện và mức độ dễ tiếp cận của cuốn này.",
    createdAt: "2026-03-21T09:00:00.000Z",
    likeCount: 30,
    commentCount: 9
  }
];
