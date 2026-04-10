import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ExchangeDetailView } from "@/features/exchange/ExchangeDetailView";
import { listings } from "@/fixtures/listings";
import { currentUserOwnedBooks } from "@/fixtures/ownedBooks";
import { users } from "@/fixtures/users";
import { routes } from "@/lib/routes";

export function ExchangeDetailPage() {
  const navigate = useNavigate();
  const { listingId } = useParams();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const listing = useMemo(() => listings.find((item) => item.id === listingId), [listingId]);
  const owner = listing ? users.find((user) => user.id === listing.ownerId) : undefined;
  const isUnavailableListing = listing?.availabilityStatus !== "available";

  if (previewState === "loading") {
    return (
      <PageLayout>
        <div className="exchange-detail-page section-shell space-y-8 py-12 md:py-16">
          <LoadingSkeleton className="min-h-14 max-w-44" lines={1} />
          <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr]">
            <LoadingSkeleton className="min-h-[38rem]" lines={3} />
            <LoadingSkeleton className="min-h-[38rem]" lines={6} />
          </div>
          <LoadingSkeleton className="min-h-[26rem]" lines={6} />
        </div>
      </PageLayout>
    );
  }

  if (previewState === "error") {
    return (
      <PageLayout>
        <div className="exchange-detail-page section-shell py-12 md:py-16">
          <ErrorState actionLabel="Quay lại danh sách" description="Không thể tải chi tiết đầu sách này ngay bây giờ. Hãy thử lại hoặc quay về danh sách trao đổi để chọn một đầu sách khác." onAction={() => navigate(routes.exchange)} title="Chi tiết sách đang tạm gián đoạn" />
        </div>
      </PageLayout>
    );
  }

  if (previewState === "empty") {
    return (
      <PageLayout>
        <div className="exchange-detail-page section-shell py-12 md:py-16">
          <EmptyState actionLabel="Quay lại danh sách" description="Không tìm thấy đầu sách với mã này. Hãy kiểm tra lại đường dẫn hoặc quay về danh sách trao đổi." onAction={() => navigate(routes.exchange)} title="Không tìm thấy đầu sách" />
        </div>
      </PageLayout>
    );
  }

  if (previewState === "unavailable" || !listing || !owner || isUnavailableListing) {
    return (
      <PageLayout>
        <div className="exchange-detail-page section-shell py-12 md:py-16">
          <EmptyState actionLabel="Quay lại danh sách" description="Đầu sách này có thể đã được trao đổi xong hoặc đang tạm ẩn. Hãy thử một lựa chọn khác trong danh sách đang khả dụng." onAction={() => navigate(routes.exchange)} title="Đầu sách hiện không còn sẵn sàng để trao đổi" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <ExchangeDetailView listing={listing} offeredBooks={currentUserOwnedBooks} owner={owner} />
    </PageLayout>
  );
}
