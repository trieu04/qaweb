import { useMemo, useState } from "react";
import { chatMessages, chatThreads } from "@/fixtures/chat";
import { currentUser, users } from "@/fixtures/users";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatDateLabel } from "@/lib/utils";

export function FloatingChatWidget() {
  const [expanded, setExpanded] = useState(false);
  const thread = chatThreads[0];
  const messages = useMemo(() => chatMessages.filter((message) => message.threadId === thread.id), [thread.id]);
  const otherUser = users.find((user) => user.id !== currentUser.id && thread.participantIds.includes(user.id));

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3">
      {expanded ? (
        <Card className="w-[min(360px,calc(100vw-2rem))] overflow-hidden border-brand-secondary/20">
          <div className="bg-brand-secondary px-5 py-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-80">Chat trao đổi</p>
            <h2 className="mt-1 text-lg font-semibold">{thread.contextLabel}</h2>
            <p className="text-sm opacity-80">
              {otherUser?.displayName ?? "Thành viên"} · Ưu tiên xác nhận điểm hẹn công cộng rõ ràng.
            </p>
          </div>
          <div className="flex max-h-80 flex-col gap-3 overflow-y-auto bg-white px-5 py-4">
            {messages.map((message) => {
              const isCurrentUser = message.senderId === currentUser.id;

              return (
                <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`} key={message.id}>
                  <div
                    className={`max-w-[85%] rounded-[18px] px-4 py-3 text-sm leading-6 ${
                      isCurrentUser ? "bg-brand-primary text-white" : "bg-brand-cream text-brand-ink"
                    }`}
                  >
                    <p>{message.body}</p>
                    <p className={`mt-2 text-xs ${isCurrentUser ? "text-white/75" : "text-brand-ink-muted"}`}>
                      {formatDateLabel(message.sentAt)} · {message.deliveryState}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="space-y-3 border-t border-brand-border bg-brand-background px-5 py-4">
            <p className="text-xs text-brand-ink-muted">
              Nhãn trạng thái luôn đi kèm văn bản, không chỉ dùng màu sắc. Xác nhận lại địa điểm gặp an toàn trước khi rời nhà.
            </p>
            <Input hint="Tin nhắn mẫu cho giai đoạn nền tảng" placeholder="Nhập tin nhắn..." />
            <div className="flex justify-between gap-3">
              <Button onClick={() => setExpanded(false)} variant="ghost">Thu gọn</Button>
              <Button>Gửi</Button>
            </div>
          </div>
        </Card>
      ) : null}
      <Button aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
        Chat trao đổi {thread.unreadCount ? `(${thread.unreadCount})` : ""}
      </Button>
    </div>
  );
}
