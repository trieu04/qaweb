import { ShieldCheck, Sparkles } from "lucide-react";
import { TrustCard } from "@/components/shared/TrustCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { ListingVisibilityLabel, PostedBookListingSummary, UserProfile } from "@/lib/types";

interface ListingOwnerTrustSummaryProps {
  user: UserProfile;
  items: PostedBookListingSummary[];
  draftVisibilityLabel: ListingVisibilityLabel;
}

const visibilityCopy: Record<ListingVisibilityLabel, string> = {
  public: "Tin đang soạn sẽ xuất hiện như một listing công khai tiêu chuẩn trên sàn trao đổi.",
  restricted_18_plus: "Tin đang soạn sẽ được gắn nhãn 18+ và chỉ hiển thị cho thành viên đủ điều kiện xem nội dung hạn chế.",
};

export function ListingOwnerTrustSummary({ user, items, draftVisibilityLabel }: ListingOwnerTrustSummaryProps) {
  const activeCount = items.filter((item) => item.availabilityStatus === "active").length;
  const restrictedCount = items.filter((item) => item.visibilityLabel === "restricted_18_plus").length;

  return (
    <div className="space-y-6">
      <TrustCard
        contextSummary="Thẻ tin cậy này sẽ được dùng lại trên các bề mặt xem listing để người trao đổi thấy nhanh vị trí, đánh giá và các tín hiệu xác minh của bạn."
        footerNote="Bookflow ưu tiên tín hiệu xác minh rõ ràng, lịch sử trao đổi thật và bối cảnh công khai an toàn trước khi hai bên đi tới bước hẹn gặp."
        title="Tín hiệu uy tín hiển thị cùng tin sách"
        user={user}
      />

      <Card className="flex flex-col gap-4 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-cream text-brand-primary">
            <ShieldCheck aria-hidden className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Ngữ cảnh chủ tin</p>
            <h3 className="mt-1 text-2xl font-semibold text-brand-ink font-[Gelasio]">Những gì người nhận sẽ thấy</h3>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[20px] bg-brand-cream/55 px-4 py-4">
            <p className="text-sm text-brand-ink-muted">Tin đang hoạt động</p>
            <p className="mt-2 text-2xl font-semibold text-brand-secondary">{activeCount}</p>
          </div>
          <div className="rounded-[20px] bg-brand-cream/55 px-4 py-4">
            <p className="text-sm text-brand-ink-muted">Tổng tin đã thấy trong trang này</p>
            <p className="mt-2 text-2xl font-semibold text-brand-secondary">{items.length}</p>
          </div>
          <div className="rounded-[20px] bg-brand-cream/55 px-4 py-4">
            <p className="text-sm text-brand-ink-muted">Tin gắn nhãn 18+</p>
            <p className="mt-2 text-2xl font-semibold text-brand-secondary">{restrictedCount}</p>
          </div>
        </div>

        <div className="rounded-[22px] border border-brand-border bg-white px-4 py-4 text-sm leading-7 text-brand-ink-muted">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Sparkles aria-hidden className="h-4.5 w-4.5 text-brand-primary" />
            <Badge tone={draftVisibilityLabel === "public" ? "accent" : "outline"}>
              {draftVisibilityLabel === "public" ? "Đang soạn tin công khai" : "Đang soạn tin 18+"}
            </Badge>
          </div>
          {visibilityCopy[draftVisibilityLabel]}
        </div>
      </Card>
    </div>
  );
}
