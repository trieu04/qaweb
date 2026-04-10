import { useEffect, useMemo, useState } from "react";
import { useLocation, useMatch, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { ChatWidgetPanel } from "@/features/chat/ChatWidgetPanel";
import { ChatWidgetTrigger } from "@/features/chat/ChatWidgetTrigger";
import { chatMessages, chatThreads } from "@/fixtures/chat";
import { listings } from "@/fixtures/listings";
import { requests } from "@/fixtures/requests";
import { currentUser, users } from "@/fixtures/users";

function resolveThread(pathname: string, listingId?: string) {
  if (pathname.startsWith("/exchange/") && listingId) {
    const matchingRequest = requests.find((request) => request.requestedBookId === listingId || request.offeredBookIds.includes(listingId));
    return chatThreads.find((thread) => thread.exchangeRequestId === matchingRequest?.id) ?? chatThreads[0];
  }

  if (pathname.startsWith("/requests")) {
    return chatThreads.find((thread) => thread.exchangeRequestId === "request-3") ?? chatThreads[0];
  }

  if (pathname.startsWith("/reviews")) {
    return chatThreads[0];
  }

  return chatThreads[0];
}

export function FloatingChatWidget() {
  const location = useLocation();
  const exchangeDetailMatch = useMatch("/exchange/:listingId");
  const [searchParams, setSearchParams] = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [safetyAction, setSafetyAction] = useState<"report" | "block" | null>(null);
  const previewState = searchParams.get("chatState");
  const previewExpanded = searchParams.get("chat") === "expanded";
  const supportedRoute = location.pathname.startsWith("/exchange") || location.pathname.startsWith("/requests") || location.pathname.startsWith("/reviews");
  const thread = resolveThread(location.pathname, exchangeDetailMatch?.params.listingId);
  const messages = useMemo(() => chatMessages.filter((message) => message.threadId === thread.id), [thread.id]);
  const otherUser = users.find((user) => user.id !== currentUser.id && thread.participantIds.includes(user.id));
  const relatedListing = listings.find((listing) => listing.id === exchangeDetailMatch?.params.listingId);

  useEffect(() => {
    if (previewExpanded) {
      setExpanded(true);
    }
  }, [previewExpanded]);

  useEffect(() => {
    setDraftMessage("");
  }, [thread.id]);

  const panelExpanded = expanded;

  function closePanel() {
    setExpanded(false);
  }

  function handleRetryFailedMessage() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("chatState");
    setSearchParams(nextParams, { replace: true });
    setDraftMessage("Mình gửi lại tin nhắn này nhé — bạn xác nhận giúp mình thời gian và địa điểm công cộng thuận tiện.");
    setExpanded(true);
  }

  if (!supportedRoute) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-1rem)] flex-col items-end gap-3">
      <ChatWidgetPanel
        draftMessage={draftMessage}
        expanded={panelExpanded}
        messages={messages}
        onClose={closePanel}
        onCollapse={closePanel}
        onDraftChange={setDraftMessage}
        onRetryFailedMessage={handleRetryFailedMessage}
        partner={otherUser}
        previewState={previewState}
        thread={relatedListing && location.pathname.startsWith("/exchange/") ? { ...thread, contextLabel: `${relatedListing.title} • ${thread.contextLabel}` } : thread}
      />
      {panelExpanded && safetyAction ? (
        <div className="w-[min(390px,calc(100vw-1rem))] rounded-[20px] border border-[#eadfce] bg-[#fcfaf6] px-5 py-4 text-sm leading-7 text-brand-ink-muted shadow-[0_18px_45px_rgba(89,63,31,0.08)]">
          {safetyAction === "report"
            ? "Báo cáo đoạn chat sẽ được kích hoạt ở bước tích hợp tiếp theo. Nếu cảm thấy không an toàn, hãy dừng phản hồi và ưu tiên xác nhận điểm hẹn công cộng trước khi tiếp tục."
            : "Tính năng chặn liên hệ đang ở dạng placeholder. Bạn có thể đóng khung chat này ngay bây giờ và tiếp tục với đối tác khác an toàn hơn trong Bookflow."}
        </div>
      ) : null}
      {panelExpanded ? (
        <div className="flex w-[min(390px,calc(100vw-1rem))] justify-end gap-3">
          <Button className="rounded-full px-4 py-2 text-sm" onClick={() => setSafetyAction("report")} variant="ghost">Báo cáo đoạn chat</Button>
          <Button className="rounded-full px-4 py-2 text-sm" onClick={() => setSafetyAction("block")} variant="subtle">Chặn liên hệ</Button>
        </div>
      ) : null}
      <ChatWidgetTrigger expanded={panelExpanded} onToggle={() => setExpanded((value) => !value)} unreadCount={thread.unreadCount} />
    </div>
  );
}
