import { MessageCircle } from "lucide-react";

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
      className="focus-ring orange-button-shadow flex items-center gap-3 rounded-full bg-brand-primary px-5 py-4 text-sm font-semibold text-white"
      onClick={onToggle}
      type="button"
    >
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20"><MessageCircle aria-hidden className="h-4.5 w-4.5" /></span>
      Chat trao đổi
      {unreadCount ? <span className="rounded-full bg-white px-2 py-1 text-xs text-brand-primary">{unreadCount}</span> : null}
    </button>
  );
}
