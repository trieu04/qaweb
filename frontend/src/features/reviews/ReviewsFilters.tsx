import { useCallback, useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export type ReviewsFilter = "all" | "top-rated" | "fiction" | "non-fiction" | "recent";

interface ReviewsFiltersProps {
  searchQuery: string;
  activeFilter: ReviewsFilter;
  filterCounts: Record<ReviewsFilter, number>;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: ReviewsFilter) => void;
}

const filterOptions: Array<{ label: string; value: ReviewsFilter }> = [
  { label: "Tất cả", value: "all" },
  { label: "Đánh giá cao", value: "top-rated" },
  { label: "Tiểu thuyết", value: "fiction" },
  { label: "Phi hư cấu", value: "non-fiction" },
  { label: "Mới nhất", value: "recent" }
];

function FiltersPanel({ activeFilter, filterCounts, onFilterChange, onSearchChange, searchQuery }: ReviewsFiltersProps) {
  return (
    <div className="space-y-6">
      <div className="flex min-h-[62px] items-center rounded-full border border-[#e7decd] bg-white px-6 shadow-[0_10px_30px_rgba(49,49,49,0.05)]">
        <label className="sr-only" htmlFor="reviews-search">Tìm review theo tên sách hoặc tác giả</label>
        <input
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-brand-ink-muted"
          id="reviews-search"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Tìm review theo tên sách hoặc tác giả"
          value={searchQuery}
        />
        <Search aria-hidden className="h-4.5 w-4.5 text-brand-primary" />
      </div>

      <div className="flex flex-wrap gap-3" role="group" aria-label="Lọc bảng tin đánh giá">
        {filterOptions.map((filter) => {
          const isActive = activeFilter === filter.value;
          return (
            <button
              aria-pressed={isActive}
              className={cn(
                "focus-ring inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors",
                isActive ? "bg-brand-secondary text-white" : "bg-[#f4efe7] text-brand-ink hover:bg-[#ebe2d5]"
              )}
              key={filter.value}
              onClick={() => onFilterChange(filter.value)}
              type="button"
            >
              <span>{filter.label}</span>
              <span className={cn("text-xs", isActive ? "text-white/85" : "text-brand-ink-muted")}>{filterCounts[filter.value]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewsFilters(props: ReviewsFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }

    closeButtonRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  return (
    <>
      <div className="xl:hidden">
        <Button aria-label="Mở bộ lọc đánh giá" className="flex items-center gap-2 rounded-full" onClick={openDrawer} variant="ghost">
          <SlidersHorizontal aria-hidden className="h-4.5 w-4.5" />
          Tìm và lọc review
        </Button>
      </div>

      {drawerOpen ? <div aria-hidden className="fixed inset-0 z-40 bg-black/40 xl:hidden" onClick={closeDrawer} /> : null}

      <aside
        aria-label="Bộ lọc review"
        aria-modal={drawerOpen ? "true" : undefined}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[340px] max-w-[88vw] overflow-y-auto bg-brand-background p-6 shadow-xl transition-transform duration-300 xl:static xl:z-auto xl:w-auto xl:max-w-none xl:translate-x-0 xl:overflow-visible xl:bg-transparent xl:p-0 xl:shadow-none",
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        )}
        onClick={(event) => event.stopPropagation()}
        role={drawerOpen ? "dialog" : "complementary"}
      >
        <div className="mb-6 flex items-center justify-between xl:hidden">
          <p className="text-lg font-semibold text-brand-secondary">Bộ lọc review</p>
          <button aria-label="Đóng bộ lọc review" className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-[#ddd2c4] text-brand-secondary" onClick={closeDrawer} ref={closeButtonRef} type="button">
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
        <FiltersPanel {...props} />
      </aside>
    </>
  );
}
