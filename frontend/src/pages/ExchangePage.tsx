import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { ExchangeFilters } from "@/features/exchange/ExchangeFilters";
import { ExchangeListView } from "@/features/exchange/ExchangeListView";
import { ExchangeToolbar } from "@/features/exchange/ExchangeToolbar";
import { currentUser } from "@/fixtures/users";
import { saveDiscoveryLocation } from "@/lib/api";
import { getPublicListings } from "@/lib/api/listings";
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
        const response = await getPublicListings({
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
          <ExchangeListView
            adultVisibleCount={filteredListings.filter((listing) => listing.visibilityLabel === "restricted_18_plus").length}
            availableCount={listings.filter((listing) => listing.availabilityStatus === "available").length}
            errorMessage={errorMessage}
            isLoading={isLoading}
            items={filteredListings}
            onBrowseExchange={() => navigate(routes.exchange)}
            onBrowseHome={() => navigate(routes.home)}
            onResetFilters={resetFilters}
            previewState={previewState}
          />
        </section>
      </div>
    </PageLayout>
  );
}
