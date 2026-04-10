import { useNavigate } from "react-router-dom";
import { MapPin, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { TrustCard } from "@/components/shared/TrustCard";
import { routes } from "@/lib/routes";
import type { BookListing, UserProfile } from "@/lib/types";
import type { OwnedBookSummary } from "@/fixtures/ownedBooks";

const conditionLabelMap: Record<BookListing["condition"], string> = {
  new: "Mới",
  "like-new": "Gần như mới",
  good: "Tốt",
  fair: "Khá"
};

interface ExchangeDetailViewProps {
  listing: BookListing;
  owner: UserProfile;
  offeredBooks: OwnedBookSummary[];
}

export function ExchangeDetailView({ listing, owner, offeredBooks }: ExchangeDetailViewProps) {
  const navigate = useNavigate();
  const conditionLabel = conditionLabelMap[listing.condition];

  return (
    <div className="exchange-detail-page section-shell space-y-10 py-12 md:py-16">
      <Breadcrumbs
        items={[
          { label: "Trang chủ", href: routes.home },
          { label: "Trao đổi sách", href: routes.exchange },
          { label: listing.title }
        ]}
      />

      <button
        className="focus-ring flex items-center gap-2 rounded-full px-2 py-1 text-sm font-semibold text-brand-secondary"
        onClick={() => navigate(-1)}
        type="button"
      >
        <span aria-hidden>←</span> Quay lại
      </button>

      <section className="grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
        <div className="relative overflow-hidden rounded-[34px] bg-white shadow-[0_16px_44px_rgba(49,49,49,0.08)]">
          <img alt={listing.title} className="aspect-[0.82] w-full object-cover" src={listing.coverImageUrl} />
          <span className="absolute left-5 top-5 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-white">{conditionLabel}</span>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-[clamp(2.6rem,4vw,4.2rem)] font-bold uppercase leading-none tracking-[-0.05em] text-brand-secondary">{listing.title}</h1>
            <p className="mt-3 text-xl text-brand-ink-muted">{listing.author}</p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-[#edf2e8] px-4 py-2 font-medium text-brand-secondary">{listing.genre}</span>
            <span className="rounded-full bg-[#fff1df] px-4 py-2 font-medium text-brand-primary">{conditionLabel}</span>
          </div>
          <TrustCard user={owner} />
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Mô tả</p>
            <p className="text-lg leading-8 text-brand-ink-muted">
              {listing.description}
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
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {offeredBooks.map((book) => (
              <div className="rounded-[24px] bg-[#fcfaf6] p-4 text-center" key={book.id}>
                <img
                  alt={book.title}
                  className="mx-auto mb-4 h-36 w-24 rounded-[16px] object-cover"
                  src={book.coverImageUrl}
                />
                <p className="text-sm font-semibold text-brand-ink">{book.title}</p>
              </div>
            ))}
            <div className="rounded-[24px] border-2 border-dashed border-[#d9cdbb] bg-[#fcfaf6] p-4 text-center">
              <div className="mx-auto mb-4 grid h-36 w-24 place-items-center rounded-[16px] bg-white text-4xl text-brand-primary">
                +
              </div>
              <p className="text-sm font-semibold text-brand-ink">Thêm sách mới</p>
            </div>
          </div>
          <div className="grid gap-5">
            <div className="rounded-[24px] border border-[#e7decd] px-5 py-4">
              <p className="mb-2 text-sm font-semibold text-brand-secondary">Địa điểm nhận sách</p>
              <p className="flex items-start gap-2 text-sm text-brand-ink-muted"><MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />Ưu tiên thư viện, nhà sách công cộng hoặc quán cà phê sáng rõ để cả hai bên dễ xác nhận và an tâm gặp mặt.</p>
            </div>
            <div className="rounded-[24px] border border-[#e7decd] px-5 py-4">
              <p className="mb-2 text-sm font-semibold text-brand-secondary">Lời nhắn</p>
              <p className="text-sm text-brand-ink-muted">Xin chào, mình rất muốn đổi cuốn này và có thể chủ động thời gian vào cuối tuần.</p>
            </div>
            <div className="rounded-[24px] bg-[#fff1df] px-5 py-4 text-sm leading-7 text-brand-ink-muted">
              <p className="flex items-center gap-2 font-semibold text-brand-primary"><ShieldCheck aria-hidden className="h-4.5 w-4.5" />Quy trình đặt cọc & giao sách an toàn</p>
              Bạn chỉ cần hoàn tất đặt cọc sau khi chủ sách chấp nhận yêu cầu. Hiện tại hãy xác nhận điểm hẹn công cộng, tránh chia sẻ thông tin nhạy cảm và ưu tiên khung giờ đông người trước khi gửi.
            </div>
          </div>
          <Button className="orange-button-shadow w-full rounded-[22px] py-4 text-base">Gửi yêu cầu</Button>
        </div>
      </section>
    </div>
  );
}
