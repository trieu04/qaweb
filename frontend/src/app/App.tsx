import { Suspense } from "react";
import { isRouteErrorResponse, Outlet, RouterProvider, useLocation, useRouteError } from "react-router-dom";
import { FloatingChatWidget } from "@/components/shared/FloatingChatWidget";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { PageLayout } from "@/components/shared/PageLayout";
import { router } from "./router";

export function AppShell() {
  const location = useLocation();

  return (
    <>
      <Suspense fallback={<RouteLoadingFallback />} key={location.pathname}>
        <Outlet />
      </Suspense>
      <FloatingChatWidget />
    </>
  );
}

export function RouteLoadingFallback() {
  return (
    <PageLayout>
      <div className="section-shell space-y-6 py-12 md:py-16">
        <LoadingSkeleton className="min-h-16 max-w-72" lines={2} />
        <LoadingSkeleton className="min-h-[18rem]" lines={5} />
        <LoadingSkeleton className="min-h-[18rem]" lines={5} />
      </div>
    </PageLayout>
  );
}

export function RouteBoundary() {
  const error = useRouteError();
  const description = isRouteErrorResponse(error)
    ? `Không thể tải trang này lúc này (${error.status}). Hãy thử lại hoặc quay về điều hướng chính của Bookflow.`
    : "Đã xảy ra lỗi không mong muốn khi tải trang. Hãy làm mới lại hoặc quay về một tuyến khác trong Bookflow.";

  return (
    <PageLayout>
      <div className="section-shell py-12 md:py-16">
        <ErrorState actionLabel="Tải lại ứng dụng" description={description} onAction={() => window.location.reload()} title="Trang đang tạm gián đoạn" />
      </div>
    </PageLayout>
  );
}

export function App() {
  return <RouterProvider router={router} />;
}
