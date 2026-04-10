import { BookCard } from "@/components/shared/BookCard";
import { ArrowLeft, ArrowRight, ChevronDown, Play, Search } from "lucide-react";
import { PageLayout } from "@/components/shared/PageLayout";
import { listings } from "@/fixtures/listings";
import { users } from "@/fixtures/users";

const quickGuideItems = [
  { number: "1", title: "Upload", description: "List the books you want to share with the community." },
  { number: "2", title: "Discover", description: "Browse through thousands of titles from other readers." },
  { number: "3", title: "Request", description: "Send a request to exchange your book for another." },
  { number: "4", title: "Deliver", description: "Coordinate a safe meet-up or mail the book." }
];

const genres = ["Fiction", "Sci-Fi & Fantasy", "Non-Fiction", "Mystery & Crime", "Philosophy"];

export function ExchangePage() {
  return (
    <PageLayout>
      <div className="section-shell space-y-12 py-12 md:py-16">
        <section className="surface-card bookflow-shadow-hero rounded-[34px] border-0 bg-white p-6 md:p-9">
          <h1 className="mb-8 text-center text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight tracking-[-0.03em] text-brand-secondary">
            Quick Guide: How to Start an Exchange
          </h1>
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative aspect-[1.16] overflow-hidden rounded-[28px] placeholder-grid">
              <button className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f2e3ce] text-3xl text-brand-primary shadow-lg" type="button">
                <Play className="h-8 w-8 fill-current" />
              </button>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-brand-secondary px-3 py-6 text-xs font-semibold uppercase tracking-[0.2em] text-white [writing-mode:vertical-rl]">
                Hướng dẫn
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {quickGuideItems.map((item) => (
                <div className="space-y-3" key={item.number}>
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-[#dfe9df] text-lg font-semibold text-brand-secondary">{item.number}</div>
                  <h3 className="text-xl font-semibold text-brand-ink">{item.title}</h3>
                  <p className="text-sm leading-7 text-brand-ink-muted">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-8 xl:grid-cols-[285px_1fr]">
          <aside className="space-y-7 pt-4">
            <div>
              <p className="mb-3 text-[1.4rem] font-semibold text-brand-secondary">Tìm kiếm</p>
              <div className="flex items-center border-b border-[#d8cfbf] pb-3">
                <input className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-brand-ink-muted" placeholder="Tìm tên sách, tác giả..." />
                <Search className="h-4.5 w-4.5 text-brand-primary" />
              </div>
            </div>
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Thể loại</p>
              <div className="space-y-3">
                {genres.map((genre, index) => (
                  <label className="flex items-center gap-3 text-sm text-brand-ink" key={genre}>
                    <span className={`grid h-5 w-5 place-items-center rounded-[6px] border ${index === 0 ? "border-brand-secondary bg-brand-secondary text-white" : "border-[#cbc0ae] bg-white text-transparent"}`}>✓</span>
                    {genre}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Tình trạng</p>
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full bg-brand-secondary px-4 py-2 text-sm font-medium text-white">New</span>
                <span className="rounded-full bg-[#edf2e8] px-4 py-2 text-sm font-medium text-brand-secondary">Like New</span>
                <span className="rounded-full bg-[#edf2e8] px-4 py-2 text-sm font-medium text-brand-secondary">Good</span>
              </div>
            </div>
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary">Ngôn ngữ</p>
              <div className="flex items-center justify-between rounded-full border border-[#ddd2c4] px-4 py-3 text-sm text-brand-ink-muted">
                <span>Tất cả</span>
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            <p className="text-sm text-brand-ink-muted">Hiển thị 24 trên 1,400 sách</p>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => {
                const owner = users.find((user) => user.id === listing.ownerId);
                return owner ? <BookCard key={listing.id} listing={listing} owner={owner} /> : null;
              })}
            </div>
            <div className="flex items-center justify-center gap-3 pt-2 text-sm">
              <button className="grid h-11 w-11 place-items-center rounded-full border border-[#ddd2c4] bg-white text-brand-secondary" type="button"><ArrowLeft className="h-4.5 w-4.5" /></button>
              <button className="grid h-11 w-11 place-items-center rounded-full bg-[#e3ecdd] font-semibold text-brand-secondary" type="button">1</button>
              <button className="grid h-11 w-11 place-items-center rounded-full text-brand-ink-muted" type="button">2</button>
              <button className="grid h-11 w-11 place-items-center rounded-full text-brand-ink-muted" type="button">3</button>
              <button className="grid h-11 w-11 place-items-center rounded-full border border-[#ddd2c4] bg-white text-brand-secondary" type="button"><ArrowRight className="h-4.5 w-4.5" /></button>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
