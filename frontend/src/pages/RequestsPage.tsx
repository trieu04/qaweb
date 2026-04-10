import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { RequestsFilters, type RequestsStatusFilter, type RequestsTab } from "@/features/requests/RequestsFilters";
import { RequestsList } from "@/features/requests/RequestsList";
import { listings } from "@/fixtures/listings";
import { requests } from "@/fixtures/requests";
import { users } from "@/fixtures/users";
import { routes } from "@/lib/routes";

export function RequestsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const activeTab = (searchParams.get("tab") as RequestsTab | null) ?? "incoming";
  const activeStatus = (searchParams.get("status") as RequestsStatusFilter | null) ?? "all";

  const requestsForTab = useMemo(
    () => requests.filter((request) => (activeTab === "incoming" ? request.recipientId === "user-1" : request.requesterId === "user-1")),
    [activeTab]
  );

  const filteredRequests = useMemo(
    () => requestsForTab.filter((request) => (activeStatus === "all" ? true : request.status === activeStatus)),
    [activeStatus, requestsForTab]
  );

  const enrichedRequests = useMemo(
    () => filteredRequests.flatMap((request) => {
      const requester = users.find((user) => user.id === request.requesterId);
      const recipient = users.find((user) => user.id === request.recipientId);
      const requestedBook = listings.find((listing) => listing.id === request.requestedBookId);
      const offeredBooks = listings.filter((listing) => request.offeredBookIds.includes(listing.id));

      return requester && recipient && requestedBook ? [{ offeredBooks, recipient, request, requestedBook, requester }] : [];
    }),
    [filteredRequests]
  );

  const tabCounts = useMemo(
    () => ({
      incoming: requests.filter((request) => request.recipientId === "user-1").length,
      outgoing: requests.filter((request) => request.requesterId === "user-1").length
    }),
    []
  );

  const statusCounts = useMemo(
    () => ({
      all: requestsForTab.length,
      pending: requestsForTab.filter((request) => request.status === "pending").length,
      accepted: requestsForTab.filter((request) => request.status === "accepted").length,
      rejected: requestsForTab.filter((request) => request.status === "rejected").length,
      expired: requestsForTab.filter((request) => request.status === "expired").length,
      completed: requestsForTab.filter((request) => request.status === "completed").length
    }),
    [requestsForTab]
  );

  function updateFilterParams(nextTab: RequestsTab, nextStatus: RequestsStatusFilter) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", nextTab);
    if (nextStatus === "all") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", nextStatus);
    }
    setSearchParams(nextParams);
  }

  function handleTabChange(nextTab: RequestsTab) {
    updateFilterParams(nextTab, "all");
  }

  function handleStatusChange(nextStatus: RequestsStatusFilter) {
    updateFilterParams(activeTab, nextStatus);
  }

  function resetFilters() {
    updateFilterParams(activeTab, "all");
  }

  return (
    <PageLayout>
      <div className="requests-page section-shell space-y-8 py-12 md:py-16">
        <h1 className="bookflow-page-title">Yêu cầu trao đổi</h1>

        <RequestsFilters
          activeStatus={activeStatus}
          activeTab={activeTab}
          onStatusChange={handleStatusChange}
          onTabChange={handleTabChange}
          statusCounts={statusCounts}
          tabCounts={tabCounts}
        />

        {previewState === "loading" ? (
          <div className="grid gap-6">
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
          </div>
        ) : null}

        {previewState === "error" ? (
          <ErrorState actionLabel="Mở lại yêu cầu" description="Không thể tải danh sách yêu cầu trao đổi lúc này. Hãy thử lại hoặc quay về sau ít phút." onAction={() => navigate(routes.requests)} title="Yêu cầu trao đổi đang tạm gián đoạn" />
        ) : null}

        {previewState === "empty" ? (
          <EmptyState actionLabel="Về trang trao đổi" description="Hiện chưa có yêu cầu nào trong nhóm này. Bạn có thể tiếp tục khám phá sách và gửi lời mời mới." onAction={() => navigate(routes.exchange)} title="Chưa có yêu cầu trao đổi" />
        ) : null}

        {previewState !== "loading" && previewState !== "error" && previewState !== "empty" ? (
          <RequestsList activeStatus={activeStatus} activeTab={activeTab} actionsDisabled={previewState === "disabled-actions"} items={enrichedRequests} onResetFilters={resetFilters} />
        ) : null}
      </div>
    </PageLayout>
  );
}
