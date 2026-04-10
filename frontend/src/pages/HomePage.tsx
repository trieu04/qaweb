import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { routes } from "@/lib/routes";
import {
  HeroSection,
  HowItWorksSection,
  AboutSection,
  MissionVisionSection,
  CoreValuesSection
} from "@/features/exchange/homeSections";

export function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");

  if (previewState === "loading") {
    return (
      <PageLayout>
        <div className="home-page section-shell space-y-8 py-12 md:py-16">
          <LoadingSkeleton className="min-h-72" lines={4} />
          <LoadingSkeleton className="min-h-96" lines={5} />
          <div className="grid gap-6 lg:grid-cols-3">
            <LoadingSkeleton className="min-h-64" lines={4} />
            <LoadingSkeleton className="min-h-64" lines={4} />
            <LoadingSkeleton className="min-h-64" lines={4} />
          </div>
        </div>
      </PageLayout>
    );
  }

  if (previewState === "empty") {
    return (
      <PageLayout>
        <div className="home-page section-shell py-12 md:py-16">
          <EmptyState actionLabel="Đi tới trang trao đổi" description="Nội dung giới thiệu đang được cập nhật. Bạn vẫn có thể tiếp tục khám phá các đầu sách đang sẵn sàng để trao đổi." onAction={() => navigate(routes.exchange)} title="Bookflow đang làm mới nội dung nổi bật" />
        </div>
      </PageLayout>
    );
  }

  if (previewState === "error") {
    return (
      <PageLayout>
        <div className="home-page section-shell py-12 md:py-16">
          <ErrorState actionLabel="Tải lại trang chủ" description="Không thể tải nội dung giới thiệu Bookflow lúc này. Hãy thử lại hoặc chuyển sang trang Trao đổi sách để tiếp tục hành trình của bạn." onAction={() => navigate(routes.home)} title="Trang chủ đang tạm gián đoạn" />
        </div>
      </PageLayout>
    );
  }

  if (previewState === "unavailable") {
    return (
      <PageLayout>
        <div className="home-page section-shell py-12 md:py-16">
          <EmptyState actionLabel="Đi tới trang trao đổi" description="Một số nội dung giới thiệu đang tạm ẩn trong lúc Bookflow cập nhật hình ảnh và câu chuyện cộng đồng. Bạn vẫn có thể bắt đầu xem sách ngay." onAction={() => navigate(routes.exchange)} title="Trang giới thiệu đang được làm mới" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="home-page section-shell space-y-36 py-12 md:py-16">
        <HeroSection />
        <HowItWorksSection />
        <AboutSection />
        <MissionVisionSection />
        <CoreValuesSection />
      </div>
    </PageLayout>
  );
}
