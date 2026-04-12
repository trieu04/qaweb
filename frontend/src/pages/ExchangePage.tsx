import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ExchangeFilters } from "@/features/exchange/ExchangeFilters";
import { ExchangeToolbar } from "@/features/exchange/ExchangeToolbar";
import { ExchangeGrid } from "@/features/exchange/ExchangeGrid";
import { currentUser } from "@/fixtures/users";
import { getListings, saveDiscoveryLocation } from "@/lib/api";
import { routes } from "@/lib/routes";
import type { BookCondition, BookListing } from "@/lib/types";

export function ExchangePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedCondition, setSelectedCondition] = useState<BookCondition | "all">("all");
  const [listings, setListings] = useState<BookListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDistanceSortActive, setIsDistanceSortActive] = useState(false);
  const [locationStatusLabel, setLocationStatusLabel] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const [primaryGenre] = selectedGenres;
        const response = await getListings({
          searchQuery,
          genre: selectedGenres.length === 1 ? primaryGenre : undefined,
          condition: selectedCondition,
          sort: isDistanceSortActive ? "distance" : "default",
        });

        if (cancelled) {
          return;
        }

        setListings(response.items.filter((listing) => listing.ownerId !== currentUser.id));
        if (response.distanceSource !== "unavailable") {
          setLocationStatusLabel(`Đang sắp xếp theo khoảng cách (${response.distanceSource === "manual-area" ? "khu vực thủ công" : "vị trí hiện tại"})`);
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        setListings([]);
        setErrorMessage(error instanceof Error ? error.message : "Không thể tải danh sách trao đổi.");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadListings();

    return () => {
      cancelled = true;
    };
  }, [isDistanceSortActive, searchQuery, selectedCondition, selectedGenres]);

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
  }, [listings, searchQuery, selectedCondition, selectedGenres]);

  async function handleEnableNearbySort() {
    if (!navigator.geolocation) {
      const manualArea = window.prompt("Trình duyệt chưa hỗ trợ vị trí. Nhập khu vực gần đúng của bạn:", "Quận 1, TP. Hồ Chí Minh");

      if (manualArea?.trim()) {
        await saveDiscoveryLocation({ source: "manual-area", areaLabel: manualArea.trim() });
        setIsDistanceSortActive(true);
        setLocationStatusLabel(`Đang sắp xếp gần khu vực ${manualArea.trim()}`);
      }

      return;
    }

    setLocationStatusLabel("Đang lấy vị trí hiện tại...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await saveDiscoveryLocation({
            source: "browser-geolocation",
            areaLabel: "Vị trí hiện tại",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setIsDistanceSortActive(true);
          setLocationStatusLabel("Đang ưu tiên các đầu sách gần vị trí hiện tại");
        } catch (error) {
          setLocationStatusLabel(error instanceof Error ? error.message : "Không thể lưu vị trí khám phá.");
        }
      },
      async () => {
        const manualArea = window.prompt("Không thể lấy vị trí hiện tại. Nhập khu vực gần đúng của bạn:", "Quận 1, TP. Hồ Chí Minh");

        if (manualArea?.trim()) {
          await saveDiscoveryLocation({ source: "manual-area", areaLabel: manualArea.trim() });
          setIsDistanceSortActive(true);
          setLocationStatusLabel(`Đang sắp xếp gần khu vực ${manualArea.trim()}`);
        } else {
          setLocationStatusLabel("Bạn chưa cấp quyền vị trí. Danh sách đang dùng thứ tự mặc định.");
        }
      }
    );
  }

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
        <ExchangeToolbar />

        <section className="grid gap-8 xl:grid-cols-[285px_1fr]">
          <ExchangeFilters
            isDistanceSortActive={isDistanceSortActive}
            locationStatusLabel={locationStatusLabel}
            onEnableNearbySort={() => void handleEnableNearbySort()}
            onConditionChange={setSelectedCondition}
            onGenreToggle={handleGenreToggle}
            onSearchChange={setSearchQuery}
            searchQuery={searchQuery}
            selectedCondition={selectedCondition}
            selectedGenres={selectedGenres}
          />
          <div className="space-y-4">
            <p className="text-sm text-brand-ink-muted">
              Hiển thị {filteredListings.length} trên {listings.filter((listing) => listing.availabilityStatus === "available").length.toLocaleString("vi-VN")} sách
            </p>
            {previewState === "loading" || isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                <LoadingSkeleton className="min-h-[28rem]" lines={5} />
                <LoadingSkeleton className="min-h-[28rem]" lines={5} />
                <LoadingSkeleton className="min-h-[28rem]" lines={5} />
              </div>
            ) : null}
            {previewState === "empty" ? (
              <EmptyState actionLabel="Xoá bộ lọc" description="Hãy thử mở rộng thể loại, tình trạng hoặc ngôn ngữ để tìm thêm đầu sách phù hợp cho cuộc trao đổi tiếp theo." onAction={resetFilters} title="Chưa có đầu sách phù hợp với bộ lọc hiện tại" />
            ) : null}
            {previewState === "error" || errorMessage ? (
              <ErrorState actionLabel="Mở lại danh sách" description={errorMessage ?? "Không thể tải danh sách trao đổi lúc này. Bạn có thể thử lại hoặc quay lại sau vài phút."} onAction={() => navigate(routes.exchange)} title="Danh sách sách đang tạm gián đoạn" />
            ) : null}
            {previewState === "unavailable" ? (
              <EmptyState actionLabel="Về trang chủ" description="Khu vực trao đổi đang tạm đóng để đồng bộ trạng thái đầu sách. Vui lòng thử lại sau ít phút để xem những đầu sách đang khả dụng." onAction={() => navigate(routes.home)} title="Tính năng trao đổi đang tạm không khả dụng" />
            ) : null}
            {!previewState && !isLoading && !errorMessage && filteredListings.length === 0 ? (
              <EmptyState actionLabel="Xoá bộ lọc" description="Không có đầu sách nào khớp với từ khoá hoặc bộ lọc hiện tại. Hãy mở rộng lựa chọn để xem thêm gợi ý phù hợp." onAction={resetFilters} title="Chưa tìm thấy đầu sách phù hợp" />
            ) : null}
            {!previewState && !isLoading && !errorMessage && filteredListings.length > 0 ? <ExchangeGrid items={filteredListings} /> : null}
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
