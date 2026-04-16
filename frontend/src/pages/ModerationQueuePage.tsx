import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ModerationQueueView } from "@/features/moderation";
import { useModerationQueueController } from "@/features/moderation";
import { routes } from "@/lib/routes";

export function ModerationQueuePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const {
    actionError,
    actionMessage,
    actionStatus,
    approveSelectedItem,
    hideReasonCode,
    hideReasonDetail,
    hideSelectedItem,
    lastCompletionMetric,
    loadQueue,
    queueState,
    restoreSelectedItem,
    reviewElapsedMs,
    reviewTargetMs,
    selectedItem,
    selectedItemId,
    selectItem,
    setHideReasonCode,
    setHideReasonDetail,
    updateFilter,
  } = useModerationQueueController();

  return (
    <PageLayout>
      <div className="section-shell space-y-8 py-12 md:py-16">
        {previewState === "loading" ? (
          <div className="grid gap-6">
            <LoadingSkeleton className="min-h-16 max-w-80" lines={2} />
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
            <LoadingSkeleton className="min-h-[18rem]" lines={5} />
          </div>
        ) : null}

        {previewState === "error" ? (
          <ErrorState
            actionLabel="Mở lại hàng chờ"
            description="Không thể tải hàng chờ kiểm duyệt lúc này. Hãy thử lại hoặc quay về các bề mặt công khai để kiểm tra trạng thái bình luận."
            onAction={() => navigate(routes.moderationQueue)}
            title="Hàng chờ kiểm duyệt đang tạm gián đoạn"
          />
        ) : null}

        {previewState !== "loading" && previewState !== "error" ? (
          <ModerationQueueView
            actionError={actionError}
            actionMessage={actionMessage}
            actionStatus={actionStatus}
            hideReasonCode={hideReasonCode}
            hideReasonDetail={hideReasonDetail}
            lastCompletionMetric={lastCompletionMetric}
            onApproveSelectedItem={approveSelectedItem}
            onBrowseReviews={() => navigate(routes.reviews)}
            onChangeFilter={updateFilter}
            onChangeHideReasonCode={setHideReasonCode}
            onChangeHideReasonDetail={setHideReasonDetail}
            onHideSelectedItem={hideSelectedItem}
            onRestoreSelectedItem={restoreSelectedItem}
            onRetryLoad={() => void loadQueue(queueState.filter)}
            onSelectItem={selectItem}
            queueState={queueState}
            reviewElapsedMs={reviewElapsedMs}
            reviewTargetMs={reviewTargetMs}
            selectedItem={selectedItem}
            selectedItemId={selectedItemId}
          />
        ) : null}
      </div>
    </PageLayout>
  );
}
