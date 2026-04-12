import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ReviewsFeed } from "@/features/reviews/ReviewsFeed";
import { ReviewsFilters, type ReviewsFilter } from "@/features/reviews/ReviewsFilters";
import { createReview, getReviews, toggleReviewLike } from "@/lib/api";
import { listings } from "@/fixtures/listings";
import { users } from "@/fixtures/users";
import { routes } from "@/lib/routes";
import type { ReviewEntry } from "@/lib/types";

export function ReviewsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const searchQuery = searchParams.get("q") ?? "";
  const requestedFilter = searchParams.get("filter");
  const activeFilter: ReviewsFilter = requestedFilter === "top-rated" || requestedFilter === "fiction" || requestedFilter === "non-fiction" || requestedFilter === "recent" ? requestedFilter : "all";
  const trendingBooks = listings.filter((listing) => ["listing-6", "listing-4", "listing-1", "listing-5"].includes(listing.id));
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await getReviews(activeFilter, searchQuery);

        if (!cancelled) {
          setReviews(response.items);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : "Không thể tải bảng tin đánh giá.");
          setReviews([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [activeFilter, searchQuery]);

  const enrichedReviews = useMemo(
    () => reviews.flatMap((review) => {
      const reviewer = users.find((user) => user.id === review.reviewerId);
      const book = listings.find((listing) => listing.id === review.bookId);
      return reviewer && book ? [{ book, review, reviewer }] : [];
    }),
    [reviews]
  );

  const filteredReviews = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return enrichedReviews.filter(({ book, review }) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        book.title.toLowerCase().includes(normalizedQuery) ||
        book.author.toLowerCase().includes(normalizedQuery) ||
        review.headline?.toLowerCase().includes(normalizedQuery) ||
        review.body.toLowerCase().includes(normalizedQuery);

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "top-rated" && review.rating >= 4.5) ||
        (activeFilter === "fiction" && ["Fiction", "Sci-Fi & Fantasy"].includes(book.genre)) ||
        (activeFilter === "non-fiction" && ["Non-Fiction", "Philosophy"].includes(book.genre)) ||
        (activeFilter === "recent" && new Date(review.createdAt).getTime() >= new Date("2026-03-20").getTime());

      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, enrichedReviews, searchQuery]);

  const filterCounts = useMemo(
    () => ({
      all: enrichedReviews.length,
      "top-rated": enrichedReviews.filter(({ review }) => review.rating >= 4.5).length,
      fiction: enrichedReviews.filter(({ book }) => ["Fiction", "Sci-Fi & Fantasy"].includes(book.genre)).length,
      "non-fiction": enrichedReviews.filter(({ book }) => ["Non-Fiction", "Philosophy"].includes(book.genre)).length,
      recent: enrichedReviews.filter(({ review }) => new Date(review.createdAt).getTime() >= new Date("2026-03-20").getTime()).length
    }),
    [enrichedReviews]
  );

  async function handleCreateReview() {
    const selectedBookId = window.prompt("Nhập mã đầu sách bạn muốn đánh giá:", "listing-1");
    if (!selectedBookId?.trim()) {
      return;
    }

    const ratingValue = Number(window.prompt("Chọn số sao (1-5):", "5") ?? "5");
    const headline = window.prompt("Tiêu đề ngắn cho đánh giá:", "Một cuốn sách đáng đọc") ?? undefined;
    const body = window.prompt(
      "Nội dung đánh giá:",
      "Một cuốn sách rất đáng đọc và trải nghiệm trao đổi này cũng khiến mình muốn giới thiệu cho nhiều người khác."
    );

    if (!body?.trim()) {
      return;
    }

    await createReview({
      bookId: selectedBookId.trim(),
      rating: Number.isFinite(ratingValue) ? Math.max(1, Math.min(5, ratingValue)) : 5,
      headline: headline?.trim() || undefined,
      body: body.trim(),
    });

    const response = await getReviews(activeFilter, searchQuery);
    setReviews(response.items);
  }

  async function handleToggleLike(reviewId: string) {
    const response = await toggleReviewLike(reviewId);
    setReviews((currentReviews) =>
      currentReviews.map((review) =>
        review.id === reviewId
          ? {
              ...review,
              likeCount: response.likeCount,
            }
          : review
      )
    );
  }

  function updateParams(nextFilter: ReviewsFilter, nextQuery: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextFilter === "all") {
      nextParams.delete("filter");
    } else {
      nextParams.set("filter", nextFilter);
    }

    if (nextQuery.trim().length === 0) {
      nextParams.delete("q");
    } else {
      nextParams.set("q", nextQuery);
    }

    setSearchParams(nextParams, { replace: true });
  }

  function resetFilters() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("filter");
    nextParams.delete("q");
    setSearchParams(nextParams, { replace: true });
  }

  return (
    <PageLayout>
      <div className="reviews-page section-shell space-y-10 py-12 md:py-16">
        <div className="space-y-4">
          <h1 className="bookflow-page-title font-[Gelasio]">Góc độc giả</h1>
          <p className="max-w-3xl text-lg leading-8 text-brand-ink-muted">Theo dõi cảm nhận thật từ cộng đồng Bookflow để chọn cuốn sách phù hợp và xây dựng thêm niềm tin trước khi trao đổi.</p>
        </div>

        <ReviewsFilters
          activeFilter={activeFilter}
          filterCounts={filterCounts}
          onFilterChange={(nextFilter) => updateParams(nextFilter, searchQuery)}
          onSearchChange={(nextQuery) => updateParams(activeFilter, nextQuery)}
          searchQuery={searchQuery}
        />

        {previewState === "loading" || isLoading ? (
          <div className="grid gap-6">
            <LoadingSkeleton className="min-h-[16rem]" lines={5} />
            <LoadingSkeleton className="min-h-[16rem]" lines={5} />
          </div>
        ) : null}

        {previewState === "error" || errorMessage ? (
          <ErrorState actionLabel="Mở lại trang review" description={errorMessage ?? "Không thể tải bảng tin đánh giá lúc này. Hãy thử lại hoặc quay về sau ít phút."} onAction={() => navigate(routes.reviews)} title="Bảng tin review đang tạm gián đoạn" />
        ) : null}

        {previewState === "empty" ? (
          <EmptyState actionLabel="Đi tới trang trao đổi" description="Hiện chưa có review nào hiển thị trong phiên xem trước này. Bạn vẫn có thể quay lại trang trao đổi để tiếp tục khám phá sách." onAction={() => navigate(routes.exchange)} title="Chưa có review nào để hiển thị" />
        ) : null}

        {previewState !== "loading" && previewState !== "error" && previewState !== "empty" ? (
          <ReviewsFeed actionsDisabled={previewState === "disabled-action"} items={filteredReviews} onCreateReview={() => void handleCreateReview()} onResetFilters={resetFilters} onToggleLike={(reviewId) => void handleToggleLike(reviewId)} trendingBooks={trendingBooks} />
        ) : null}
      </div>
    </PageLayout>
  );
}
