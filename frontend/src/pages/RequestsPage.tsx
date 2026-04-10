import { useState } from "react";
import { PageLayout } from "@/components/shared/PageLayout";
import { RequestCard } from "@/components/shared/RequestCard";
import { Tabs } from "@/components/ui/Tabs";
import { listings } from "@/fixtures/listings";
import { requests } from "@/fixtures/requests";
import { users } from "@/fixtures/users";

const tabItems = [
  { label: "Nhận được", value: "incoming", badge: "01" },
  { label: "Đã gửi", value: "outgoing", badge: "01" }
] as const;

export function RequestsPage() {
  const [tab, setTab] = useState<(typeof tabItems)[number]["value"]>("incoming");

  return (
    <PageLayout
      breadcrumbs={[{ label: "Trang chủ", href: "/" }, { label: "Yêu cầu trao đổi" }]}
      description="Bề mặt nền cho trạng thái request, cụm hành động và lời nhắc handoff an toàn."
      title="Quản lý yêu cầu trao đổi"
    >
      <Tabs items={tabItems} label="Nhóm yêu cầu" onChange={setTab} value={tab} />
      <div className="grid gap-6">
        {requests.map((request) => {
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
    </PageLayout>
  );
}
