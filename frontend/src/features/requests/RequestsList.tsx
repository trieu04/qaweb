import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RequestCard } from "@/components/shared/RequestCard";
import type { BookListing, ExchangeRequest, UserProfile } from "@/lib/types";
import type { RequestsStatusFilter, RequestsTab } from "./RequestsFilters";

export interface EnrichedRequest {
  request: ExchangeRequest;
  requester: UserProfile;
  recipient: UserProfile;
  requestedBook: BookListing;
  offeredBooks: BookListing[];
}

interface RequestsListProps {
  items: EnrichedRequest[];
  activeTab: RequestsTab;
  activeStatus: RequestsStatusFilter;
  actionsDisabled?: boolean;
  onResetFilters?: () => void;
  onAcceptRequest?: (requestId: string) => void;
  onRejectRequest?: (requestId: string) => void;
  onCompleteRequest?: (requestId: string) => void;
}

export function RequestsList({ items, activeStatus, activeTab, actionsDisabled = false, onResetFilters, onAcceptRequest, onRejectRequest, onCompleteRequest }: RequestsListProps) {
  const [trustAction, setTrustAction] = useState<"report" | "block" | null>(null);

  if (items.length === 0) {
    return (
      <EmptyState
        actionLabel={activeStatus === "all" ? undefined : "Xoá bộ lọc trạng thái"}
        description={
          activeStatus === "all"
            ? activeTab === "incoming"
              ? "Bạn chưa nhận được yêu cầu mới nào. Khi có ai đó muốn trao đổi sách, yêu cầu sẽ xuất hiện ở đây."
              : "Bạn chưa gửi yêu cầu trao đổi nào. Hãy quay lại danh sách sách để bắt đầu một lời mời mới."
            : "Không có yêu cầu nào khớp với bộ lọc trạng thái hiện tại. Hãy thử chọn trạng thái khác để xem thêm lịch sử trao đổi."
        }
        onAction={onResetFilters}
        title={activeTab === "incoming" ? "Chưa có yêu cầu phù hợp" : "Chưa có lời mời nào phù hợp"}
      />
    );
  }

  return (
    <div className="grid gap-6">
      {/* <div className="surface-card flex flex-col gap-4 rounded-[24px] p-5 md:flex-row md:items-center md:justify-between">
        <div >
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-secondary">Nhắc nhở trao đổi an toàn</p>
          <p className="mt-2 text-sm leading-7 text-brand-ink-muted">Luôn chọn điểm hẹn công cộng, xác nhận lại thời gian rõ ràng và chỉ tiếp tục khi bạn cảm thấy an tâm với đối tác trao đổi.</p>
        </div>
        <div className="request-action-row flex flex-wrap gap-3">
          <Button disabled={actionsDisabled} onClick={() => setTrustAction("report")} variant="ghost">Báo cáo tương tác</Button>
          <Button disabled={actionsDisabled} onClick={() => setTrustAction("block")} variant="subtle">Ẩn đối tác này</Button>
        </div>
      </div>
      {trustAction ? (
        <div className="rounded-[20px] border border-[#eadfce] bg-[#fcfaf6] px-5 py-4 text-sm leading-7 text-brand-ink-muted">
          {trustAction === "report"
            ? "Báo cáo chi tiết sẽ được hoàn thiện trong bước tích hợp tiếp theo. Trước mắt, hãy lưu lại lời nhắn, không chuyển cọc ngoài nền tảng và ưu tiên địa điểm công cộng nếu cần tiếp tục trao đổi."
            : "Tính năng chặn đang ở trạng thái mô phỏng. Bạn vẫn có thể dừng phản hồi, bỏ qua yêu cầu này và chọn một lời mời khác an toàn hơn."}
        </div>
      ) : null} */}
      {items.map(({ offeredBooks, recipient, request, requestedBook, requester }) => (
        <RequestCard
          actionsDisabled={actionsDisabled}
          key={request.id}
          offeredBooks={offeredBooks}
          onAccept={onAcceptRequest}
          onComplete={onCompleteRequest}
          onReject={onRejectRequest}
          recipient={recipient}
          request={request}
          requestedBook={requestedBook}
          requester={requester}
        />
      ))}
    </div>
  );
}
