import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ReviewsFeed } from "@/features/reviews/ReviewsFeed";
import { ReviewsFilters, type ReviewsFilter } from "@/features/reviews/ReviewsFilters";
import { listings } from "@/fixtures/listings";
import { reviews } from "@/fixtures/reviews";
import { users } from "@/fixtures/users";
import { routes } from "@/lib/routes";

export function ReviewsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const searchQuery = searchParams.get("q") ?? "";
  const requestedFilter = searchParams.get("filter");
  const activeFilter: ReviewsFilter = requestedFilter === "top-rated" || requestedFilter === "fiction" || requestedFilter === "non-fiction" || requestedFilter === "recent" ? requestedFilter : "all";
  const trendingBooks = listings.filter((listing) => ["listing-6", "listing-4", "listing-1", "listing-5"].includes(listing.id));

  const enrichedReviews = useMemo(
    () => reviews.flatMap((review) => {
      const reviewer = users.find((user) => user.id === review.reviewerId);
      const book = listings.find((listing) => listing.id === review.bookId);
      return reviewer && book ? [{ book, review, reviewer }] : [];
    }),
    []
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

        {previewState === "loading" ? (
          <div className="grid gap-6">
            <LoadingSkeleton className="min-h-[16rem]" lines={5} />
            <LoadingSkeleton className="min-h-[16rem]" lines={5} />
          </div>
        ) : null}

        {previewState === "error" ? (
          <ErrorState actionLabel="Mở lại trang review" description="Không thể tải bảng tin đánh giá lúc này. Hãy thử lại hoặc quay về sau ít phút." onAction={() => navigate(routes.reviews)} title="Bảng tin review đang tạm gián đoạn" />
        ) : null}

        {previewState === "empty" ? (
          <EmptyState actionLabel="Đi tới trang trao đổi" description="Hiện chưa có review nào hiển thị trong phiên xem trước này. Bạn vẫn có thể quay lại trang trao đổi để tiếp tục khám phá sách." onAction={() => navigate(routes.exchange)} title="Chưa có review nào để hiển thị" />
        ) : null}

        {previewState !== "loading" && previewState !== "error" && previewState !== "empty" ? (
          <ReviewsFeed actionsDisabled={previewState === "disabled-action"} items={filteredReviews} onResetFilters={resetFilters} trendingBooks={trendingBooks} />
        ) : null}
      </div>
    </PageLayout>
  );
}
