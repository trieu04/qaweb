import { AdultContentWarning } from "@/features/listings/AdultContentWarning";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ExchangeGrid } from "./ExchangeGrid";
import type { BookListing } from "@/lib/types";

interface ExchangeListViewProps {
  items: BookListing[];
  availableCount: number;
  adultVisibleCount: number;
  isLoading: boolean;
  errorMessage?: string | null;
  previewState?: string | null;
  onResetFilters: () => void;
  onBrowseExchange: () => void;
  onBrowseHome: () => void;
}

export function ExchangeListView({
  items,
  availableCount,
  adultVisibleCount,
  isLoading,
  errorMessage,
  previewState,
  onResetFilters,
  onBrowseExchange,
  onBrowseHome,
}: ExchangeListViewProps) {
  const showList = !previewState && !isLoading && !errorMessage && items.length > 0;

  return (
    <div className="space-y-4">
      <p className="text-sm text-brand-ink-muted">
        Hiển thị {items.length} trên {availableCount.toLocaleString("vi-VN")} sách
      </p>

      {showList && adultVisibleCount > 0 ? (
        <AdultContentWarning
          description={`Tài khoản của bạn đủ điều kiện nên Bookflow đang hiển thị ${adultVisibleCount} tin gắn nhãn 18+ trong kết quả này. Hãy cân nhắc môi trường xung quanh trước khi mở chi tiết hoặc đọc bình luận công khai của các tin bị hạn chế độ tuổi.`}
          title="Danh sách này có tin sách 18+"
        />
      ) : null}

      {previewState === "loading" || isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <LoadingSkeleton className="min-h-[28rem]" lines={5} />
          <LoadingSkeleton className="min-h-[28rem]" lines={5} />
          <LoadingSkeleton className="min-h-[28rem]" lines={5} />
        </div>
      ) : null}

      {previewState === "empty" ? (
        <EmptyState
          actionLabel="Xoá bộ lọc"
          description="Hãy thử mở rộng thể loại, tình trạng hoặc ngôn ngữ để tìm thêm đầu sách phù hợp cho cuộc trao đổi tiếp theo."
          onAction={onResetFilters}
          title="Chưa có đầu sách phù hợp với bộ lọc hiện tại"
        />
      ) : null}

      {previewState === "error" || errorMessage ? (
        <ErrorState
          actionLabel="Mở lại danh sách"
          description={errorMessage ?? "Không thể tải danh sách trao đổi lúc này. Bạn có thể thử lại hoặc quay lại sau vài phút."}
          onAction={onBrowseExchange}
          title="Danh sách sách đang tạm gián đoạn"
        />
      ) : null}

      {previewState === "unavailable" ? (
        <EmptyState
          actionLabel="Về trang chủ"
          description="Khu vực trao đổi đang tạm đóng để đồng bộ trạng thái đầu sách. Vui lòng thử lại sau ít phút để xem những đầu sách đang khả dụng."
          onAction={onBrowseHome}
          title="Tính năng trao đổi đang tạm không khả dụng"
        />
      ) : null}

      {!previewState && !isLoading && !errorMessage && items.length === 0 ? (
        <EmptyState
          actionLabel="Xoá bộ lọc"
          description="Không có đầu sách nào khớp với từ khoá hoặc bộ lọc hiện tại. Hãy mở rộng lựa chọn để xem thêm gợi ý phù hợp."
          onAction={onResetFilters}
          title="Chưa tìm thấy đầu sách phù hợp"
        />
      ) : null}

      {showList ? <ExchangeGrid items={items} /> : null}
    </div>
  );
}
