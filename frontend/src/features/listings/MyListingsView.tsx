import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { currentUser } from "@/fixtures/users";
import type { CreateListingDraft, SaveListingResult } from "./useListingsController";
import { CreateListingFlow } from "./CreateListingFlow";
import { ListingOwnerTrustSummary } from "./ListingOwnerTrustSummary";
import type { ListingManagementState, ListingSuggestionsResponse, ListingVisibilityLabel, MyListingsStatusFilter } from "@/lib/types";
import { formatDateLabel } from "@/lib/utils";

interface MyListingsViewProps {
  draftVisibilityLabel: ListingVisibilityLabel;
  isSaving: boolean;
  localOnlyIds: string[];
  listingState: ListingManagementState;
  onBrowseExchange: () => void;
  onChangeFilter: (filter: MyListingsStatusFilter) => void;
  onClearCreateFeedback: () => void;
  onDraftVisibilityChange: (visibilityLabel: ListingVisibilityLabel) => void;
  onRequestSuggestions: (title: string) => Promise<ListingSuggestionsResponse>;
  onRetryLoad: () => void;
  onSave: (draft: CreateListingDraft) => Promise<SaveListingResult>;
  saveError?: string | null;
  saveMessage?: string | null;
}

const listingStatusLabels: Record<Exclude<MyListingsStatusFilter, "all">, string> = {
  draft: "Bản nháp",
  active: "Đang hiển thị",
  paused: "Tạm dừng",
  exchanged: "Đã trao đổi",
  archived: "Lưu trữ",
};

const listingStatusTone: Record<Exclude<MyListingsStatusFilter, "all">, "outline" | "success" | "accent"> = {
  draft: "outline",
  active: "success",
  paused: "accent",
  exchanged: "outline",
  archived: "outline",
};

const visibilityTone: Record<ListingVisibilityLabel, "accent" | "outline"> = {
  public: "accent",
  restricted_18_plus: "outline",
};

const visibilityLabelCopy: Record<ListingVisibilityLabel, string> = {
  public: "Công khai",
  restricted_18_plus: "18+",
};

const statusFilters: MyListingsStatusFilter[] = ["all", "active", "draft", "paused", "exchanged", "archived"];

export function MyListingsView({
  draftVisibilityLabel,
  isSaving,
  localOnlyIds,
  listingState,
  onBrowseExchange,
  onChangeFilter,
  onClearCreateFeedback,
  onDraftVisibilityChange,
  onRequestSuggestions,
  onRetryLoad,
  onSave,
  saveError,
  saveMessage,
}: MyListingsViewProps) {
  const hasItems = listingState.items.length > 0;

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          eyebrow="Tủ sách trao đổi"
          title="Sách bạn đã đăng"
          description="Quản lý những cuốn bạn mang lên sàn trao đổi theo cùng một luồng: nhập tiêu đề trước, chọn bìa gợi ý, kiểm tra note ảnh thật và theo dõi các trạng thái hiển thị của chính bạn."
        />
        <div className="flex flex-wrap gap-3">
          <Button onClick={onBrowseExchange} variant="ghost">Xem sàn trao đổi</Button>
          <Button className="orange-button-shadow" onClick={() => document.getElementById("create-listing-flow")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            Tạo tin mới
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.07fr_0.93fr]">
        <CreateListingFlow
          isSaving={isSaving}
          onClearFeedback={onClearCreateFeedback}
          onDraftVisibilityChange={onDraftVisibilityChange}
          onRequestSuggestions={onRequestSuggestions}
          onSave={onSave}
          saveError={saveError}
          saveMessage={saveMessage}
        />

        <ListingOwnerTrustSummary draftVisibilityLabel={draftVisibilityLabel} items={listingState.items} user={currentUser} />
      </div>

      <section className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Danh sách đã lưu"
            title="Theo dõi trạng thái từng tin"
            description="Các trạng thái này giúp bạn nhìn nhanh tin nào đang hiển thị, tin nào đã trao đổi xong và những tin đang ở nhãn 18+ hoặc chỉ mới giữ tạm trong phiên hiện tại."
          />
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => {
              const isActive = listingState.filter === filter;

              return (
                <Button key={filter} onClick={() => onChangeFilter(filter)} variant={isActive ? "primary" : "ghost"}>
                  {filter === "all" ? "Tất cả" : listingStatusLabels[filter]}
                </Button>
              );
            })}
          </div>
        </div>

        {listingState.status === "loading" && !hasItems ? (
          <div className="grid gap-4 md:grid-cols-2">
            <LoadingSkeleton className="min-h-[15rem]" lines={5} />
            <LoadingSkeleton className="min-h-[15rem]" lines={5} />
          </div>
        ) : null}

        {listingState.status === "error" && !hasItems ? (
          <ErrorState
            actionLabel="Tải lại danh sách"
            description={listingState.errorMessage ?? "Không thể tải khu vực sách đã đăng lúc này. Bạn vẫn có thể thử lại hoặc quay sang sàn trao đổi chính của Bookflow."}
            onAction={onRetryLoad}
            title="Danh sách sách đang tạm gián đoạn"
          />
        ) : null}

        {listingState.status === "error" && hasItems ? (
          <Card className="border-status-danger/20 px-5 py-4 text-sm leading-7 text-brand-ink-muted">
            Không thể đồng bộ dữ liệu mới nhất từ máy chủ lúc này. Bookflow vẫn giữ các mục hiện có để bạn tiếp tục kiểm tra luồng tạo tin. {listingState.errorMessage}
          </Card>
        ) : null}

        {listingState.status !== "loading" && !hasItems ? (
          <EmptyState
            actionLabel="Mở sàn trao đổi"
            description="Bạn chưa có tin nào trong bộ lọc này. Hãy bắt đầu từ luồng tạo tin ở phía trên để thêm một đầu sách mới vào khu vực quản lý của mình."
            onAction={onBrowseExchange}
            title="Chưa có sách nào trong khu vực đã đăng"
          />
        ) : null}

        {hasItems ? (
          <div className="grid gap-4 md:grid-cols-2">
            {listingState.items.map((item) => (
              <Card className="flex h-full flex-col gap-4 p-5" key={item.id}>
                <div className="flex gap-4">
                  <div className="overflow-hidden rounded-[20px] bg-brand-cream/55">
                    {item.selectedCoverImageUrl ? (
                      <img alt={item.title} className="h-32 w-24 object-cover" src={item.selectedCoverImageUrl} />
                    ) : (
                      <div className="flex h-32 w-24 items-center justify-center px-3 text-center text-xs font-semibold text-brand-primary">
                        Chưa chọn bìa
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-3">
                    <div>
                      <h3 className="text-xl font-semibold text-brand-ink">{item.title}</h3>
                      <p className="mt-1 text-sm text-brand-ink-muted">Cập nhật gần nhất: {formatDateLabel(item.updatedAt)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={listingStatusTone[item.availabilityStatus]}>{listingStatusLabels[item.availabilityStatus]}</Badge>
                      <Badge tone={visibilityTone[item.visibilityLabel]}>{visibilityLabelCopy[item.visibilityLabel]}</Badge>
                      {localOnlyIds.includes(item.id) ? <Badge tone="outline">Lưu tạm trong phiên</Badge> : null}
                    </div>
                  </div>
                </div>

                <div className="rounded-[20px] bg-brand-cream/45 px-4 py-4 text-sm leading-7 text-brand-ink-muted">
                  {item.visibilityLabel === "restricted_18_plus"
                    ? "Tin này sẽ được bảo vệ bằng chính sách 18+ trên các bề mặt công khai của Bookflow."
                    : "Tin này có thể hiển thị như một listing trao đổi công khai khi backend hoàn tất lưu tạo tin."}
                </div>
              </Card>
            ))}
          </div>
        ) : null}
      </section>
    </section>
  );
}
