import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { TrustCard } from "@/components/shared/TrustCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { listings } from "@/fixtures/listings";
import { users } from "@/fixtures/users";

export function ExchangeDetailPage() {
  const { listingId } = useParams();
  const listing = useMemo(() => listings.find((item) => item.id === listingId) ?? listings[0], [listingId]);
  const owner = users.find((user) => user.id === listing.ownerId);

  if (!owner) {
    return (
      <PageLayout breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Trao đổi sách", href: "/exchange" }, { label: "Chi tiết" }]} description="Không tìm thấy chủ sách." title="Chi tiết sách">
        <EmptyState description="Hãy quay lại danh sách và thử lại." title="Thiếu dữ liệu chủ sách" />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Trao đổi sách", href: "/exchange" }, { label: listing.title }]}
      description="Bề mặt chi tiết nền tảng cho trust card, CTA gửi yêu cầu và nhắc nhở handoff an toàn."
      title={listing.title}
    >
      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-hidden">
          <img alt={listing.title} className="aspect-[4/3] w-full object-cover" src={listing.coverImageUrl} />
          <div className="space-y-4 p-6">
            <div className="flex flex-wrap gap-2">
              <Badge>{listing.genre}</Badge>
              <Badge tone="outline">{listing.condition}</Badge>
              <Badge tone="accent">{listing.availabilityStatus}</Badge>
            </div>
            <p className="text-lg leading-8 text-brand-ink-muted">{listing.description}</p>
            <div className="rounded-[16px] bg-brand-cream p-4 text-sm leading-6 text-brand-ink-muted">
              💡 Luôn xác nhận địa điểm công cộng, khung giờ rõ ràng và người liên hệ trước khi mang sách đi trao đổi.
            </div>
            <div className="flex flex-wrap gap-3">
              <Button>Gửi yêu cầu trao đổi</Button>
              <Button variant="ghost">Lưu để xem sau</Button>
            </div>
          </div>
        </Card>
        <TrustCard user={owner} />
      </section>
    </PageLayout>
  );
}
