import { Badge } from "@/components/ui/Badge";
import { cn, formatDateLabel } from "@/lib/utils";
import type { CommentVisibilityStatus } from "@/lib/types";

const statusLabels: Record<CommentVisibilityStatus, string> = {
  published: "Đã hiển thị",
  pending_review: "Đang chờ duyệt",
  hidden: "Đã ẩn",
  rejected: "Bị từ chối",
  restored: "Đã khôi phục",
};

const statusMessages: Record<CommentVisibilityStatus, string> = {
  published: "Bình luận đang hiển thị công khai trên bề mặt phù hợp của Bookflow.",
  pending_review: "Bình luận đang được đội ngũ kiểm duyệt xem xét trước khi hiển thị công khai.",
  hidden: "Bình luận đã được ẩn để bảo vệ trải nghiệm an toàn trên các bề mặt công khai.",
  rejected: "Bình luận chưa đáp ứng tiêu chí hiển thị công khai nên hiện không được xuất bản.",
  restored: "Bình luận đã được khôi phục sau khi hàng chờ kiểm duyệt được rà soát lại.",
};

const badgeTones: Record<CommentVisibilityStatus, "accent" | "success" | "outline"> = {
  published: "success",
  pending_review: "accent",
  hidden: "outline",
  rejected: "outline",
  restored: "success",
};

const containerClasses: Record<CommentVisibilityStatus, string> = {
  published: "border-status-success/20 bg-status-success/6",
  pending_review: "border-brand-primary/20 bg-brand-cream/60",
  hidden: "border-status-danger/20 bg-white",
  rejected: "border-status-danger/20 bg-white",
  restored: "border-status-info/20 bg-brand-card",
};

interface CommentStatusNoticeProps {
  status: CommentVisibilityStatus;
  message?: string;
  title?: string;
  updatedAt?: string;
}

export function CommentStatusNotice({ status, message, title, updatedAt }: CommentStatusNoticeProps) {
  return (
    <div className={cn("rounded-[24px] border p-5", containerClasses[status])}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge tone={badgeTones[status]}>{statusLabels[status]}</Badge>
        {updatedAt ? <span className="text-sm text-brand-ink-muted">Cập nhật {formatDateLabel(updatedAt)}</span> : null}
      </div>

      {title ? <p className="mt-3 text-sm font-semibold text-brand-ink">{title}</p> : null}
      <p className="mt-3 text-sm leading-7 text-brand-ink-muted">{message ?? statusMessages[status]}</p>
    </div>
  );
}
