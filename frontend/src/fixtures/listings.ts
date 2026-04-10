import type { BookListing } from "@/lib/types";

export const listings: BookListing[] = [
  {
    id: "listing-1",
    title: "Nhà giả kim",
    author: "Paolo Coelho",
    genre: "Fiction",
    condition: "like-new",
    coverImageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80",
    description: "Một bản in rất sạch, gáy đẹp, phù hợp cho người muốn bắt đầu lại hành trình đọc văn học truyền cảm hứng.",
    ownerId: "user-2",
    ratingSnapshot: 4.8,
    availabilityStatus: "available"
  },
  {
    id: "listing-2",
    title: "Project Hail Mary",
    author: "Andy Weir",
    genre: "Sci-Fi & Fantasy",
    condition: "good",
    coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
    description: "Sách còn chắc tay, có vài nếp gấp nhẹ ở bìa nhưng phần ruột sạch và rất dễ đọc.",
    ownerId: "user-1",
    ratingSnapshot: 4.6,
    availabilityStatus: "pending"
  },
  {
    id: "listing-3",
    title: "The Name of the Rose",
    author: "Umberto Eco",
    genre: "Mystery & Crime",
    condition: "new",
    coverImageUrl: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=800&q=80",
    description: "Bản mới, rất hợp cho ai thích không khí cổ điển và trinh thám đậm đặc biểu tượng học.",
    ownerId: "user-3",
    ratingSnapshot: 4.9,
    availabilityStatus: "available"
  },
  {
    id: "listing-4",
    title: "The Shadow of the Wind",
    author: "Carlos Ruiz Zafón",
    genre: "Fiction",
    condition: "like-new",
    coverImageUrl: "https://images.unsplash.com/photo-1511108690759-009324a90311?auto=format&fit=crop&w=800&q=80",
    description: "Bản bìa mềm rất đẹp, cảm giác đọc êm tay, thích hợp để đổi cùng sách văn học châu Âu.",
    ownerId: "user-4",
    ratingSnapshot: 4.7,
    availabilityStatus: "available"
  },
  {
    id: "listing-5",
    title: "Sapiens",
    author: "Yuval Noah Harari",
    genre: "Non-Fiction",
    condition: "good",
    coverImageUrl: "https://images.unsplash.com/photo-1521056787327-0b51c08d6d50?auto=format&fit=crop&w=800&q=80",
    description: "Có bookmark và ghi chú nhẹ, vẫn rất phù hợp cho người muốn đọc nonfiction nền tảng.",
    ownerId: "user-2",
    ratingSnapshot: 4.8,
    availabilityStatus: "available"
  },
  {
    id: "listing-6",
    title: "Circe",
    author: "Madeline Miller",
    genre: "Sci-Fi & Fantasy",
    condition: "like-new",
    coverImageUrl: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80",
    description: "Bản in dày dặn, mép sách sạch, phù hợp để trao đổi với các đầu sách fantasy đậm chất thần thoại.",
    ownerId: "user-3",
    ratingSnapshot: 4.5,
    availabilityStatus: "available"
  }
];
