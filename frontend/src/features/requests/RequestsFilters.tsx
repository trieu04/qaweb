import { useCallback, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/types";

export type RequestsTab = "incoming" | "outgoing";
export type RequestsStatusFilter = "all" | RequestStatus;

interface RequestsFiltersProps {
  activeTab: RequestsTab;
  activeStatus: RequestsStatusFilter;
  tabCounts: Record<RequestsTab, number>;
  statusCounts: Record<RequestsStatusFilter, number>;
  onTabChange: (value: RequestsTab) => void;
  onStatusChange: (value: RequestsStatusFilter) => void;
}

const tabs: Array<{ label: string; value: RequestsTab }> = [
  { label: "Yêu cầu nhận được", value: "incoming" },
  { label: "Yêu cầu đã gửi", value: "outgoing" }
];

const filters: Array<{ label: string; value: RequestsStatusFilter; dotClassName?: string }> = [
  { label: "Tất cả", value: "all" },
  { label: "Đang chờ", value: "pending", dotClassName: "bg-brand-primary" },
  { label: "Đã chấp nhận", value: "accepted", dotClassName: "bg-status-success" },
  { label: "Đã từ chối", value: "rejected", dotClassName: "bg-status-danger" },
  { label: "Hết hạn", value: "expired", dotClassName: "bg-brand-ink-muted" },
  { label: "Hoàn tất", value: "completed", dotClassName: "bg-brand-secondary" }
];

function FiltersPanel({ activeTab, activeStatus, onStatusChange, onTabChange, statusCounts, tabCounts }: RequestsFiltersProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#e8dfd2] pb-4">
        <div className="flex flex-wrap items-center gap-8 text-lg font-medium">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                aria-selected={isActive}
                className={cn(
                  "focus-ring border-b-2 pb-3 transition-colors",
                  isActive ? "border-brand-secondary text-brand-secondary" : "border-transparent text-brand-ink-muted hover:text-brand-ink"
                )}
                key={tab.value}
                onClick={() => onTabChange(tab.value)}
                role="tab"
                type="button"
              >
                {tab.label}
                <span className="ml-2 text-sm text-brand-primary">({tabCounts[tab.value]})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-3" role="group" aria-label="Lọc theo trạng thái yêu cầu">
        {filters.map((filter) => {
          const isActive = activeStatus === filter.value;
          return (
            <button
              aria-pressed={isActive}
              className={cn(
                "focus-ring inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors",
                isActive ? "bg-brand-secondary text-white" : "bg-[#f4efe7] text-brand-ink hover:bg-[#ebe2d5]"
              )}
              key={filter.value}
              onClick={() => onStatusChange(filter.value)}
              type="button"
            >
              {filter.dotClassName ? <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", isActive ? "bg-white" : filter.dotClassName)} /> : null}
              <span>{filter.label}</span>
              <span className={cn("text-xs", isActive ? "text-white/85" : "text-brand-ink-muted")}>{statusCounts[filter.value]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RequestsFilters(props: RequestsFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <>
      <div className="xl:hidden">
        <Button aria-label="Mở bộ lọc yêu cầu" className="flex items-center gap-2 rounded-full" onClick={openDrawer} variant="ghost">
          <SlidersHorizontal aria-hidden className="h-4.5 w-4.5" />
          Bộ lọc yêu cầu
        </Button>
      </div>

      {drawerOpen ? <div aria-hidden className="fixed inset-0 z-40 bg-black/40 xl:hidden" onClick={closeDrawer} /> : null}

      <aside
        aria-label="Bộ lọc yêu cầu trao đổi"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[340px] max-w-[88vw] overflow-y-auto bg-brand-background p-6 shadow-xl transition-transform duration-300 xl:static xl:z-auto xl:w-auto xl:max-w-none xl:translate-x-0 xl:overflow-visible xl:bg-transparent xl:p-0 xl:shadow-none",
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        )}
        role="region"
      >
        <div className="mb-6 flex items-center justify-between xl:hidden">
          <p className="text-lg font-semibold text-brand-secondary">Bộ lọc yêu cầu</p>
          <button aria-label="Đóng bộ lọc yêu cầu" className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-[#ddd2c4] text-brand-secondary" onClick={closeDrawer} type="button">
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
        <FiltersPanel {...props} />
      </aside>
    </>
  );
}
