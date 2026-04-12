import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BookCard } from "@/components/shared/BookCard";
import { currentUser, users } from "@/fixtures/users";
import type { BookListing, UserProfile } from "@/lib/types";

const PAGE_SIZE = 6;

function resolveOwner(listing: BookListing): UserProfile | undefined {
  return (
    users.find((user) => user.id === listing.ownerId) ?? {
      ...currentUser,
      id: listing.ownerId,
      displayName: listing.ownerId,
      locationLabel: listing.ownerAreaLabel ?? "Chưa rõ khu vực",
    }
  );
}

interface ExchangeGridProps {
  items: BookListing[];
}

export function ExchangeGrid({ items }: ExchangeGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [items]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return items.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, items]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {paginatedItems.map((listing) => {
          const owner = resolveOwner(listing);
          return owner ? <BookCard key={listing.id} listing={listing} owner={owner} /> : null;
        })}
      </div>
      <nav aria-label="Phân trang danh sách sách" className="flex items-center justify-center gap-3 pt-2 text-sm">
        <button
          aria-label="Trang trước"
          className="grid h-11 w-11 place-items-center rounded-full border border-[#ddd2c4] bg-white text-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
          type="button"
        >
          <ArrowLeft aria-hidden className="h-4.5 w-4.5" />
        </button>
        {Array.from({ length: totalPages }, (_, index) => {
          const pageNumber = index + 1;
          const isCurrentPage = pageNumber === currentPage;

          return (
            <button
              aria-current={isCurrentPage ? "page" : undefined}
              aria-label={`Trang ${pageNumber}`}
              className={`grid h-11 w-11 place-items-center rounded-full ${isCurrentPage ? "bg-[#e3ecdd] font-semibold text-brand-secondary" : "text-brand-ink-muted"}`}
              key={pageNumber}
              onClick={() => setCurrentPage(pageNumber)}
              type="button"
            >
              {pageNumber}
            </button>
          );
        })}
        <button
          aria-label="Trang sau"
          className="grid h-11 w-11 place-items-center rounded-full border border-[#ddd2c4] bg-white text-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
          type="button"
        >
          <ArrowRight aria-hidden className="h-4.5 w-4.5" />
        </button>
      </nav>
    </div>
  );
}
