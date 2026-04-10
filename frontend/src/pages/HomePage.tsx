import { PageLayout } from "@/components/shared/PageLayout";
import { BookCard } from "@/components/shared/BookCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { listings } from "@/fixtures/listings";
import { users } from "@/fixtures/users";

export function HomePage() {
  return (
    <PageLayout
      description="Nền tảng trao đổi sách theo thiết kế Bookflow, ưu tiên trải nghiệm rõ ràng, an toàn và giàu niềm tin cộng đồng."
      title="Trao đổi sách theo cách nhẹ nhàng, an tâm và đúng gu đọc"
    >
      <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="surface-card flex flex-col gap-6 p-8">
          <SectionHeading
            eyebrow="Bookflow"
            title="Khởi động bộ khung giao diện cho toàn bộ hành trình trao đổi"
            description="Phase 1 và Phase 2 đã dựng app shell, token, fixture, primitive và layout nền để các user story tiếp theo bám theo đúng thiết kế."
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              "Tìm sách phù hợp theo thể loại và trạng thái",
              "Xem tín hiệu tin cậy trước khi gửi yêu cầu",
              "Giữ nhắc nhở an toàn xuyên suốt mọi bề mặt"
            ].map((item) => (
              <div className="rounded-[20px] bg-brand-cream p-4 text-sm leading-6 text-brand-ink-muted" key={item}>
                {item}
              </div>
            ))}
          </div>
        </div>
        <EmptyState
          actionLabel="Xem nhanh kiến trúc"
          description="Các section nội dung chi tiết của homepage sẽ được mở rộng ở User Story 1."
          title="Khung nội dung trang chủ đã sẵn sàng"
        />
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Sách nổi bật"
          title="Preview hệ thẻ sách và tín hiệu trực quan dùng chung"
          description="Các thẻ này là nền cho browse, detail, request và review."
        />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => {
            const owner = users.find((user) => user.id === listing.ownerId);
            return owner ? <BookCard key={listing.id} listing={listing} owner={owner} /> : null;
          })}
        </div>
      </section>
    </PageLayout>
  );
}
