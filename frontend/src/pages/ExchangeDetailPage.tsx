import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { RestrictedContentState } from "@/components/shared/RestrictedContentState";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ExchangeDetailView } from "@/features/exchange/ExchangeDetailView";
import { ApiError, createExchangeRequest } from "@/lib/api";
import { getPublicListingDetail, getPublicListings } from "@/lib/api/listings";
import { routes } from "@/lib/routes";
import type { RestrictedListingPayload } from "@/lib/types";
import type { BookListing, PublicComment, UserProfile } from "@/lib/types";

export function ExchangeDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { listingId } = useParams();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const [listing, setListing] = useState<BookListing | null>(null);
  const [owner, setOwner] = useState<UserProfile | null>(null);
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [offeredBooks, setOfferedBooks] = useState<BookListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [restrictedPayload, setRestrictedPayload] = useState<RestrictedListingPayload | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const isUnavailableListing = listing?.availabilityStatus !== "available";
  const isRestrictedPath = location.pathname.endsWith("/restricted");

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
      setRestrictedPayload(null);

      try {
        const detail = await getPublicListingDetail(listingId);

        if (cancelled) {
          return;
        }

        if ("restricted" in detail && detail.restricted) {
          setRestrictedPayload(detail);
          setListing(null);
          setOwner(null);
          setComments([]);
          setOfferedBooks([]);

          if (!isRestrictedPath) {
            navigate(routes.exchangeRestricted(listingId), { replace: true });
          }

          return;
        }

        const allListings = await getPublicListings({});

        if (cancelled) {
          return;
        }

        if (isRestrictedPath) {
          navigate(routes.exchangeDetail(listingId), { replace: true });
        }

        setListing({
          id: detail.id,
          title: detail.title,
          author: detail.author,
          genre: detail.genre,
          condition: detail.condition,
          coverImageUrl: detail.coverImageUrl ?? "https://placehold.co/640x900?text=Bookflow",
          description: detail.description ?? "Chưa có mô tả cho đầu sách này.",
          ownerId: detail.ownerId,
          ownerAreaLabel: detail.ownerAreaLabel ?? undefined,
          ratingSnapshot: detail.ratingSnapshot,
          availabilityStatus: detail.availabilityStatus,
          visibilityLabel: detail.visibilityLabel,
        });
        setOwner(detail.owner);
        setComments(detail.comments ?? []);
        setOfferedBooks(allListings.items.filter((item) => item.ownerId === "user-1" && item.id !== listingId));
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (error instanceof ApiError && error.code === "AGE_RESTRICTED") {
          setRestrictedPayload({
            restricted: true,
            reason: error.code,
            message: error.message,
          });
          setListing(null);
          setOwner(null);
          setComments([]);
          setOfferedBooks([]);

          if (!isRestrictedPath) {
            navigate(routes.exchangeRestricted(listingId), { replace: true });
          }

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
  }, [isRestrictedPath, listingId, navigate]);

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

  if (restrictedPayload) {
    return (
      <PageLayout>
        <div className="exchange-detail-page section-shell py-12 md:py-16">
          <RestrictedContentState
            description={restrictedPayload.message}
            hiddenContentSummary="Bookflow đang ẩn hoàn toàn bìa sách, tiêu đề, mô tả, thông tin người đăng và mọi bình luận công khai của tin này cho tới khi tài khoản đủ điều kiện hiển thị nội dung 18+."
            onPrimaryAction={() => navigate(routes.exchange)}
            title="Tin sách này chỉ hiển thị cho thành viên đủ 18 tuổi"
          />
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
        comments={comments}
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
