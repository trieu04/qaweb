import { ArrowRight, ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatRelativeHours } from "@/lib/utils";
import type { BookListing, ExchangeRequest, UserProfile } from "@/lib/types";

interface RequestCardProps {
  request: ExchangeRequest;
  requester: UserProfile;
  recipient: UserProfile;
  requestedBook: BookListing;
  offeredBooks: BookListing[];
}

export function RequestCard({ request, requester, recipient, requestedBook, offeredBooks }: RequestCardProps) {
  const primaryOfferedBook = offeredBooks[0];

  if (request.status === "accepted") {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={requester.displayName} className="h-14 w-14 rounded-full object-cover" src={requester.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{requester.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">Hồ Chí Minh • {formatRelativeHours(5)}</p>
            </div>
          </div>
          <span className="rounded-full bg-[#e6f0e8] px-4 py-2 text-sm font-semibold text-brand-secondary">Đã chấp nhận</span>
        </div>
        <div className="rounded-[24px] border border-[#edf0e8] bg-[#fbfdf8] p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-secondary">Tình trạng vận chuyển</p>
            <span className="rounded-full bg-white px-4 py-2 text-sm text-brand-ink-muted">{request.locationLabel}</span>
          </div>
          <div className="grid gap-5 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
            <div className="text-sm font-semibold text-brand-secondary">Chuẩn bị</div>
            <div className="h-[3px] rounded-full bg-brand-secondary/70" />
            <div className="text-sm font-semibold text-brand-secondary">Vận chuyển</div>
            <div className="h-[3px] rounded-full bg-[#ddd6c9]" />
            <div className="text-sm font-semibold text-brand-ink-muted">Đã nhận</div>
          </div>
          <div className="mt-5 flex items-center justify-between text-sm text-brand-ink-muted">
            <p>Dự kiến giao: 24 tháng 10</p>
            <button className="flex items-center gap-2 font-semibold text-brand-secondary" type="button">Xem chi tiết <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </Card>
    );
  }

  if (request.requesterId === "user-1") {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={recipient.displayName} className="h-14 w-14 rounded-full object-cover" src={recipient.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{recipient.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">Hồ Chí Minh • {formatRelativeHours(2)}</p>
            </div>
          </div>
          <span className="rounded-full bg-[#fff1df] px-4 py-2 text-sm font-semibold text-brand-primary">Đã gửi yêu cầu</span>
        </div>
        <div className="flex items-center gap-4 rounded-[24px] bg-[#fcfaf5] p-5">
          <img alt={requestedBook.title} className="h-20 w-16 rounded-[12px] object-cover" src={requestedBook.coverImageUrl} />
          <div className="text-sm leading-7 text-brand-ink-muted">
            Bạn đã yêu cầu đổi <span className="font-semibold text-brand-ink">&quot;{requestedBook.title}&quot;</span> để lấy <span className="font-semibold text-brand-ink">&quot;{primaryOfferedBook?.title}&quot;</span>.
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button className="text-sm font-semibold text-brand-primary" type="button">Huỷ yêu cầu</button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img alt={requester.displayName} className="h-14 w-14 rounded-full object-cover" src={requester.avatarUrl} />
          <div>
            <h3 className="text-lg font-semibold text-brand-ink">{requester.displayName}</h3>
            <p className="text-sm text-brand-ink-muted">Hồ Chí Minh • {formatRelativeHours(2)}</p>
          </div>
        </div>
        <span className="rounded-full bg-[#fff1df] px-4 py-2 text-sm font-semibold text-[#cb8d2e]">Đang chờ</span>
      </div>
      <div className="rounded-[28px] bg-[#fcfaf6] p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <div className="rounded-[24px] bg-white p-4 text-center shadow-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Họ đề xuất</p>
            <img alt={primaryOfferedBook?.title} className="mx-auto h-44 w-32 rounded-[18px] object-cover" src={primaryOfferedBook?.coverImageUrl} />
            <p className="mt-4 text-base font-semibold text-brand-ink">{primaryOfferedBook?.title}</p>
            <p className="text-sm text-brand-ink-muted">{primaryOfferedBook?.author}</p>
          </div>
          <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-cream text-brand-primary"><ArrowRightLeft className="h-6 w-6" /></div>
          <div className="rounded-[24px] bg-white p-4 text-center shadow-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Sách của bạn</p>
            <img alt={requestedBook.title} className="mx-auto h-44 w-32 rounded-[18px] object-cover" src={requestedBook.coverImageUrl} />
            <p className="mt-4 text-base font-semibold text-brand-ink">{requestedBook.title}</p>
            <p className="text-sm text-brand-ink-muted">{requestedBook.author}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button className="rounded-[16px] px-6" variant="ghost">Từ chối</Button>
        <Button className="rounded-[16px] px-6">Chấp nhận yêu cầu</Button>
      </div>
    </Card>
  );
}
