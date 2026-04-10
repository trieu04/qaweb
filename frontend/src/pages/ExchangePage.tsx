import { PageLayout } from "@/components/shared/PageLayout";
import { BookCard } from "@/components/shared/BookCard";
import { Input } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { listings } from "@/fixtures/listings";
import { users } from "@/fixtures/users";

export function ExchangePage() {
  return (
    <PageLayout
      breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Trao đổi sách" }]}
      description="Route browse nền tảng với vùng tìm kiếm, gợi ý filter và lưới card dùng chung."
      title="Khám phá sách có thể trao đổi"
    >
      <section className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <aside className="surface-card flex flex-col gap-4 p-6">
          <SectionHeading eyebrow="Bộ lọc" title="Tìm nhanh" description="Bản drawer/filter chi tiết sẽ tiếp tục được mở rộng ở User Story 1." />
          <Input label="Tìm theo tên sách" placeholder="Atomic Habits, Dế Mèn..." />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {[
              "Thể loại: Thiếu nhi",
              "Trạng thái: Like new",
              "Khoảng cách an toàn",
              "Đổi trong tuần này"
            ].map((label) => (
              <div className="rounded-[16px] border border-brand-border bg-white px-4 py-3 text-sm text-brand-ink-muted" key={label}>
                {label}
              </div>
            ))}
          </div>
        </aside>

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
