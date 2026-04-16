import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface SafeHandoffNoticeProps {
  className?: string;
  compact?: boolean;
  title?: string;
  description?: string;
}

export function SafeHandoffNotice({
  className,
  compact = false,
  title = "Nhắc nhanh về handoff an toàn",
  description = "Nếu bạn đang bàn về điểm hẹn hoặc giao nhận sách, hãy giữ cuộc trao đổi ở nơi công cộng, tránh đăng số điện thoại hay địa chỉ riêng trong bình luận công khai và chỉ chốt chi tiết nhạy cảm khi thật sự cần thiết.",
}: SafeHandoffNoticeProps) {
  return (
    <Card className={cn("border-brand-primary/15 bg-brand-cream/60", compact ? "p-4" : "p-5", className)}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-primary">
          <ShieldCheck aria-hidden className="h-5 w-5" />
        </span>
        <div className="space-y-1.5">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">An toàn trao đổi</p>
          <h3 className="text-base font-semibold text-brand-ink md:text-lg">{title}</h3>
          <p className="text-sm leading-7 text-brand-ink-muted">{description}</p>
        </div>
      </div>
    </Card>
  );
}
