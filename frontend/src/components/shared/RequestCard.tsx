import { ArrowRight, ArrowRightLeft, CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusChip } from "@/components/ui/StatusChip";
import { currentUser } from "@/fixtures/users";
import { formatDateLabel, formatRelativeHours } from "@/lib/utils";
import type { BookListing, ExchangeRequest, UserProfile } from "@/lib/types";

interface RequestCardProps {
  request: ExchangeRequest;
  requester: UserProfile;
  recipient: UserProfile;
  requestedBook: BookListing;
  offeredBooks: BookListing[];
  actionsDisabled?: boolean;
}

function ExchangePair({
  leftLabel,
  leftBook,
  rightLabel,
  rightBook,
  muted = false
}: {
  leftLabel: string;
  leftBook?: BookListing;
  rightLabel: string;
  rightBook: BookListing;
  muted?: boolean;
}) {
  return (
    <div className={`rounded-[28px] bg-[#fcfaf6] p-5 ${muted ? "opacity-70" : ""}`}>
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="rounded-[24px] bg-white p-4 text-center shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">{leftLabel}</p>
          <img alt={leftBook?.title ?? "Sách đề xuất"} className="mx-auto h-44 w-32 rounded-[18px] object-cover" src={leftBook?.coverImageUrl} />
          <p className="mt-4 text-base font-semibold text-brand-ink">{leftBook?.title}</p>
          <p className="text-sm text-brand-ink-muted">{leftBook?.author}</p>
        </div>
        <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-cream text-brand-primary"><ArrowRightLeft aria-hidden className="h-6 w-6" /></div>
        <div className="rounded-[24px] bg-white p-4 text-center shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">{rightLabel}</p>
          <img alt={rightBook.title} className="mx-auto h-44 w-32 rounded-[18px] object-cover" src={rightBook.coverImageUrl} />
          <p className="mt-4 text-base font-semibold text-brand-ink">{rightBook.title}</p>
          <p className="text-sm text-brand-ink-muted">{rightBook.author}</p>
        </div>
      </div>
    </div>
  );
}

export function RequestCard({ request, requester, recipient, requestedBook, offeredBooks, actionsDisabled = false }: RequestCardProps) {
  const primaryOfferedBook = offeredBooks[0];
  const isOutgoing = request.requesterId === currentUser.id;
  const counterpart = isOutgoing ? recipient : requester;

  if (request.status === "completed") {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={counterpart.displayName} className="h-14 w-14 rounded-full object-cover" src={counterpart.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{counterpart.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">{counterpart.locationLabel} • {formatDateLabel(request.updatedAt)}</p>
            </div>
          </div>
          <StatusChip status="completed" />
        </div>
        <div className="rounded-[24px] border border-[#edf0e8] bg-[#fbfdf8] p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-secondary">Hành trình trao đổi</p>
            <span className="rounded-full bg-white px-4 py-2 text-sm text-brand-ink-muted">Hoàn tất vào {formatDateLabel(request.updatedAt)}</span>
          </div>
          <div className="grid gap-5 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
            <div className="text-sm font-semibold text-brand-secondary">Chuẩn bị</div>
            <div className="h-[3px] rounded-full bg-brand-secondary/70" />
            <div className="text-sm font-semibold text-brand-secondary">Vận chuyển</div>
            <div className="h-[3px] rounded-full bg-brand-secondary/70" />
            <div className="text-sm font-semibold text-brand-secondary">Đã nhận</div>
          </div>
          <div className="mt-5 flex items-center justify-between text-sm text-brand-ink-muted">
            <p>Đổi thành công tại {request.locationLabel}</p>
            <button className="focus-ring flex items-center gap-2 rounded-full px-2 py-1 font-semibold text-brand-secondary" type="button"><CheckCircle2 aria-hidden className="h-4 w-4" />Đánh giá trao đổi</button>
          </div>
        </div>
      </Card>
    );
  }

  if (request.status === "accepted") {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={counterpart.displayName} className="h-14 w-14 rounded-full object-cover" src={counterpart.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{counterpart.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">{counterpart.locationLabel} • {formatRelativeHours(5)}</p>
            </div>
          </div>
          <StatusChip status="accepted" />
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
            <button className="focus-ring flex items-center gap-2 rounded-full px-2 py-1 font-semibold text-brand-secondary" type="button">Xem chi tiết <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </Card>
    );
  }

  if (request.status === "rejected") {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={counterpart.displayName} className="h-14 w-14 rounded-full object-cover" src={counterpart.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{counterpart.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">{counterpart.locationLabel} • {formatDateLabel(request.updatedAt)}</p>
            </div>
          </div>
          <StatusChip status="rejected" />
        </div>
        <ExchangePair leftBook={primaryOfferedBook} leftLabel={isOutgoing ? "Bạn đã đề xuất" : "Họ đề xuất"} muted rightBook={requestedBook} rightLabel={isOutgoing ? "Sách họ giữ" : "Sách của bạn"} />
        <div className="mt-5 rounded-[20px] bg-[#fbf6f1] px-5 py-4 text-sm leading-7 text-brand-ink-muted">
          {isOutgoing ? "Yêu cầu của bạn đã bị từ chối. Bạn có thể điều chỉnh lời nhắn hoặc chọn một đầu sách khác phù hợp hơn." : "Bạn đã từ chối yêu cầu này. Không còn hành động nào khả dụng, nhưng lịch sử trao đổi vẫn được giữ để tham chiếu."}
        </div>
      </Card>
    );
  }

  if (request.status === "expired") {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={counterpart.displayName} className="h-14 w-14 rounded-full object-cover" src={counterpart.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{counterpart.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">{counterpart.locationLabel} • {formatDateLabel(request.updatedAt)}</p>
            </div>
          </div>
          <StatusChip status="expired" />
        </div>
        <ExchangePair leftBook={primaryOfferedBook} leftLabel={isOutgoing ? "Bạn đã đề xuất" : "Họ đề xuất"} muted rightBook={requestedBook} rightLabel={isOutgoing ? "Sách họ giữ" : "Sách của bạn"} />
        <div className="mt-5 flex items-start gap-3 rounded-[20px] bg-[#f8f4ee] px-5 py-4 text-sm leading-7 text-brand-ink-muted">
          <Clock3 aria-hidden className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-primary" />
          Yêu cầu đã hết hạn do chưa được phản hồi đúng thời gian. Hãy gửi lại lời mời mới nếu bạn vẫn muốn tiếp tục cuộc trao đổi này.
        </div>
      </Card>
    );
  }

  if (isOutgoing) {
    return (
      <Card className="bookflow-shadow-soft rounded-[28px] border-0 bg-white p-6 shadow-[0_12px_36px_rgba(49,49,49,0.08)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img alt={recipient.displayName} className="h-14 w-14 rounded-full object-cover" src={recipient.avatarUrl} />
            <div>
              <h3 className="text-lg font-semibold text-brand-ink">{recipient.displayName}</h3>
              <p className="text-sm text-brand-ink-muted">{recipient.locationLabel} • {formatRelativeHours(2)}</p>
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
          <button className="focus-ring rounded-full px-2 py-1 text-sm font-semibold text-brand-primary disabled:cursor-not-allowed disabled:opacity-45" disabled={actionsDisabled} type="button">Huỷ yêu cầu</button>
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
            <p className="text-sm text-brand-ink-muted">{requester.locationLabel} • {formatRelativeHours(2)}</p>
          </div>
        </div>
        <StatusChip status="pending" />
      </div>
      <ExchangePair leftBook={primaryOfferedBook} leftLabel="Họ đề xuất" rightBook={requestedBook} rightLabel="Sách của bạn" />
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button className="rounded-[16px] px-6" disabled={actionsDisabled} variant="ghost">Từ chối</Button>
        <Button className="rounded-[16px] px-6" disabled={actionsDisabled}>Chấp nhận yêu cầu</Button>
      </div>
    </Card>
  );
}
