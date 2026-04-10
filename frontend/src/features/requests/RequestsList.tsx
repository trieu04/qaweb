import { EmptyState } from "@/components/ui/EmptyState";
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
}

export function RequestsList({ items, activeStatus, activeTab, actionsDisabled = false, onResetFilters }: RequestsListProps) {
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
      {items.map(({ offeredBooks, recipient, request, requestedBook, requester }) => (
        <RequestCard
          actionsDisabled={actionsDisabled}
          key={request.id}
          offeredBooks={offeredBooks}
          recipient={recipient}
          request={request}
          requestedBook={requestedBook}
          requester={requester}
        />
      ))}
    </div>
  );
}
