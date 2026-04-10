import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface PageLayoutProps {
  title: string;
  description: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  children: ReactNode;
}

export function PageLayout({ title, description, breadcrumbs, children }: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-brand-background text-brand-ink">
      <Header />
      <main className="page-shell flex flex-col gap-8 py-10">
        {breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} /> : null}
        <section className="flex max-w-3xl flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-brand-ink md:text-5xl">{title}</h1>
          <p className="text-lg leading-8 text-brand-ink-muted">{description}</p>
        </section>
        {children}
      </main>
      <Footer />
    </div>
  );
}
