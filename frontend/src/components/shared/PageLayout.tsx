import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface PageLayoutProps {
  children: ReactNode;
}

export function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-brand-background text-brand-ink">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
