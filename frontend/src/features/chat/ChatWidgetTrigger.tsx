import { MessageCircle, MessageSquare, MessageSquareText } from "lucide-react";

interface ChatWidgetTriggerProps {
  expanded: boolean;
  unreadCount: number;
  onToggle: () => void;
}

export function ChatWidgetTrigger({ expanded, unreadCount, onToggle }: ChatWidgetTriggerProps) {
  return (
    <button
      aria-expanded={expanded}
      aria-label={expanded ? "Thu gọn chat trao đổi" : "Mở chat trao đổi"}
      className="focus-ring orange-button-shadow flex items-center gap-3 rounded-full bg-[#944A00] px-4 py-4 text-sm font-semibold text-white"
      onClick={onToggle}
      type="button"
    >
      <span className="grid h-9 w-9 place-items-center rounded-full cursor-pointer"><MessageSquareText aria-hidden className="" /></span>
      
      {/* {unreadCount ? <span className="rounded-full bg-white px-2 py-1 text-xs text-brand-primary">{unreadCount}</span> : null} */}
    </button>
  );
}
