import { useCallback, useState } from "react";
import { ChevronDown, LocateFixed, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { BookCondition } from "@/lib/types";

export const genreOptions = [
  { value: "Fiction", label: "Tiểu thuyết" },
  { value: "Sci-Fi & Fantasy", label: "Khoa học viễn tưởng & Fantasy" },
  { value: "Non-Fiction", label: "Phi hư cấu" },
  { value: "Mystery & Crime", label: "Trinh thám & Tội phạm" },
  { value: "Philosophy", label: "Triết học" }
] as const;

const conditionOptions: Array<{ value: BookCondition | "all"; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "new", label: "Mới" },
  { value: "like-new", label: "Gần như mới" },
  { value: "good", label: "Tốt" },
  { value: "fair", label: "Khá" }
];

interface ExchangeFiltersProps {
  searchQuery: string;
  selectedGenres: string[];
  selectedCondition: BookCondition | "all";
  isDistanceSortActive?: boolean;
  locationStatusLabel?: string | null;
  onEnableNearbySort?: () => void;
  onSearchChange: (value: string) => void;
  onGenreToggle: (genre: string) => void;
  onConditionChange: (condition: BookCondition | "all") => void;
}

function FilterContent({
  searchQuery,
  selectedGenres,
  selectedCondition,
  isDistanceSortActive = false,
  locationStatusLabel,
  onEnableNearbySort,
  onSearchChange,
  onGenreToggle,
  onConditionChange
}: ExchangeFiltersProps) {
  return (
    <div className="space-y-7">
      <div>
        <p className="mb-3 text-[1.4rem] font-semibold text-brand-secondary">Tìm kiếm</p>
        <div className="flex items-center border-b border-[#d8cfbf] pb-3">
          <label className="sr-only" htmlFor="exchange-search">Tìm kiếm sách</label>
          <input
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-brand-ink-muted"
            id="exchange-search"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm tên sách, tác giả..."
            value={searchQuery}
          />
          <Search aria-hidden className="h-4.5 w-4.5 text-brand-primary" />
        </div>
      </div>
      <fieldset>
        <legend className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Thể loại</legend>
        <div className="space-y-3">
          {genreOptions.map((genre) => (
            <label className="flex items-center gap-3 text-sm text-brand-ink" key={genre.value}>
              <input
                checked={selectedGenres.includes(genre.value)}
                className="sr-only peer"
                onChange={() => onGenreToggle(genre.value)}
                type="checkbox"
              />
              <span className="grid h-5 w-5 place-items-center rounded-[6px] border border-[#cbc0ae] bg-white text-transparent peer-checked:border-brand-secondary peer-checked:bg-brand-secondary peer-checked:text-white">✓</span>
              {genre.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Tình trạng</legend>
        <div className="flex flex-wrap gap-3" role="group">
          {conditionOptions.map((condition) => {
            const isActive = selectedCondition === condition.value;

            return (
              <button
                aria-pressed={isActive}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? "bg-brand-secondary text-white" : "bg-[#edf2e8] text-brand-secondary hover:bg-[#dfe9df]"}`}
                key={condition.value}
                onClick={() => onConditionChange(condition.value)}
                type="button"
              >
                {condition.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div>
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Ngôn ngữ</p>
        <div className="flex items-center justify-between rounded-full border border-[#ddd2c4] px-4 py-3 text-sm text-brand-ink-muted">
          <span>Tất cả</span>
          <ChevronDown aria-hidden className="h-4 w-4" />
        </div>
      </div>
      {locationStatusLabel || onEnableNearbySort ? (
        <div className="space-y-3 border-t border-[#ddd2c4] pt-6">
          {locationStatusLabel ? <p className="text-sm leading-6 text-brand-ink-muted">{locationStatusLabel}</p> : null}
          {onEnableNearbySort ? (
            <Button className="w-full justify-center rounded-full px-5" onClick={onEnableNearbySort} variant={isDistanceSortActive ? "primary" : "ghost"}>
              <LocateFixed className="h-4 w-4" />
              {isDistanceSortActive ? "Đang ưu tiên gần bạn" : "Ưu tiên gần bạn"}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function ExchangeFilters(props: ExchangeFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <>
      <div className="xl:hidden">
        <Button
          aria-label="Mở bộ lọc"
          className="flex items-center gap-2 rounded-full"
          onClick={openDrawer}
          variant="ghost"
        >
          <SlidersHorizontal aria-hidden className="h-4.5 w-4.5" />
          Bộ lọc
        </Button>
      </div>

      {drawerOpen ? (
        <div
          aria-hidden
          className="fixed inset-0 z-40 bg-black/40 xl:hidden"
          onClick={closeDrawer}
        />
      ) : null}

      <aside
        aria-label="Bộ lọc tìm sách"
        className={`fixed inset-y-0 left-0 z-50 w-[320px] max-w-[85vw] overflow-y-auto bg-brand-background p-6 shadow-xl transition-transform duration-300 xl:static xl:z-auto xl:w-auto xl:max-w-none xl:translate-x-0 xl:overflow-visible xl:p-0 xl:shadow-none ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        role="region"
      >
        <div className="mb-6 flex items-center justify-between xl:hidden">
          <p className="text-lg font-semibold text-brand-secondary">Bộ lọc</p>
          <button
            aria-label="Đóng bộ lọc"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#ddd2c4] text-brand-secondary"
            onClick={closeDrawer}
            type="button"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
        <div className="pt-4 xl:pt-0">
          <FilterContent {...props} />
        </div>
      </aside>
    </>
  );
}
