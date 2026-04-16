import { Camera, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

const defaultGuidanceItems = [
  "Ưu tiên ảnh chụp thật của sách trong ánh sáng rõ để thành viên khác dễ xác nhận tình trạng trao đổi.",
  "Chụp đủ mặt trước, gáy sách và các điểm trầy/xước đáng chú ý nếu có để tránh hiểu nhầm sau khi nhận sách.",
  "Không để lộ giấy tờ cá nhân, địa chỉ riêng tư hoặc thông tin nhạy cảm trong khung hình tải lên.",
];

interface ListingPhotoGuidanceProps {
  title?: string;
  description?: string;
  items?: string[];
  footnote?: string;
  acknowledgementLabel?: string;
  isAcknowledged?: boolean;
  onAcknowledgementChange?: (checked: boolean) => void;
}

export function ListingPhotoGuidance({
  title = "Hướng dẫn ảnh sách trước khi đăng",
  description = "Khung hướng dẫn này dùng lại cho luồng tạo tin ở các story tiếp theo để người đăng luôn thấy cùng một checklist an toàn.",
  items = defaultGuidanceItems,
  footnote = "Bookflow ưu tiên ảnh thật và bối cảnh công khai rõ ràng để giữ trải nghiệm trao đổi minh bạch ngay từ bước đăng sách.",
  acknowledgementLabel,
  isAcknowledged = false,
  onAcknowledgementChange,
}: ListingPhotoGuidanceProps) {
  return (
    <Card className="flex flex-col gap-5 p-6 md:p-7">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-cream text-brand-primary">
          <Camera aria-hidden className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-secondary">Ảnh sách & an toàn</p>
          <h2 className="mt-1 text-2xl font-semibold text-brand-ink">{title}</h2>
        </div>
      </div>

      <p className="text-base leading-7 text-brand-ink-muted">{description}</p>

      <div className="grid gap-3">
        {items.map((item) => (
          <div className="flex items-start gap-3 rounded-[20px] bg-brand-cream/55 px-4 py-4" key={item}>
            <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-brand-secondary" />
            <p className="text-sm leading-7 text-brand-ink-muted">{item}</p>
          </div>
        ))}
      </div>

      <p className="text-sm leading-7 text-brand-ink-muted">{footnote}</p>

      {acknowledgementLabel ? (
        <label className="flex items-start gap-3 rounded-[20px] border border-brand-border bg-white px-4 py-4 text-sm leading-7 text-brand-ink" htmlFor="listing-photo-guidance-check">
          <input
            checked={isAcknowledged}
            className="mt-1 h-4 w-4 accent-brand-primary"
            id="listing-photo-guidance-check"
            onChange={(event) => onAcknowledgementChange?.(event.target.checked)}
            type="checkbox"
          />
          <span>{acknowledgementLabel}</span>
        </label>
      ) : null}
    </Card>
  );
}
