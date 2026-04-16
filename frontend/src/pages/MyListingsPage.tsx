import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { MyListingsView } from "@/features/listings";
import { useListingsController } from "@/features/listings";
import { routes } from "@/lib/routes";
import type { ListingVisibilityLabel } from "@/lib/types";

export function MyListingsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const [draftVisibilityLabel, setDraftVisibilityLabel] = useState<ListingVisibilityLabel>("public");
  const {
    listingState,
    localOnlyIds,
    requestSuggestions,
    saveListing,
    isSaving,
    saveError,
    saveMessage,
    clearSaveFeedback,
    refreshListings,
    updateFilter,
  } = useListingsController();

  return (
    <PageLayout>
      <div className="section-shell space-y-8 py-12 md:py-16">
        {previewState === "loading" ? (
          <div className="grid gap-6">
            <LoadingSkeleton className="min-h-16 max-w-80" lines={2} />
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
          </div>
        ) : null}

        {previewState === "error" ? (
          <ErrorState
            actionLabel="Mở lại trang quản lý"
            description="Không thể tải khu vực quản lý sách đã đăng lúc này. Hãy thử lại hoặc quay về khu vực trao đổi chính của Bookflow."
            onAction={() => navigate(routes.myListings)}
            title="Trang quản lý sách đang tạm gián đoạn"
          />
        ) : null}

        {previewState !== "loading" && previewState !== "error" ? (
          <MyListingsView
            draftVisibilityLabel={draftVisibilityLabel}
            isSaving={isSaving}
            listingState={listingState}
            localOnlyIds={localOnlyIds}
            onBrowseExchange={() => navigate(routes.exchange)}
            onChangeFilter={updateFilter}
            onClearCreateFeedback={clearSaveFeedback}
            onDraftVisibilityChange={setDraftVisibilityLabel}
            onRequestSuggestions={requestSuggestions}
            onRetryLoad={() => void refreshListings(listingState.filter)}
            onSave={saveListing}
            saveError={saveError}
            saveMessage={saveMessage}
          />
        ) : null}
      </div>
    </PageLayout>
  );
}
