import { CornerUpLeft, Minus, Paperclip, SendHorizontal, ShieldCheck, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { currentUser } from "@/fixtures/users";
import { formatShortDateTime } from "@/lib/utils";
import type { ChatMessage, ChatThread, UserProfile } from "@/lib/types";

const failedPreviewMessage: ChatMessage = {
  body: "Tin nhắn này đang chờ gửi lại sau khi kết nối ổn định.",
  deliveryState: "failed",
  id: "preview-failed",
  senderId: currentUser.id,
  sentAt: new Date().toISOString(),
  threadId: "thread-1"
};

interface ChatWidgetPanelProps {
  expanded: boolean;
  thread?: ChatThread;
  partner?: UserProfile;
  messages: ChatMessage[];
  previewState?: string | null;
  draftMessage: string;
  onClose: () => void;
  onCollapse: () => void;
  onDraftChange: (value: string) => void;
  onRetryFailedMessage: () => void;
  onSendMessage: () => void;
  sendDisabledReason?: boolean;
}

function deliveryLabel(message: ChatMessage) {
  if (message.senderId !== currentUser.id) {
    return "Đối tác";
  }

  if (message.deliveryState === "failed") {
    return "Gửi thất bại";
  }

  if (message.deliveryState === "sending") {
    return "Đang gửi";
  }

  if (message.deliveryState === "read") {
    return "Đã xem";
  }

  return "Đã gửi";
}

export function ChatWidgetPanel({
  expanded,
  thread,
  partner,
  messages,
  previewState,
  draftMessage,
  onClose,
  onCollapse,
  onDraftChange,
  onRetryFailedMessage,
  onSendMessage,
  sendDisabledReason = false,
}: ChatWidgetPanelProps) {
  if (!expanded) {
    return null;
  }

  const isLoading = previewState === "loading";
  const isEmpty = previewState === "empty";
  const isError = previewState === "error";
  const sendDisabled = previewState === "send-disabled" || previewState === "disabled-action" || sendDisabledReason;
  const sendFailed = previewState === "send-failed";
  const displayMessages = sendFailed
    ? [...messages, { ...failedPreviewMessage, sentAt: new Date().toISOString(), threadId: thread?.id ?? failedPreviewMessage.threadId }]
    : messages;

  return (
    <Card className="chat-widget-panel w-[min(390px,calc(100vw-1rem))] overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_30px_70px_rgba(49,49,49,0.2)]">
      <div className="flex items-center justify-between border-b border-[#efebe3] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img alt={partner?.displayName ?? "Thành viên"} className="h-12 w-12 rounded-full object-cover" src={partner?.avatarUrl} />
            <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#71b058]" />
          </div>
          <div>
            <p className="font-semibold text-brand-ink">{partner?.displayName ?? "Đối tác trao đổi"}</p>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-brand-ink-muted">{partner?.onlineStatus === "online" ? "ĐANG HOẠT ĐỘNG" : "GẦN ĐÂY"}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xl text-brand-ink-muted">
          <button aria-label="Thu gọn chat" className="focus-ring rounded-full p-1" onClick={onCollapse} type="button"><Minus className="h-5 w-5" /></button>
          <button aria-label="Đóng chat" className="focus-ring rounded-full p-1" onClick={onClose} type="button"><X className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="bg-[#f8f5ef] px-4 py-3">
        <div className="flex items-center gap-3 rounded-[18px] bg-[#f0e8d7] px-4 py-3 text-sm">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-primary"><CornerUpLeft aria-hidden className="h-4.5 w-4.5" /></span>
          <div>
            <p className="text-brand-ink-muted">Đang trao đổi</p>
            <p className="font-semibold text-brand-primary">{thread?.contextLabel ?? "Chưa có ngữ cảnh trao đổi"}</p>
          </div>
        </div>
      </div>

      <div className="chat-widget-feed flex max-h-80 flex-col gap-4 overflow-y-auto bg-[#f8f5ef] px-5 py-5">
        {isLoading ? (
          <>
            <LoadingSkeleton className="min-h-16" lines={2} />
            <LoadingSkeleton className="min-h-16" lines={2} />
            <LoadingSkeleton className="min-h-16" lines={2} />
          </>
        ) : null}

        {isError ? <ErrorState actionLabel="Thử lại" description="Không thể tải lịch sử chat lúc này. Hãy đóng widget và mở lại sau ít phút." title="Đoạn chat đang tạm gián đoạn" /> : null}

        {isEmpty ? <EmptyState description="Hãy bắt đầu bằng một lời nhắn ngắn gọn, lịch sự và xác nhận địa điểm công cộng phù hợp cho buổi trao đổi." title="Chưa có tin nhắn nào trong cuộc trò chuyện này" /> : null}

        {!isLoading && !isEmpty && !isError ? (
          <>
            <div className="mx-auto rounded-full bg-[#d8d2c1] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-ink-muted">
              {formatShortDateTime(displayMessages[0]?.sentAt ?? thread?.lastMessageAt ?? new Date().toISOString())}
            </div>
            {displayMessages.map((message) => {
              const isCurrentUser = message.senderId === currentUser.id;

              return (
                <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`} key={message.id}>
                  <div className={`max-w-[82%] rounded-[24px] px-4 py-3 text-sm leading-6 shadow-sm ${isCurrentUser ? "bg-[#a35b26] text-white" : "bg-white text-brand-ink"}`}>
                    <p>{message.body}</p>
                    <p className={`mt-2 text-[11px] font-semibold uppercase tracking-[0.08em] ${isCurrentUser ? "text-white/70" : "text-brand-ink-muted"}`}>
                      {deliveryLabel(message)}
                    </p>
                    {message.deliveryState === "failed" ? (
                      <button className="focus-ring mt-2 rounded-sm text-[11px] font-semibold uppercase tracking-[0.08em] underline underline-offset-4" onClick={onRetryFailedMessage} type="button">
                        Thử gửi lại
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </>
        ) : null}
      </div>

      <div className="border-t border-[#efebe3] bg-white px-5 py-4">
        {/* <div className="mb-3 rounded-[18px] bg-[#fef7ed] px-4 py-3 text-xs leading-6 text-brand-ink-muted">
          <p className="flex items-center gap-2 font-semibold text-brand-primary"><ShieldCheck aria-hidden className="h-4 w-4" />Nhắc nhở giao sách an toàn</p>
          Luôn hẹn ở địa điểm công cộng, xác nhận lại thời gian rõ ràng và tránh chia sẻ thông tin nhạy cảm trong khung chat.
        </div> */}
        <div className="flex items-center gap-3 rounded-full border border-[#ece5d8] px-4 py-3">
          <button aria-label="Đính kèm" className="focus-ring text-brand-ink-muted" disabled={sendDisabled} type="button"><Paperclip className="h-4.5 w-4.5" /></button>
          <label className="sr-only" htmlFor="chat-draft">Nhập tin nhắn</label>
          <input
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            disabled={sendDisabled}
            id="chat-draft"
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder="Nhập lời nhắn lịch sự, rõ ràng..."
            value={draftMessage}
          />
          <button aria-label="Gửi tin nhắn" className="focus-ring grid h-10 w-10 place-items-center rounded-full bg-[#a35b26] text-white disabled:opacity-40" disabled={sendDisabled || draftMessage.trim().length === 0} onClick={onSendMessage} type="button"><SendHorizontal className="h-4.5 w-4.5" /></button>
        </div>
      </div>
    </Card>
  );
}
