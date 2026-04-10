import { Link, NavLink } from "react-router-dom";
import { Bell, Facebook, Instagram, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { navItems } from "@/lib/routes";
import { cn } from "@/lib/utils";

export function Header() {
  return (
    <header className="border-b border-[#ece3d6] bg-white">
      <div className="page-shell flex flex-col gap-5 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ece3d6] pb-4 text-[15px] text-brand-ink-muted">
          <div className="flex flex-wrap items-center gap-5 md:gap-10">
            <span className="flex items-center gap-2"><Phone className="h-4 w-4 text-brand-primary" /> +12 345 6789 0</span>
            <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-primary" /> support@homie.com</span>
          </div>
          <div className="flex items-center gap-4 text-lg text-brand-ink">
            <Instagram className="h-4.5 w-4.5" />
            <Facebook className="h-4.5 w-4.5" />
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <Link className="text-[2rem] font-extrabold tracking-[0.08em] text-brand-secondary" to="/">
            Bookflow
          </Link>
          <nav aria-label="Điều hướng chính" className="flex flex-wrap items-center gap-6 lg:justify-center">
            {navItems.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  cn(
                    "focus-ring text-[15px] font-medium transition-colors",
                    isActive ? "text-brand-primary" : "text-brand-ink hover:text-brand-primary"
                  )
                }
                key={item.href}
                to={item.href}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <button aria-label="Thông báo" className="text-brand-ink" type="button"><Bell className="h-5 w-5" /></button>
            <div className="flex items-center gap-2 text-[15px] font-medium text-brand-ink">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream">
                <img alt="Quỳnh Anh" className="h-7 w-7 rounded-full object-cover" src="https://i.pravatar.cc/80?img=32" />
              </span>
              <span>Quỳnh anh</span>
            </div>
            <Button className="orange-button-shadow px-6" variant="primary">Trao đổi sách</Button>
          </div>
        </div>
      </div>
    </header>
  );
}
