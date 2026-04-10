import { PageLayout } from "@/components/shared/PageLayout";
import { ReviewCard } from "@/components/shared/ReviewCard";
import { Input } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { listings } from "@/fixtures/listings";
import { reviews } from "@/fixtures/reviews";
import { users } from "@/fixtures/users";

export function ReviewsPage() {
  return (
    <PageLayout
      breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Review sách" }]}
      description="Bề mặt nền cho feed review, trust cues và hành động cộng đồng an toàn."
      title="Review từ cộng đồng Bookflow"
    >
      <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="surface-card flex flex-col gap-4 p-6">
          <SectionHeading eyebrow="Tìm review" title="Bộ lọc nhanh" description="Filter chi tiết sẽ được mở rộng ở User Story 3." />
          <Input label="Tìm theo sách hoặc người review" placeholder="Nhập từ khoá..." />
          <div className="rounded-[16px] bg-brand-cream p-4 text-sm leading-6 text-brand-ink-muted">
            Nhãn trạng thái và mức độ uy tín luôn đi kèm văn bản mô tả, không chỉ dựa vào màu sắc.
          </div>
        </aside>
        <div className="grid gap-6">
          {reviews.map((review) => {
            const reviewer = users.find((user) => user.id === review.reviewerId);
            const book = listings.find((listing) => listing.id === review.bookId);
            return reviewer && book ? <ReviewCard book={book} key={review.id} review={review} reviewer={reviewer} /> : null;
          })}
        </div>
      </section>
    </PageLayout>
  );
}
