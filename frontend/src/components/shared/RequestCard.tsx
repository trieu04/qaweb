import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatDateLabel } from "@/lib/utils";
import type { BookListing, ExchangeRequest, UserProfile } from "@/lib/types";

interface RequestCardProps {
  request: ExchangeRequest;
  requester: UserProfile;
  recipient: UserProfile;
  requestedBook: BookListing;
  offeredBooks: BookListing[];
}

export function RequestCard({ request, requester, recipient, requestedBook, offeredBooks }: RequestCardProps) {
  return (
    <Card className="flex flex-col gap-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-brand-ink-muted">Cập nhật {formatDateLabel(request.updatedAt)}</p>
          <h2 className="text-xl font-semibold text-brand-ink">{requester.displayName} → {recipient.displayName}</h2>
        </div>
        <StatusChip status={request.status} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[16px] bg-brand-cream p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">Sách muốn nhận</p>
          <p className="mt-2 text-lg font-semibold text-brand-ink">{requestedBook.title}</p>
          <p className="text-sm text-brand-ink-muted">{requestedBook.author}</p>
        </div>
        <div className="rounded-[16px] bg-white p-4 ring-1 ring-brand-border">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">Sách đề nghị đổi</p>
          <ul className="mt-2 space-y-2 text-sm text-brand-ink-muted">
            {offeredBooks.map((book) => (
              <li key={book.id}>{book.title} · {book.author}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="rounded-[16px] bg-brand-background p-4 text-sm leading-6 text-brand-ink-muted">
        <p className="font-semibold text-brand-ink">Lời nhắn</p>
        <p>{request.message ?? "Chưa có lời nhắn bổ sung."}</p>
        <p className="mt-3 text-brand-secondary">📍 {request.locationLabel}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button>Chấp nhận</Button>
        <Button variant="ghost">Từ chối</Button>
        <Button variant="subtle">Nhắc an toàn</Button>
      </div>
    </Card>
  );
}
