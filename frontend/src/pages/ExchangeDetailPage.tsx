import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ExchangeDetailView } from "@/features/exchange/ExchangeDetailView";
import { createExchangeRequest, getListingDetail, getListings } from "@/lib/api";
import { routes } from "@/lib/routes";
import type { BookListing, UserProfile } from "@/lib/types";

export function ExchangeDetailPage() {
  const navigate = useNavigate();
  const { listingId } = useParams();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const [listing, setListing] = useState<BookListing | null>(null);
  const [owner, setOwner] = useState<UserProfile | null>(null);
  const [offeredBooks, setOfferedBooks] = useState<BookListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const isUnavailableListing = listing?.availabilityStatus !== "available";

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      if (!listingId) {
        setErrorMessage("Không tìm thấy mã đầu sách.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const [detail, allListings] = await Promise.all([getListingDetail(listingId), getListings({})]);

        if (cancelled) {
          return;
        }

        setListing(detail.listing);
        setOwner(detail.owner);
        setOfferedBooks(allListings.items.filter((item) => item.ownerId === "user-1" && item.id !== listingId));
      } catch (error) {
        if (cancelled) {
          return;
        }

        setErrorMessage(error instanceof Error ? error.message : "Không thể tải chi tiết đầu sách này.");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const canRenderDetail = useMemo(() => Boolean(listing && owner), [listing, owner]);

  async function handleSubmitRequest(input: { offeredBookIds: string[]; locationLabel: string; message: string }) {
    if (!listingId) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      await createExchangeRequest({
        requestedBookId: listingId,
        offeredBookIds: input.offeredBookIds,
        locationLabel: input.locationLabel,
        message: input.message,
      });
      setSubmitSuccess("Đã gửi yêu cầu trao đổi thành công. Bạn có thể theo dõi trong mục Yêu cầu đã gửi.");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Không thể gửi yêu cầu trao đổi lúc này.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (previewState === "loading" || isLoading) {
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

  if (previewState === "error" || errorMessage) {
    return (
      <PageLayout>
        <div className="exchange-detail-page section-shell py-12 md:py-16">
          <ErrorState actionLabel="Quay lại danh sách" description={errorMessage ?? "Không thể tải chi tiết đầu sách này ngay bây giờ. Hãy thử lại hoặc quay về danh sách trao đổi để chọn một đầu sách khác."} onAction={() => navigate(routes.exchange)} title="Chi tiết sách đang tạm gián đoạn" />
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

  if (previewState === "unavailable" || !canRenderDetail || isUnavailableListing) {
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
      <ExchangeDetailView
        isSubmitting={isSubmitting}
        listing={listing as BookListing}
        offeredBooks={offeredBooks}
        onSubmitRequest={handleSubmitRequest}
        owner={owner as UserProfile}
        submitError={submitError}
        submitSuccess={submitSuccess}
      />
    </PageLayout>
  );
}
