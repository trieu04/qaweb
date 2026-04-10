import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ExchangeFilters } from "@/features/exchange/ExchangeFilters";
import { ExchangeToolbar } from "@/features/exchange/ExchangeToolbar";
import { ExchangeGrid } from "@/features/exchange/ExchangeGrid";
import { listings } from "@/fixtures/listings";
import { routes } from "@/lib/routes";
import type { BookCondition } from "@/lib/types";

export function ExchangePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedCondition, setSelectedCondition] = useState<BookCondition | "all">("all");

  const filteredListings = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return listings.filter((listing) => {
      const isAvailable = listing.availabilityStatus === "available";
      const matchesSearch =
        normalizedQuery.length === 0 ||
        listing.title.toLowerCase().includes(normalizedQuery) ||
        listing.author.toLowerCase().includes(normalizedQuery);
      const matchesGenre = selectedGenres.length === 0 || selectedGenres.includes(listing.genre);
      const matchesCondition = selectedCondition === "all" || listing.condition === selectedCondition;

      return isAvailable && matchesSearch && matchesGenre && matchesCondition;
    });
  }, [searchQuery, selectedCondition, selectedGenres]);

  function resetFilters() {
    setSearchQuery("");
    setSelectedGenres([]);
    setSelectedCondition("all");
    navigate(routes.exchange);
  }

  function handleGenreToggle(genre: string) {
    setSelectedGenres((currentGenres) =>
      currentGenres.includes(genre)
        ? currentGenres.filter((currentGenre) => currentGenre !== genre)
        : [...currentGenres, genre]
    );
  }

  return (
    <PageLayout>
      <div className="exchange-page section-shell space-y-12 py-12 md:py-16">
        <ExchangeToolbar totalCount={listings.filter((listing) => listing.availabilityStatus === "available").length} visibleCount={filteredListings.length} />

        <section className="grid gap-8 xl:grid-cols-[285px_1fr]">
          <ExchangeFilters
            onConditionChange={setSelectedCondition}
            onGenreToggle={handleGenreToggle}
            onSearchChange={setSearchQuery}
            searchQuery={searchQuery}
            selectedCondition={selectedCondition}
            selectedGenres={selectedGenres}
          />
          {previewState === "loading" ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <LoadingSkeleton className="min-h-[28rem]" lines={5} />
              <LoadingSkeleton className="min-h-[28rem]" lines={5} />
              <LoadingSkeleton className="min-h-[28rem]" lines={5} />
            </div>
          ) : null}
          {previewState === "empty" ? (
            <EmptyState actionLabel="Xoá bộ lọc" description="Hãy thử mở rộng thể loại, tình trạng hoặc ngôn ngữ để tìm thêm đầu sách phù hợp cho cuộc trao đổi tiếp theo." onAction={resetFilters} title="Chưa có đầu sách phù hợp với bộ lọc hiện tại" />
          ) : null}
          {previewState === "error" ? (
            <ErrorState actionLabel="Mở lại danh sách" description="Không thể tải danh sách trao đổi lúc này. Bạn có thể thử lại hoặc quay lại sau vài phút." onAction={() => navigate(routes.exchange)} title="Danh sách sách đang tạm gián đoạn" />
          ) : null}
          {previewState === "unavailable" ? (
            <EmptyState actionLabel="Về trang chủ" description="Khu vực trao đổi đang tạm đóng để đồng bộ trạng thái đầu sách. Vui lòng thử lại sau ít phút để xem những đầu sách đang khả dụng." onAction={() => navigate(routes.home)} title="Tính năng trao đổi đang tạm không khả dụng" />
          ) : null}
          {!previewState && filteredListings.length === 0 ? (
            <EmptyState actionLabel="Xoá bộ lọc" description="Không có đầu sách nào khớp với từ khoá hoặc bộ lọc hiện tại. Hãy mở rộng lựa chọn để xem thêm gợi ý phù hợp." onAction={resetFilters} title="Chưa tìm thấy đầu sách phù hợp" />
          ) : null}
          {!previewState && filteredListings.length > 0 ? <ExchangeGrid items={filteredListings} /> : null}
        </section>
      </div>
    </PageLayout>
  );
}
