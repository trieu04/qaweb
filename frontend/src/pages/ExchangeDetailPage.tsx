import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/shared/PageLayout";
import { listings } from "@/fixtures/listings";
import { users } from "@/fixtures/users";

const ownedBooks = [
  "Project Hail Mary",
  "The Midnight Library",
  "Sapiens",
  "The Shadow of the Wind"
];

export function ExchangeDetailPage() {
  const { listingId } = useParams();
  const listing = useMemo(() => listings.find((item) => item.id === listingId) ?? listings[0], [listingId]);
  const owner = users.find((user) => user.id === listing.ownerId) ?? users[1];

  return (
    <PageLayout>
      <div className="section-shell space-y-10 py-12 md:py-16">
        <button className="flex items-center gap-2 text-sm font-semibold text-brand-secondary" type="button"><ArrowLeft className="h-4.5 w-4.5" /> Quay lại</button>

        <section className="grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <div className="relative overflow-hidden rounded-[34px] bg-white shadow-[0_16px_44px_rgba(49,49,49,0.08)]">
            <img alt={listing.title} className="aspect-[0.82] w-full object-cover" src={listing.coverImageUrl} />
            <span className="absolute left-5 top-5 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-white">Like New</span>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-[clamp(2.6rem,4vw,4.2rem)] font-bold uppercase leading-none tracking-[-0.05em] text-brand-secondary">{listing.title}</h1>
              <p className="mt-3 text-xl text-brand-ink-muted">{listing.author}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="rounded-full bg-[#edf2e8] px-4 py-2 font-medium text-brand-secondary">{listing.genre}</span>
              <span className="rounded-full bg-[#fff1df] px-4 py-2 font-medium text-brand-primary">Like New</span>
            </div>
            <div className="flex items-center gap-4 rounded-[22px] bg-white p-5 shadow-[0_12px_28px_rgba(49,49,49,0.06)]">
              <img alt={owner.displayName} className="h-16 w-16 rounded-full object-cover" src={owner.avatarUrl} />
              <div>
                <p className="text-lg font-semibold text-brand-ink">{owner.displayName}</p>
                <p className="flex items-center gap-1 text-sm text-brand-ink-muted">
                  {Array.from({ length: 5 }).map((_, index) => <Star className="h-4 w-4 fill-current text-brand-primary" key={index} />)} 4.9/5
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Mô tả</p>
              <p className="text-lg leading-8 text-brand-ink-muted">
                {listing.description} Cuốn sách được bảo quản tốt, rất hợp để trao đổi với các tựa cùng chiều sâu hoặc có nhịp kể mạnh mẽ tương tự.
              </p>
            </div>
          </div>
        </section>

        <section className="surface-card bookflow-shadow-hero rounded-[34px] border-0 bg-white p-6 md:p-8">
          <div className="space-y-8">
            <div>
              <h2 className="text-[1.9rem] font-semibold text-brand-secondary">Chọn sách của bạn</h2>
              <p className="mt-2 text-brand-ink-muted">Chọn một cuốn phù hợp để gửi kèm yêu cầu trao đổi đến chủ sách.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-5">
              {ownedBooks.map((book, index) => (
                <div className={`rounded-[24px] p-4 text-center ${index === 4 ? "border-2 border-dashed border-[#d9cdbb] bg-[#fcfaf6]" : "bg-[#fcfaf6]"}`} key={book}>
                  <div className={`mx-auto mb-4 h-36 w-24 rounded-[16px] ${index === 4 ? "grid place-items-center bg-white text-4xl text-brand-primary" : "placeholder-grid"}`}>
                    {index === 4 ? "+" : null}
                  </div>
                  <p className="text-sm font-semibold text-brand-ink">{index === 4 ? "Thêm sách mới" : book}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-5">
              <div className="rounded-[24px] border border-[#e7decd] px-5 py-4">
                <p className="mb-2 text-sm font-semibold text-brand-secondary">Địa điểm nhận sách</p>
                <p className="text-sm text-brand-ink-muted">Nhà sách công cộng, quán cà phê sáng rõ hoặc thư viện gần bạn</p>
              </div>
              <div className="rounded-[24px] border border-[#e7decd] px-5 py-4">
                <p className="mb-2 text-sm font-semibold text-brand-secondary">Lời nhắn</p>
                <p className="text-sm text-brand-ink-muted">Xin chào, mình rất muốn đổi cuốn này và có thể chủ động thời gian vào cuối tuần.</p>
              </div>
              <div className="rounded-[24px] bg-[#fff1df] px-5 py-4 text-sm leading-7 text-brand-ink-muted">
                <p className="font-semibold text-brand-primary">Quy trình đặt cọc</p>
                Bạn chỉ cần hoàn tất đặt cọc sau khi chủ sách chấp nhận yêu cầu. Hiện tại hãy xác nhận lại địa điểm gặp an toàn trước khi gửi.
              </div>
            </div>
            <Button className="orange-button-shadow w-full rounded-[22px] py-4 text-base">Gửi yêu cầu</Button>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
