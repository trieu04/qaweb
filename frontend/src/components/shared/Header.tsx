import { Link, NavLink } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { navItems } from "@/lib/routes";
import { cn } from "@/lib/utils";

export function Header() {
  return (
    <header className="border-b border-brand-border/70 bg-brand-background/90 backdrop-blur-sm">
      <div className="page-shell flex flex-col gap-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-brand-ink-muted">
          <div className="flex flex-wrap items-center gap-4 md:gap-8">
            <span>📞 +84 123 456 789</span>
            <span>✉️ support@bookflow.vn</span>
          </div>
          <span className="font-medium text-brand-primary">Ưu tiên gặp ở địa điểm công cộng an toàn</span>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <Link className="text-3xl font-semibold tracking-tight text-brand-secondary" to="/">
            Bookflow
          </Link>
          <nav aria-label="Điều hướng chính" className="flex flex-wrap items-center gap-2 lg:justify-center">
            {navItems.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  cn(
                    "focus-ring rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-brand-secondary text-white" : "text-brand-ink hover:bg-brand-cream"
                  )
                }
                key={item.href}
                to={item.href}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="ghost">Thông báo</Button>
            <Button>Bắt đầu trao đổi</Button>
          </div>
        </div>
      </div>
    </header>
  );
}
