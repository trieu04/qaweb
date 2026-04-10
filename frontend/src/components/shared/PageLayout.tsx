import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface PageLayoutProps {
  children: ReactNode;
}

export function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="page-layout min-h-screen bg-brand-background text-brand-ink">
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng và tới nội dung chính</a>
      <Header />
      <main className="flex-1" id="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
