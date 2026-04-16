import { useMemo, useState } from "react";
import { MessageSquareText } from "lucide-react";
import { currentUser } from "@/fixtures/users";
import { createPublicComment } from "@/lib/api/moderation";
import { upsertStoredPublicComment } from "@/lib/publicCommentSession";
import type { PublicComment, PublicSurfaceType } from "@/lib/types";
import { CommentStatusNotice } from "@/components/shared/CommentStatusNotice";
import { SafeHandoffNotice } from "@/components/shared/SafeHandoffNotice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const safeHandoffPattern = /(gặp|điểm hẹn|hẹn gặp|giao sách|nhận sách|ship|gửi sách|số điện thoại|địa chỉ|zalo|telegram|cọc|chuyển khoản)/i;

interface PublicCommentFormProps {
  className?: string;
  guidanceMode?: "always" | "auto";
  placeholder?: string;
  submitLabel?: string;
  surfaceId: string;
  surfaceLabel: string;
  surfaceType: PublicSurfaceType;
  title?: string;
}

export function PublicCommentForm({
  className,
  guidanceMode = "auto",
  placeholder = "Viết bình luận công khai theo hướng tôn trọng, rõ ngữ cảnh trao đổi và không chia sẻ thông tin riêng tư.",
  submitLabel = "Gửi bình luận công khai",
  surfaceId,
  surfaceLabel,
  surfaceType,
  title = "Để lại bình luận công khai",
}: PublicCommentFormProps) {
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [latestComment, setLatestComment] = useState<PublicComment | null>(null);

  const shouldShowSafeHandoffNotice = useMemo(() => {
    if (guidanceMode === "always") {
      return true;
    }

    return safeHandoffPattern.test(body);
  }, [body, guidanceMode]);

  async function handleSubmit() {
    const normalizedBody = body.trim();

    if (!normalizedBody) {
      setErrorMessage("Hãy nhập nội dung trước khi gửi bình luận công khai.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await createPublicComment({
        surfaceType,
        surfaceId,
        body: normalizedBody,
      });
      const submittedAt = new Date().toISOString();
      const nextComment: PublicComment = {
        id: result.id,
        surfaceType,
        surfaceId,
        authorId: currentUser.id,
        body: normalizedBody,
        visibilityStatus: result.visibilityStatus,
        riskSource: result.visibilityStatus === "pending_review" ? "multiple" : "none",
        submittedAt,
        updatedAt: submittedAt,
        message: result.message,
        surfaceLabel,
        author: {
          id: currentUser.id,
          displayName: currentUser.displayName,
          avatarUrl: currentUser.avatarUrl,
          locationLabel: currentUser.locationLabel,
        },
      };

      upsertStoredPublicComment(nextComment);
      setLatestComment(nextComment);
      setBody("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Không thể gửi bình luận lúc này.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className={cn("flex flex-col gap-5 p-6 md:p-7", className)}>
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-cream text-brand-primary">
          <MessageSquareText aria-hidden className="h-5 w-5" />
        </span>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">Kiểm duyệt bình luận</p>
          <h2 className="text-2xl font-semibold text-brand-secondary">{title}</h2>
          <p className="text-sm leading-7 text-brand-ink-muted">
            Mọi bình luận công khai trên Bookflow đều đi qua bước rà soát từ khoá và AI trước khi hiển thị. Nếu nội dung có tín hiệu rủi ro, bình luận sẽ được chuyển sang trạng thái chờ duyệt.
          </p>
        </div>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-brand-ink" htmlFor={`${surfaceType}-${surfaceId}-public-comment`}>
        <span>Nội dung bình luận</span>
        <textarea
          className="focus-ring min-h-32 rounded-[16px] border border-brand-border bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-ink-muted"
          id={`${surfaceType}-${surfaceId}-public-comment`}
          onChange={(event) => setBody(event.target.value)}
          placeholder={placeholder}
          value={body}
        />
      </label>

      {shouldShowSafeHandoffNotice ? <SafeHandoffNotice compact /> : null}

      {errorMessage ? <p className="text-sm font-medium text-status-danger">{errorMessage}</p> : null}
      {latestComment ? <CommentStatusNotice message={latestComment.message} status={latestComment.visibilityStatus} title="Trạng thái bình luận vừa gửi" updatedAt={latestComment.updatedAt} /> : null}

      <Button className="orange-button-shadow w-full justify-center py-4 text-base" disabled={isSubmitting || body.trim().length === 0} onClick={() => void handleSubmit()}>
        {isSubmitting ? "Đang gửi bình luận..." : submitLabel}
      </Button>
    </Card>
  );
}
