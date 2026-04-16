import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { AgeEligibilityStatus } from "@/lib/types";

const eligibilityLabels: Record<AgeEligibilityStatus, string> = {
  adult: "Tài khoản đủ 18 tuổi",
  underage: "Tài khoản dưới 18 tuổi",
  unknown: "Chưa có thông tin tuổi",
  unverified: "Chưa xác minh độ tuổi",
};

interface RestrictedContentStateProps {
  title?: string;
  description?: string;
  eligibilityStatus?: AgeEligibilityStatus;
  hiddenContentSummary?: string;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
}

export function RestrictedContentState({
  title = "Nội dung này đang được giới hạn độ tuổi",
  description = "Bookflow chỉ hiển thị tin sách 18+ cho thành viên đủ điều kiện. Nếu hồ sơ của bạn chưa đủ thông tin, hãy quay lại khu vực trao đổi chung để tiếp tục khám phá các đầu sách phù hợp.",
  eligibilityStatus,
  hiddenContentSummary,
  primaryActionLabel = "Quay lại khu vực trao đổi",
  secondaryActionLabel,
  onPrimaryAction,
  onSecondaryAction,
}: RestrictedContentStateProps) {
  return (
    <Card className="flex flex-col gap-5 p-6 md:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-cream text-brand-primary">
          <ShieldAlert aria-hidden className="h-6 w-6" />
        </span>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-secondary">Giới hạn an toàn</p>
          {eligibilityStatus ? <Badge tone="outline">{eligibilityLabels[eligibilityStatus]}</Badge> : null}
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-brand-ink md:text-3xl">{title}</h2>
        <p className="max-w-2xl text-base leading-7 text-brand-ink-muted">{description}</p>
      </div>

      {hiddenContentSummary ? (
        <div className="rounded-[20px] bg-brand-cream/55 px-4 py-4 text-sm leading-7 text-brand-ink-muted">
          {hiddenContentSummary}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button onClick={onPrimaryAction} variant="primary">{primaryActionLabel}</Button>
        {secondaryActionLabel ? <Button onClick={onSecondaryAction} variant="ghost">{secondaryActionLabel}</Button> : null}
      </div>
    </Card>
  );
}
