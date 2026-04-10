import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RatingStars } from "@/components/ui/RatingStars";
import type { UserProfile } from "@/lib/types";

const badgeLabels = {
  "verified-email": "Email xác minh",
  "verified-phone": "SĐT xác minh",
  "trusted-member": "Thành viên uy tín"
} as const;

export function TrustCard({ user }: { user: UserProfile }) {
  const [safetyAction, setSafetyAction] = useState<"report" | "block" | null>(null);

  return (
    <Card className="flex flex-col gap-4 p-6">
      <div className="flex items-center gap-4">
        <Avatar name={user.displayName} size="lg" src={user.avatarUrl} />
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-brand-ink">{user.displayName}</h2>
          <p className="text-sm text-brand-ink-muted">{user.locationLabel}</p>
          <RatingStars count={user.ratingCount} value={user.ratingAverage} />
        </div>
      </div>
      <div className="hidden flex-wrap gap-2">
        {user.trustBadges.map((badge) => (
          <Badge key={badge} tone="success">
            {badgeLabels[badge]}
          </Badge>
        ))}
      </div>
      <div className="hidden rounded-[16px] bg-brand-cream p-4 text-sm leading-6 text-brand-ink-muted">
        Đã hoàn tất <span className="font-semibold text-brand-ink">{user.completedExchangeCount} cuộc trao đổi</span>. Luôn xác nhận điểm hẹn công cộng và giờ gặp rõ ràng.
      </div>
      {safetyAction ? (
        <div className="hidden rounded-[16px] border border-[#eadfce] bg-[#fcfaf6] p-4 text-sm leading-6 text-brand-ink-muted">
          {safetyAction === "report"
            ? "Chức năng báo cáo sẽ được kết nối trong bước tích hợp tiếp theo. Hiện tại Bookflow vẫn ưu tiên nhắc bạn lưu lại bằng chứng và xác nhận điểm hẹn an toàn trước khi tiếp tục cuộc trao đổi."
            : "Chức năng chặn hiện đang ở trạng thái mô phỏng. Nếu bạn cảm thấy không an tâm, hãy dừng liên hệ và chọn một đối tác khác trong danh sách đã xác minh."}
        </div>
      ) : null}
      <div className="hidden flex-wrap gap-3">
        <Button onClick={() => setSafetyAction("report")} variant="ghost">Báo cáo</Button>
        <Button onClick={() => setSafetyAction("block")} variant="subtle">Chặn</Button>
      </div>
    </Card>
  );
}
