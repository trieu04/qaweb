import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageLayout } from "@/components/shared/PageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { RequestsFilters, type RequestsStatusFilter, type RequestsTab } from "@/features/requests/RequestsFilters";
import { RequestsList } from "@/features/requests/RequestsList";
import { currentUserOwnedBooks } from "@/fixtures/ownedBooks";
import { listings } from "@/fixtures/listings";
import { transitionExchangeRequest, getExchangeRequests } from "@/lib/api";
import { users } from "@/fixtures/users";
import { routes } from "@/lib/routes";
import type { BookListing, ExchangeRequest } from "@/lib/types";

export function RequestsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const activeTab = (searchParams.get("tab") as RequestsTab | null) ?? "incoming";
  const activeStatus = (searchParams.get("status") as RequestsStatusFilter | null) ?? "all";
  const [requests, setRequests] = useState<ExchangeRequest[]>([]);
  const [incomingCount, setIncomingCount] = useState(0);
  const [outgoingCount, setOutgoingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRequests() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const [activeResponse, incomingResponse, outgoingResponse] = await Promise.all([
          getExchangeRequests(activeTab, activeStatus),
          getExchangeRequests("incoming", "all"),
          getExchangeRequests("outgoing", "all"),
        ]);

        if (cancelled) {
          return;
        }

        setRequests(activeResponse.items);
        setIncomingCount(incomingResponse.items.length);
        setOutgoingCount(outgoingResponse.items.length);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : "Không thể tải danh sách yêu cầu trao đổi.");
          setRequests([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadRequests();

    return () => {
      cancelled = true;
    };
  }, [activeStatus, activeTab]);

  const requestListingCatalog = useMemo(() => {
    const ownedBooksAsListings: BookListing[] = currentUserOwnedBooks.map((book) => ({
      id: book.id,
      title: book.title,
      author: "Tủ sách của bạn",
      genre: "Fiction",
      condition: "good",
      coverImageUrl: book.coverImageUrl,
      description: "Sách cá nhân sẵn sàng để trao đổi.",
      ownerId: "user-1",
      availabilityStatus: "available",
    }));

    return [...listings, ...ownedBooksAsListings];
  }, []);

  const enrichedRequests = useMemo(
    () => requests.flatMap((request) => {
      const requester = users.find((user) => user.id === request.requesterId);
      const recipient = users.find((user) => user.id === request.recipientId);
      const requestedBook = requestListingCatalog.find((listing) => listing.id === request.requestedBookId);
      const offeredBooks = requestListingCatalog.filter((listing) => request.offeredBookIds.includes(listing.id));

      return requester && recipient && requestedBook ? [{ offeredBooks, recipient, request, requestedBook, requester }] : [];
    }),
    [requestListingCatalog, requests]
  );

  const tabCounts = useMemo(
    () => ({
      incoming: incomingCount,
      outgoing: outgoingCount,
    }),
    [incomingCount, outgoingCount]
  );

  const statusCounts = useMemo(
    () => ({
      all: requests.length,
      pending: requests.filter((request) => request.status === "pending").length,
      accepted: requests.filter((request) => request.status === "accepted").length,
      rejected: requests.filter((request) => request.status === "rejected").length,
      expired: requests.filter((request) => request.status === "expired").length,
      completed: requests.filter((request) => request.status === "completed").length,
    }),
    [requests]
  );

  async function handleRequestAction(requestId: string, action: "accept" | "reject" | "complete") {
    await transitionExchangeRequest(requestId, action);
    updateFilterParams(activeTab, activeStatus);
    setRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === requestId
          ? {
              ...request,
              status: action === "accept" ? "accepted" : action === "reject" ? "rejected" : "completed",
              updatedAt: new Date().toISOString(),
            }
          : request
      )
    );
  }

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
        <h1 className="bookflow-page-title font-[Gelasio]">Yêu cầu trao đổi</h1>

        <RequestsFilters
          activeStatus={activeStatus}
          activeTab={activeTab}
          onStatusChange={handleStatusChange}
          onTabChange={handleTabChange}
          statusCounts={statusCounts}
          tabCounts={tabCounts}
        />

        {previewState === "loading" || isLoading ? (
          <div className="grid gap-6">
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
            <LoadingSkeleton className="min-h-[18rem]" lines={6} />
          </div>
        ) : null}

        {previewState === "error" || errorMessage ? (
          <ErrorState actionLabel="Mở lại yêu cầu" description={errorMessage ?? "Không thể tải danh sách yêu cầu trao đổi lúc này. Hãy thử lại hoặc quay về sau ít phút."} onAction={() => navigate(routes.requests)} title="Yêu cầu trao đổi đang tạm gián đoạn" />
        ) : null}

        {previewState === "empty" ? (
          <EmptyState actionLabel="Về trang trao đổi" description="Hiện chưa có yêu cầu nào trong nhóm này. Bạn có thể tiếp tục khám phá sách và gửi lời mời mới." onAction={() => navigate(routes.exchange)} title="Chưa có yêu cầu trao đổi" />
        ) : null}

        {previewState !== "loading" && previewState !== "error" && previewState !== "empty" ? (
          <RequestsList
            activeStatus={activeStatus}
            activeTab={activeTab}
            actionsDisabled={previewState === "disabled-actions"}
            items={enrichedRequests}
            onAcceptRequest={(requestId) => void handleRequestAction(requestId, "accept")}
            onCompleteRequest={(requestId) => void handleRequestAction(requestId, "complete")}
            onRejectRequest={(requestId) => void handleRequestAction(requestId, "reject")}
            onResetFilters={resetFilters}
          />
        ) : null}
      </div>
    </PageLayout>
  );
}
