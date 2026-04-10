export interface OwnedBookSummary {
  id: string;
  title: string;
  coverImageUrl: string;
}

export const currentUserOwnedBooks: OwnedBookSummary[] = [
  {
    id: "owned-1",
    title: "Project Hail Mary",
    coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "owned-2",
    title: "The Midnight Library",
    coverImageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "owned-3",
    title: "Sapiens",
    coverImageUrl: "https://images.unsplash.com/photo-1521056787327-0b51c08d6d50?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "owned-4",
    title: "The Shadow of the Wind",
    coverImageUrl: "https://images.unsplash.com/photo-1511108690759-009324a90311?auto=format&fit=crop&w=800&q=80"
  }
];
