import type { BookListing } from "@/lib/types";

export const listings: BookListing[] = [
  {
    id: "listing-1",
    title: "Dế Mèn Phiêu Lưu Ký",
    author: "Tô Hoài",
    genre: "Thiếu nhi",
    condition: "like-new",
    coverImageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80",
    description: "Bản in đẹp, giấy còn mới, phù hợp để trao đổi cùng các đầu sách văn học Việt Nam.",
    ownerId: "user-2",
    ratingSnapshot: 4.8,
    availabilityStatus: "available"
  },
  {
    id: "listing-2",
    title: "Nhà Giả Kim",
    author: "Paulo Coelho",
    genre: "Truyền cảm hứng",
    condition: "good",
    coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
    description: "Có vài ghi chú nhỏ bằng bút chì, nội dung vẫn sạch và dễ đọc.",
    ownerId: "user-3",
    ratingSnapshot: 4.6,
    availabilityStatus: "pending"
  },
  {
    id: "listing-3",
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Kỹ năng",
    condition: "new",
    coverImageUrl: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=800&q=80",
    description: "Sách mới nguyên seal, ưu tiên đổi sách self-help hoặc quản trị.",
    ownerId: "user-2",
    ratingSnapshot: 4.9,
    availabilityStatus: "available"
  }
];
