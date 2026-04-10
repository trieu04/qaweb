import { useMemo, useState } from "react";
import { PageLayout } from "@/components/shared/PageLayout";
import { RequestCard } from "@/components/shared/RequestCard";
import { listings } from "@/fixtures/listings";
import { requests } from "@/fixtures/requests";
import { users } from "@/fixtures/users";

const tabs = [
  { label: "Yêu cầu nhận được", value: "incoming" },
  { label: "Yêu cầu đã gửi", value: "outgoing" }
] as const;

const filters = [
  { label: "Tất cả", tone: "active" },
  { label: "Đang chờ", tone: "pending" },
  { label: "Đã chấp nhận", tone: "accepted" },
  { label: "Đã từ chối", tone: "rejected" }
] as const;

export function RequestsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("incoming");
  const visibleRequests = useMemo(
    () => requests.filter((request) => (tab === "incoming" ? request.recipientId === "user-1" : request.requesterId === "user-1")),
    [tab]
  );

  return (
    <PageLayout>
      <div className="section-shell space-y-8 py-12 md:py-16">
        <h1 className="bookflow-page-title">Yêu cầu trao đổi</h1>

        <div className="flex flex-wrap items-center gap-8 border-b border-[#e8dfd2] pb-4 text-lg font-medium">
          {tabs.map((item) => (
            <button
              className={`${tab === item.value ? "border-b-2 border-brand-secondary pb-3 text-brand-secondary" : "pb-3 text-brand-ink-muted"}`}
              key={item.value}
              onClick={() => setTab(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          {filters.map((filter) => (
            <button
              className={`rounded-full px-5 py-3 text-sm font-medium ${
                filter.tone === "active"
                  ? "bg-brand-secondary text-white"
                  : "bg-[#f4efe7] text-brand-ink"
              }`}
              key={filter.label}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6">
          {visibleRequests.map((request) => {
            const requester = users.find((user) => user.id === request.requesterId);
            const recipient = users.find((user) => user.id === request.recipientId);
            const requestedBook = listings.find((listing) => listing.id === request.requestedBookId);
            const offeredBooks = listings.filter((listing) => request.offeredBookIds.includes(listing.id));

            return requester && recipient && requestedBook ? (
              <RequestCard
                key={request.id}
                offeredBooks={offeredBooks}
                recipient={recipient}
                request={request}
                requestedBook={requestedBook}
                requester={requester}
              />
            ) : null;
          })}
        </div>
      </div>
    </PageLayout>
  );
}
