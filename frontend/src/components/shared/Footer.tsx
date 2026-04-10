export function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-border bg-brand-cream/60">
      <div className="page-shell flex flex-col gap-6 py-10 text-sm text-brand-ink-muted md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-semibold text-brand-secondary">Bookflow</p>
          <p>Cộng đồng trao đổi sách an toàn, thân thiện và giàu cảm hứng.</p>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <p>Ưu tiên hẹn gặp ở nơi công cộng, sáng rõ và thuận tiện.</p>
          <p>© 2026 Bookflow. Bộ khung giao diện nền tảng.</p>
        </div>
      </div>
    </footer>
  );
}
