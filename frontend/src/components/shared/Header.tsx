import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Bell, Facebook, Instagram, Mail, Menu, Phone, X } from "lucide-react";
import logoUrl from "@/assets/logo.png";
import { Button } from "@/components/ui/Button";
import { currentUser } from "@/fixtures/users";
import { navItems } from "@/lib/routes";
import { cn } from "@/lib/utils";

export function Header() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showContactBar, setShowContactBar] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    function syncHeaderHeight() {
      const currentHeader = headerRef.current;
      if (!currentHeader) {
        return;
      }

      document.documentElement.style.setProperty("--bookflow-header-height", `${currentHeader.getBoundingClientRect().height}px`);
    }

    syncHeaderHeight();

    const currentHeader = headerRef.current;
    if (!currentHeader) {
      return;
    }

    const resizeObserver = new ResizeObserver(syncHeaderHeight);
    resizeObserver.observe(currentHeader);
    window.addEventListener("resize", syncHeaderHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", syncHeaderHeight);
    };
  }, []);

  function openMobileNav() {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setMobileNavOpen(true);
  }

  function closeMobileNav(options?: { restoreFocus?: boolean }) {
    const restoreFocus = options?.restoreFocus ?? true;
    setMobileNavOpen(false);

    if (restoreFocus) {
      requestAnimationFrame(() => previousFocusRef.current?.focus());
    }
  }

  useEffect(() => {
    function handleScroll() {
      setShowContactBar(window.scrollY < 24);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) {
      return;
    }

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    mobileCloseButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMobileNav();
        return;
      }

      if (event.key === "Tab" && mobileDialogRef.current) {
        const focusableElements = mobileDialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length === 0) {
          return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileNavOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#ece3d6] bg-white/95 backdrop-blur-sm" ref={headerRef}>
      <div className="page-shell py-6">
        <div
          aria-hidden={!showContactBar}
          className={cn(
            "hidden overflow-hidden text-[15px] text-brand-ink-muted transition-[max-height,opacity,margin,padding,border-color] duration-300 lg:block",
            showContactBar ? "mb-5 max-h-20 border-b border-[#ece3d6] pb-4 opacity-100" : "pointer-events-none mb-0 max-h-0 border-b border-transparent pb-0 opacity-0"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 md:gap-10">
              <span className="flex items-center gap-2"><Phone aria-hidden className="h-4 w-4 text-brand-primary" /> 028 7300 1988</span>
              <span className="flex items-center gap-2"><Mail aria-hidden className="h-4 w-4 text-brand-primary" /> support@bookflow.vn</span>
            </div>
            <div className="flex items-center gap-4 text-lg text-brand-ink">
              <a aria-label="Instagram Bookflow" className="focus-ring rounded-full p-1" href="https://instagram.com" rel="noreferrer" target="_blank"><Instagram className="h-4.5 w-4.5" /></a>
              <a aria-label="Facebook Bookflow" className="focus-ring rounded-full p-1" href="https://facebook.com" rel="noreferrer" target="_blank"><Facebook className="h-4.5 w-4.5" /></a>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 lg:hidden">
          <Link aria-label="Bookflow" className="inline-flex items-center" to="/">
            <img alt="Bookflow" className="h-10 w-auto" src={logoUrl} />
          </Link>
          <button aria-controls="mobile-primary-nav" aria-expanded={mobileNavOpen} aria-label={mobileNavOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"} className="focus-ring grid h-11 w-11 place-items-center rounded-full border border-[#ddd2c4] text-brand-secondary" onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())} type="button">
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileNavOpen ? <div aria-hidden className="fixed inset-0 z-40 bg-black/35 lg:hidden" onClick={() => closeMobileNav()} /> : null}
        <div className="hidden lg:flex lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <Link aria-label="Bookflow" className="inline-flex items-center" to="/">
            <img alt="Bookflow" className="h-12 w-auto" src={logoUrl} />
          </Link>
          <nav aria-label="Điều hướng chính" className="flex flex-wrap items-center gap-6 lg:justify-center">
            {navItems.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  cn(
                    "focus-ring text-[15px] font-medium transition-colors ",
                    isActive ? "text-brand-primary" : "text-brand-ink hover:text-brand-primary"
                  )
                }
                end={item.href === "/"}
                key={item.href}
                to={item.href}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <button aria-label="Thông báo" className="focus-ring rounded-full p-2 text-brand-ink" type="button"><Bell className="h-5 w-5" /></button>
            <div className="flex items-center gap-2 text-[15px] font-medium text-brand-ink">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream">
                <img alt={currentUser.displayName} className="h-7 w-7 rounded-full object-cover" src={currentUser.avatarUrl} />
              </span>
              <span>{currentUser.displayName}</span>
            </div>
            <Button className="orange-button-shadow px-6" variant="primary">Trao đổi sách</Button>
          </div>
        </div>
        {mobileNavOpen ? (
          <div aria-label="Điều hướng chính trên di động" aria-modal={true} className="fixed inset-y-0 right-0 z-50 w-[min(24rem,92vw)] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(49,49,49,0.18)] lg:hidden" id="mobile-primary-nav" ref={mobileDialogRef} role="dialog">
            <div className="mb-8 flex items-center justify-between">
              <Link aria-label="Bookflow" className="inline-flex items-center" onClick={() => closeMobileNav({ restoreFocus: false })} to="/">
                <img alt="Bookflow" className="h-10 w-auto" src={logoUrl} />
              </Link>
              <button aria-label="Đóng menu điều hướng" className="focus-ring grid h-11 w-11 place-items-center rounded-full border border-[#ddd2c4] text-brand-secondary" onClick={() => closeMobileNav()} ref={mobileCloseButtonRef} type="button"><X className="h-5 w-5" /></button>
            </div>
            <nav aria-label="Điều hướng chính trên di động" className="flex flex-col gap-2">
              {navItems.map((item) => (
                <NavLink
                  className={({ isActive }) => cn("focus-ring rounded-[18px] px-4 py-3 text-base font-medium transition-colors", isActive ? "bg-brand-cream text-brand-secondary" : "text-brand-ink hover:bg-[#f6f1e8]")}
                  end={item.href === "/"}
                  key={item.href}
                  onClick={() => closeMobileNav({ restoreFocus: false })}
                  to={item.href}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-8 space-y-4 rounded-[22px] bg-[#fcfaf6] p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-secondary">Liên hệ nhanh</p>
              <p className="flex items-center gap-2 text-sm text-brand-ink-muted"><Phone aria-hidden className="h-4 w-4 text-brand-primary" /> 028 7300 1988</p>
              <p className="flex items-center gap-2 text-sm text-brand-ink-muted"><Mail aria-hidden className="h-4 w-4 text-brand-primary" /> support@bookflow.vn</p>
              <div className="flex items-center gap-4 text-brand-ink">
                <a aria-label="Instagram Bookflow" className="focus-ring rounded-full p-1" href="https://instagram.com" rel="noreferrer" target="_blank"><Instagram className="h-4.5 w-4.5" /></a>
                <a aria-label="Facebook Bookflow" className="focus-ring rounded-full p-1" href="https://facebook.com" rel="noreferrer" target="_blank"><Facebook className="h-4.5 w-4.5" /></a>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
