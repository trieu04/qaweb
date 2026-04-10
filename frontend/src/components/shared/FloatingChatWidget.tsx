import { useMemo, useState } from "react";
import { CornerUpLeft, MessageCircle, Minus, Paperclip, SendHorizontal, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { chatMessages, chatThreads } from "@/fixtures/chat";
import { currentUser, users } from "@/fixtures/users";
import { formatShortDateTime } from "@/lib/utils";

export function FloatingChatWidget() {
  const [expanded, setExpanded] = useState(false);
  const thread = chatThreads[0];
  const messages = useMemo(() => chatMessages.filter((message) => message.threadId === thread.id), [thread.id]);
  const otherUser = users.find((user) => user.id !== currentUser.id && thread.participantIds.includes(user.id));

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-1rem)] flex-col items-end gap-3">
      {expanded ? (
        <Card className="w-[min(390px,calc(100vw-1rem))] overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_30px_70px_rgba(49,49,49,0.2)]">
          <div className="flex items-center justify-between border-b border-[#efebe3] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img alt={otherUser?.displayName ?? "Thành viên"} className="h-12 w-12 rounded-full object-cover" src={otherUser?.avatarUrl} />
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#71b058]" />
              </div>
              <div>
                <p className="font-semibold text-brand-ink">Quỳnh Anh</p>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-brand-ink-muted">ĐANG HOẠT ĐỘNG</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xl text-brand-ink-muted">
              <button aria-label="Thu gọn" onClick={() => setExpanded(false)} type="button"><Minus className="h-5 w-5" /></button>
              <button aria-label="Đóng" onClick={() => setExpanded(false)} type="button"><X className="h-5 w-5" /></button>
            </div>
          </div>
          <div className="bg-[#f8f5ef] px-4 py-3">
            <div className="flex items-center gap-3 rounded-[18px] bg-[#f0e8d7] px-4 py-3 text-sm">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-primary"><CornerUpLeft className="h-4.5 w-4.5" /></span>
              <div>
                <p className="text-brand-ink-muted">Đang trao đổi</p>
                <p className="font-semibold text-brand-primary">{thread.contextLabel}</p>
              </div>
            </div>
          </div>
          <div className="flex max-h-80 flex-col gap-4 overflow-y-auto bg-[#f8f5ef] px-5 py-5">
            <div className="mx-auto rounded-full bg-[#d8d2c1] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-ink-muted">
              {formatShortDateTime(messages[0]?.sentAt ?? thread.lastMessageAt)}
            </div>
            {messages.map((message) => {
              const isCurrentUser = message.senderId === currentUser.id;

              return (
                <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`} key={message.id}>
                  <div className={`max-w-[82%] rounded-[24px] px-4 py-3 text-sm leading-6 shadow-sm ${isCurrentUser ? "bg-[#a35b26] text-white" : "bg-white text-brand-ink"}`}>
                    <p>{message.body}</p>
                    <p className={`mt-2 text-[11px] font-semibold uppercase tracking-[0.08em] ${isCurrentUser ? "text-white/70" : "text-brand-ink-muted"}`}>
                      {isCurrentUser ? "Đã gửi" : "Sarah"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-[#efebe3] bg-white px-5 py-4">
            <div className="flex items-center gap-3 rounded-full border border-[#ece5d8] px-4 py-3">
              <button aria-label="Đính kèm" className="text-brand-ink-muted" type="button"><Paperclip className="h-4.5 w-4.5" /></button>
              <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Type a message..." />
              <button aria-label="Gửi" className="grid h-10 w-10 place-items-center rounded-full bg-[#a35b26] text-white" type="button"><SendHorizontal className="h-4.5 w-4.5" /></button>
            </div>
          </div>
        </Card>
      ) : null}
      <button
        aria-expanded={expanded}
        className="orange-button-shadow flex items-center gap-3 rounded-full bg-brand-primary px-5 py-4 text-sm font-semibold text-white"
        onClick={() => setExpanded((value) => !value)}
        type="button"
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20"><MessageCircle className="h-4.5 w-4.5" /></span>
        Chat trao đổi
        {thread.unreadCount ? <span className="rounded-full bg-white px-2 py-1 text-xs text-brand-primary">{thread.unreadCount}</span> : null}
      </button>
    </div>
  );
}
