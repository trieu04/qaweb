import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/shared/PageLayout";
import { ReviewCard } from "@/components/shared/ReviewCard";
import { listings } from "@/fixtures/listings";
import { reviews } from "@/fixtures/reviews";
import { users } from "@/fixtures/users";

export function ReviewsPage() {
  const trendingBooks = listings.filter((listing) => ["listing-6", "listing-4", "listing-1", "listing-5"].includes(listing.id));

  return (
    <PageLayout>
      <div className="section-shell space-y-10 py-12 md:py-16">
        <div className="space-y-6">
          <h1 className="bookflow-page-title">Góc đọc giả</h1>
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="flex min-h-[62px] flex-1 items-center rounded-full border border-[#e7decd] bg-white px-6 shadow-[0_10px_30px_rgba(49,49,49,0.05)]">
              <input className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-brand-ink-muted" placeholder="Tìm review theo tên sách hoặc tác giả" />
              <Search className="h-4.5 w-4.5 text-brand-primary" />
            </div>
            <Button className="orange-button-shadow rounded-full px-7" variant="primary">+ Viết đánh giá</Button>
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="text-[1.9rem] font-semibold text-brand-secondary">Bảng tin đánh giá</h2>
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="grid gap-6">
              {reviews.map((review) => {
                const reviewer = users.find((user) => user.id === review.reviewerId);
                const book = listings.find((listing) => listing.id === review.bookId);
                return reviewer && book ? <ReviewCard book={book} key={review.id} review={review} reviewer={reviewer} /> : null;
              })}
            </div>
            <aside className="surface-card h-fit rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
              <h3 className="text-[1.35rem] font-semibold text-brand-secondary">Sách thịnh hành</h3>
              <div className="mt-5 space-y-4">
                {trendingBooks.map((book) => (
                  <div className="flex items-center gap-4" key={book.id}>
                    <img alt={book.title} className="h-20 w-14 rounded-[14px] object-cover" src={book.coverImageUrl} />
                    <div>
                      <p className="font-semibold text-brand-ink">{book.title}</p>
                      <p className="text-sm text-brand-ink-muted">{book.author}</p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
