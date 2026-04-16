import { CommentStatusNotice } from "@/components/shared/CommentStatusNotice";
import { SafeHandoffNotice } from "@/components/shared/SafeHandoffNotice";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ModerationQueueItem, ModerationQueueState, ModerationQueueStatusFilter } from "@/lib/types";
import { formatDateLabel } from "@/lib/utils";

const filterOptions: ModerationQueueStatusFilter[] = ["pending_review", "hidden", "restored", "published", "all"];

const filterLabels: Record<ModerationQueueStatusFilter, string> = {
  pending_review: "Chờ duyệt",
  hidden: "Đã ẩn",
  restored: "Đã khôi phục",
  published: "Đã hiển thị",
  rejected: "Bị từ chối",
  all: "Tất cả",
};

const surfaceLabels = {
  listing: "Trang chi tiết sách trao đổi",
  review: "Bề mặt review",
  public_feed: "Bảng tin công khai",
  other_public_surface: "Bề mặt công khai khác",
} as const;

const riskLabels = {
  none: "Không có tín hiệu rủi ro",
  keyword_rule: "Bị gắn cờ bởi từ khoá",
  ai_screening: "Bị gắn cờ bởi kiểm duyệt AI",
  multiple: "Có nhiều tín hiệu rủi ro",
} as const;

const hideReasonOptions = [
  { value: "ABUSIVE_LANGUAGE", label: "Ngôn từ công kích hoặc xúc phạm" },
  { value: "SPAM", label: "Spam hoặc quảng cáo ngoài phạm vi" },
  { value: "UNSAFE_HANDOFF", label: "Lộ chi tiết handoff không an toàn" },
  { value: "OFF_TOPIC", label: "Lạc khỏi ngữ cảnh trao đổi sách" },
  { value: "OTHER", label: "Lý do khác" },
] as const;

const safeHandoffPattern = /(gặp|điểm hẹn|giao sách|nhận sách|số điện thoại|địa chỉ|zalo|telegram|cọc|chuyển khoản)/i;

interface ModerationQueueViewProps {
  actionError?: string | null;
  actionMessage?: string | null;
  actionStatus?: "idle" | "loading" | "ready" | "error" | "submitting";
  hideReasonCode: string;
  hideReasonDetail: string;
  lastCompletionMetric?: {
    completedWithinTarget: boolean;
    decision: "approve" | "hide" | "reject" | "restore";
    durationMs: number;
  } | null;
  onBrowseReviews: () => void;
  onChangeFilter: (filter: ModerationQueueStatusFilter) => void;
  onChangeHideReasonCode: (value: string) => void;
  onChangeHideReasonDetail: (value: string) => void;
  onHideSelectedItem: () => void | Promise<void>;
  onApproveSelectedItem: () => void | Promise<void>;
  onRestoreSelectedItem: () => void | Promise<void>;
  onRetryLoad: () => void;
  onSelectItem: (commentId: string) => void;
  queueState: ModerationQueueState;
  reviewElapsedMs: number;
  reviewTargetMs: number;
  selectedItem: ModerationQueueItem | null;
  selectedItemId: string | null;
}

function formatSeconds(value: number) {
  return Math.max(0, Math.round(value / 1000));
}

export function ModerationQueueView({
  actionError,
  actionMessage,
  actionStatus = "idle",
  hideReasonCode,
  hideReasonDetail,
  lastCompletionMetric,
  onBrowseReviews,
  onChangeFilter,
  onChangeHideReasonCode,
  onChangeHideReasonDetail,
  onHideSelectedItem,
  onApproveSelectedItem,
  onRestoreSelectedItem,
  onRetryLoad,
  onSelectItem,
  queueState,
  reviewElapsedMs,
  reviewTargetMs,
  selectedItem,
  selectedItemId,
}: ModerationQueueViewProps) {
  const showSafeHandoffNotice = selectedItem ? selectedItem.surfaceType === "listing" || safeHandoffPattern.test(selectedItem.body) : false;
  const canApprove = selectedItem?.visibilityStatus === "pending_review";
  const canHide = selectedItem?.visibilityStatus === "pending_review" || selectedItem?.visibilityStatus === "published" || selectedItem?.visibilityStatus === "restored";
  const canRestore = selectedItem?.visibilityStatus === "hidden" || selectedItem?.visibilityStatus === "rejected";
  const isSubmitting = actionStatus === "submitting";

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          eyebrow="Kiểm duyệt công khai"
          title="Hàng chờ kiểm duyệt bình luận"
          description="Moderator có thể mở từng bình luận bị gắn cờ, đọc lý do, hoàn tất approve/hide/restore và theo dõi mục tiêu xử lý trong vòng 30 giây mà không rời khỏi luồng chính."
        />
        <Button onClick={onBrowseReviews} variant="ghost">Xem bề mặt review công khai</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex flex-col gap-3 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Bộ lọc hiện tại</p>
          <p className="text-3xl font-semibold text-brand-secondary">{queueState.items.length}</p>
          <p className="text-sm leading-7 text-brand-ink-muted">Mục đang hiển thị trong nhóm “{filterLabels[queueState.filter]}”.</p>
        </Card>
        <Card className="flex flex-col gap-3 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Đồng hồ xử lý</p>
          <p className="text-3xl font-semibold text-brand-secondary">{formatSeconds(reviewElapsedMs)} giây</p>
          <p className="text-sm leading-7 text-brand-ink-muted">Mục tiêu Bookflow: hoàn tất quyết định trong tối đa {formatSeconds(reviewTargetMs)} giây.</p>
        </Card>
        <Card className="flex flex-col gap-3 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Phiên gần nhất</p>
          <p className="text-lg font-semibold text-brand-secondary">
            {lastCompletionMetric
              ? `${lastCompletionMetric.completedWithinTarget ? "Đạt mục tiêu" : "Vượt mục tiêu"} · ${formatSeconds(lastCompletionMetric.durationMs)} giây`
              : "Chưa có quyết định mới"}
          </p>
          <p className="text-sm leading-7 text-brand-ink-muted">
            {lastCompletionMetric ? `Hành động cuối: ${lastCompletionMetric.decision}.` : "Mở một mục và hoàn tất approve, hide hoặc restore để ghi nhận thời gian."}
          </p>
        </Card>
      </div>

      {actionError ? <Card className="border-status-danger/20 p-4 text-sm leading-7 text-status-danger">{actionError}</Card> : null}
      {actionMessage ? <Card className="border-status-success/20 p-4 text-sm leading-7 text-status-success">{actionMessage}</Card> : null}

      {queueState.status === "loading" && queueState.items.length === 0 ? (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <LoadingSkeleton className="min-h-[24rem]" lines={7} />
          <LoadingSkeleton className="min-h-[26rem]" lines={8} />
        </div>
      ) : null}

      {queueState.status === "error" && queueState.items.length === 0 ? (
        <ErrorState
          actionLabel="Tải lại hàng chờ"
          description={queueState.errorMessage ?? "Không thể tải hàng chờ kiểm duyệt lúc này. Hãy thử lại để tiếp tục rà soát bình luận bị gắn cờ."}
          onAction={onRetryLoad}
          title="Hàng chờ kiểm duyệt đang tạm gián đoạn"
        />
      ) : null}

      {queueState.status !== "loading" && queueState.items.length === 0 ? (
        <EmptyState
          actionLabel="Quay lại góc độc giả"
          description="Chưa có mục nào trong bộ lọc hiện tại. Bạn có thể mở bề mặt công khai để kiểm tra các trạng thái bình luận mới rồi quay lại khi hàng chờ phát sinh thêm tín hiệu rủi ro."
          onAction={onBrowseReviews}
          title="Chưa có mục kiểm duyệt phù hợp"
        />
      ) : null}

      {queueState.items.length > 0 ? (
        <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
          <Card className="flex flex-col gap-5 p-6 md:p-7">
            <div className="space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Danh sách mục cần xem</p>
                  <h2 className="mt-1 text-2xl font-semibold text-brand-secondary">Chọn bình luận để xử lý</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {filterOptions.map((filter) => (
                    <Button key={filter} onClick={() => onChangeFilter(filter)} variant={queueState.filter === filter ? "primary" : "ghost"}>
                      {filterLabels[filter]}
                    </Button>
                  ))}
                </div>
              </div>

              {queueState.status === "error" && queueState.items.length > 0 ? (
                <Card className="border-status-danger/20 p-4 text-sm leading-7 text-brand-ink-muted">
                  Không thể làm mới dữ liệu mới nhất từ máy chủ. Bookflow vẫn giữ danh sách đang có để bạn tiếp tục kiểm duyệt. {queueState.errorMessage}
                </Card>
              ) : null}
            </div>

            <div className="grid gap-3">
              {queueState.items.map((item) => (
                <button
                  aria-pressed={selectedItemId === item.id}
                  className={`focus-ring rounded-[24px] border px-4 py-4 text-left transition-colors ${selectedItemId === item.id ? "border-brand-primary bg-brand-cream/55" : "border-brand-border bg-white hover:bg-brand-cream/30"}`}
                  key={item.id}
                  onClick={() => onSelectItem(item.id)}
                  type="button"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Badge tone={item.visibilityStatus === "pending_review" ? "accent" : item.visibilityStatus === "published" || item.visibilityStatus === "restored" ? "success" : "outline"}>
                      {filterLabels[item.visibilityStatus]}
                    </Badge>
                    <span className="text-sm text-brand-ink-muted">{formatDateLabel(item.updatedAt)}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-brand-ink">{item.author.displayName} · {surfaceLabels[item.surfaceType]}</p>
                  <p className="mt-2 text-sm leading-7 text-brand-ink-muted">{item.body}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge tone="outline">{riskLabels[item.riskSource]}</Badge>
                    {item.surfaceLabel ? <Badge tone="neutral">{item.surfaceLabel}</Badge> : null}
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <div className="grid gap-5">
            {selectedItem ? (
              <Card className="flex flex-col gap-5 p-6 md:p-7">
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Chi tiết mục đang mở</p>
                  <h2 className="text-2xl font-semibold text-brand-secondary">{selectedItem.surfaceLabel ?? surfaceLabels[selectedItem.surfaceType]}</h2>
                  <p className="text-sm leading-7 text-brand-ink-muted">
                    Mục này đang ở bề mặt <span className="font-semibold text-brand-ink">{surfaceLabels[selectedItem.surfaceType]}</span> và được gắn cờ theo nguồn <span className="font-semibold text-brand-ink">{riskLabels[selectedItem.riskSource]}</span>.
                  </p>
                </div>

                <CommentStatusNotice
                  message={selectedItem.latestDecision?.reasonDetail ?? selectedItem.latestDecision?.reasonCode ?? undefined}
                  status={selectedItem.visibilityStatus}
                  title="Trạng thái hiện tại"
                  updatedAt={selectedItem.updatedAt}
                />

                <div className="rounded-[24px] border border-brand-border bg-white px-5 py-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Nội dung bình luận</p>
                      <p className="mt-2 text-base leading-8 text-brand-ink">{selectedItem.body}</p>
                    </div>
                    <div className="rounded-[18px] bg-brand-cream/55 px-4 py-3 text-sm leading-7 text-brand-ink-muted">
                      <p className="font-semibold text-brand-ink">{selectedItem.author.displayName}</p>
                      <p>{selectedItem.author.locationLabel}</p>
                      <p>Gửi lúc {formatDateLabel(selectedItem.submittedAt)}</p>
                    </div>
                  </div>
                </div>

                {showSafeHandoffNotice ? <SafeHandoffNotice compact /> : null}

                <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
                  <Card className="flex flex-col gap-3 p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-secondary">Nguồn gắn cờ</p>
                    <p className="text-sm leading-7 text-brand-ink-muted">{riskLabels[selectedItem.riskSource]}</p>
                  </Card>
                  <Card className="flex flex-col gap-3 p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-secondary">Lịch sử gần nhất</p>
                    <p className="text-sm leading-7 text-brand-ink-muted">
                      {selectedItem.latestDecision
                        ? `${selectedItem.latestDecision.moderatorDisplayName ?? "Moderator"} · ${selectedItem.latestDecision.reasonCode}`
                        : "Chưa có quyết định trước đó cho mục này."}
                    </p>
                  </Card>
                </div>

                <div className="space-y-4 rounded-[24px] bg-brand-card px-5 py-5">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Quyết định kiểm duyệt</p>
                    <p className="mt-2 text-sm leading-7 text-brand-ink-muted">Bookflow ưu tiên chốt quyết định ngay trong một lượt mở mục. Nếu cần ẩn nội dung, hãy chọn lý do để lịch sử xử lý vẫn dễ hiểu khi thành viên quay lại xem trạng thái.</p>
                  </div>

                  {canHide ? (
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="flex flex-col gap-2 text-sm font-medium text-brand-ink" htmlFor="moderation-reason-code">
                        <span>Lý do ẩn</span>
                        <select
                          className="focus-ring rounded-[16px] border border-brand-border bg-white px-4 py-3 text-base text-brand-ink"
                          id="moderation-reason-code"
                          onChange={(event) => onChangeHideReasonCode(event.target.value)}
                          value={hideReasonCode}
                        >
                          {hideReasonOptions.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-2 text-sm font-medium text-brand-ink" htmlFor="moderation-reason-detail">
                        <span>Ghi chú cho log nội bộ</span>
                        <textarea
                          className="focus-ring min-h-24 rounded-[16px] border border-brand-border bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-ink-muted"
                          id="moderation-reason-detail"
                          onChange={(event) => onChangeHideReasonDetail(event.target.value)}
                          placeholder="Ví dụ: bình luận chuyển sang hỏi địa chỉ riêng hoặc dùng lời lẽ công kích."
                          value={hideReasonDetail}
                        />
                      </label>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap gap-3">
                    {canApprove ? (
                      <Button disabled={isSubmitting} onClick={() => void onApproveSelectedItem()}>
                        {isSubmitting ? "Đang xử lý..." : "Duyệt hiển thị"}
                      </Button>
                    ) : null}
                    {canHide ? (
                      <Button disabled={isSubmitting} onClick={() => void onHideSelectedItem()} variant="ghost">
                        {isSubmitting ? "Đang xử lý..." : "Ẩn khỏi bề mặt công khai"}
                      </Button>
                    ) : null}
                    {canRestore ? (
                      <Button disabled={isSubmitting} onClick={() => void onRestoreSelectedItem()} variant="secondary">
                        {isSubmitting ? "Đang xử lý..." : "Khôi phục hiển thị"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
