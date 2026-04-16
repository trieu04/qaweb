import { useCallback, useEffect, useMemo, useState } from "react";
import { approveModeratedComment, getModerationQueue, hideModeratedComment, restoreModeratedComment } from "@/lib/api/moderation";
import { updateStoredPublicCommentStatus } from "@/lib/publicCommentSession";
import type { AsyncStatus, CommentVisibilityStatus, ModerationDecisionType, ModerationQueueItem, ModerationQueueState, ModerationQueueStatusFilter } from "@/lib/types";

const REVIEW_TARGET_MS = 30_000;

const defaultQueueState: ModerationQueueState = {
  items: [],
  filter: "pending_review",
  status: "loading",
  errorMessage: null,
};

function sortQueueItems(items: ModerationQueueItem[]) {
  return [...items].sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime());
}

function filterQueueItems(items: ModerationQueueItem[], filter: ModerationQueueStatusFilter) {
  if (filter === "all") {
    return sortQueueItems(items);
  }

  return sortQueueItems(items.filter((item) => item.visibilityStatus === filter));
}

interface ReviewCompletionMetric {
  completedWithinTarget: boolean;
  decision: ModerationDecisionType;
  durationMs: number;
}

export function useModerationQueueController(initialFilter: ModerationQueueStatusFilter = "pending_review") {
  const [queueState, setQueueState] = useState<ModerationQueueState>({
    ...defaultQueueState,
    filter: initialFilter,
  });
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<AsyncStatus | "submitting">("idle");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [hideReasonCode, setHideReasonCode] = useState("ABUSIVE_LANGUAGE");
  const [hideReasonDetail, setHideReasonDetail] = useState("");
  const [reviewStartedAt, setReviewStartedAt] = useState<number | null>(null);
  const [reviewElapsedMs, setReviewElapsedMs] = useState(0);
  const [lastCompletionMetric, setLastCompletionMetric] = useState<ReviewCompletionMetric | null>(null);

  const loadQueue = useCallback(async (nextFilter: ModerationQueueStatusFilter, options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setQueueState((current) => ({
        ...current,
        filter: nextFilter,
        status: "loading",
        errorMessage: null,
      }));
    }

    try {
      const response = await getModerationQueue(nextFilter);

      setQueueState({
        items: sortQueueItems(response.items),
        filter: nextFilter,
        status: "ready",
        errorMessage: null,
      });
    } catch (error) {
      setQueueState((current) => ({
        ...current,
        items: options?.silent ? current.items : [],
        filter: nextFilter,
        status: "error",
        errorMessage: error instanceof Error ? error.message : "Không thể tải hàng chờ kiểm duyệt.",
      }));
    }
  }, []);

  useEffect(() => {
    void loadQueue(initialFilter);
  }, [initialFilter, loadQueue]);

  const selectedItem = useMemo(
    () => queueState.items.find((item) => item.id === selectedItemId) ?? queueState.items[0] ?? null,
    [queueState.items, selectedItemId]
  );

  useEffect(() => {
    if (queueState.items.length === 0) {
      setSelectedItemId(null);
      setReviewStartedAt(null);
      setReviewElapsedMs(0);
      return;
    }

    if (!selectedItemId || !queueState.items.some((item) => item.id === selectedItemId)) {
      setSelectedItemId(queueState.items[0]?.id ?? null);
    }
  }, [queueState.items, selectedItemId]);

  useEffect(() => {
    if (!selectedItemId) {
      setReviewStartedAt(null);
      setReviewElapsedMs(0);
      return;
    }

    setReviewStartedAt(Date.now());
    setReviewElapsedMs(0);
    setActionError(null);
  }, [selectedItemId]);

  useEffect(() => {
    if (!reviewStartedAt) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setReviewElapsedMs(Date.now() - reviewStartedAt);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [reviewStartedAt]);

  function selectItem(commentId: string) {
    if (commentId === selectedItemId) {
      return;
    }

    setSelectedItemId(commentId);
  }

  function updateFilter(nextFilter: ModerationQueueStatusFilter) {
    void loadQueue(nextFilter);
  }

  async function applyDecision(decision: ModerationDecisionType) {
    if (!selectedItem) {
      return;
    }

    setActionStatus("submitting");
    setActionError(null);
    setActionMessage(null);

    try {
      const response = decision === "approve"
        ? await approveModeratedComment(selectedItem.id)
        : decision === "hide"
          ? await hideModeratedComment(selectedItem.id, {
              reasonCode: hideReasonCode,
              reasonDetail: hideReasonDetail.trim() || undefined,
            })
          : await restoreModeratedComment(selectedItem.id);
      const updatedAt = new Date().toISOString();
      const nextStatus = response.visibilityStatus as CommentVisibilityStatus;
      const durationMs = reviewStartedAt ? Math.max(0, Date.now() - reviewStartedAt) : 0;
      const completedWithinTarget = durationMs <= REVIEW_TARGET_MS;
      const successMessage = decision === "approve"
        ? "Bình luận đã được duyệt và hiển thị công khai."
        : decision === "hide"
          ? "Bình luận đã được ẩn khỏi bề mặt công khai."
          : "Bình luận đã được khôi phục hiển thị công khai.";

      setQueueState((current) => ({
        ...current,
        items: filterQueueItems(
          current.items.map((item) =>
            item.id === selectedItem.id
              ? {
                  ...item,
                  visibilityStatus: nextStatus,
                  updatedAt,
                  latestDecision: {
                    id: `decision-${decision}-${Date.now()}`,
                    commentId: item.id,
                    moderatorId: "moderator-demo",
                    moderatorDisplayName: "Điều phối viên Bookflow",
                    decision,
                    reasonCode: decision === "hide" ? hideReasonCode : "REVIEWED",
                    reasonDetail: decision === "hide" ? hideReasonDetail.trim() || null : null,
                    createdAt: updatedAt,
                  },
                }
              : item
          ),
          current.filter
        ),
      }));
      updateStoredPublicCommentStatus(selectedItem.id, nextStatus, {
        updatedAt,
        message: successMessage,
      });
      setLastCompletionMetric({ completedWithinTarget, decision, durationMs });
      setActionMessage(
        completedWithinTarget
          ? `${successMessage} Hoàn tất trong ${Math.max(1, Math.round(durationMs / 1000))} giây.`
          : `${successMessage} Phiên xử lý này vượt mục tiêu 30 giây.`
      );

      if (decision === "hide") {
        setHideReasonDetail("");
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Không thể hoàn tất quyết định kiểm duyệt.");
    } finally {
      setActionStatus("ready");
    }
  }

  return {
    queueState,
    selectedItem,
    selectedItemId,
    actionStatus,
    actionError,
    actionMessage,
    hideReasonCode,
    hideReasonDetail,
    reviewElapsedMs,
    reviewTargetMs: REVIEW_TARGET_MS,
    lastCompletionMetric,
    loadQueue,
    updateFilter,
    selectItem,
    setHideReasonCode,
    setHideReasonDetail,
    approveSelectedItem: () => applyDecision("approve"),
    hideSelectedItem: () => applyDecision("hide"),
    restoreSelectedItem: () => applyDecision("restore"),
  };
}
