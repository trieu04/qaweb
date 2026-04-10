import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RatingStars } from "@/components/ui/RatingStars";
import { routes } from "@/lib/routes";
import type { BookListing, UserProfile } from "@/lib/types";

export function BookCard({ listing, owner }: { listing: BookListing; owner: UserProfile }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <img alt={listing.title} className="aspect-[4/5] w-full object-cover" src={listing.coverImageUrl} />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap gap-2">
          <Badge>{listing.genre}</Badge>
          <Badge tone="outline">{listing.condition}</Badge>
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-brand-ink">{listing.title}</h2>
          <p className="text-sm text-brand-ink-muted">{listing.author}</p>
          <p className="line-clamp-3 text-sm leading-6 text-brand-ink-muted">{listing.description}</p>
        </div>
        <div className="mt-auto space-y-4">
          <div className="rounded-[16px] bg-brand-cream px-4 py-3 text-sm text-brand-ink-muted">
            Chủ sách: <span className="font-semibold text-brand-ink">{owner.displayName}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <RatingStars count={owner.ratingCount} value={listing.ratingSnapshot ?? owner.ratingAverage} />
            <Link to={routes.exchangeDetail(listing.id)}>
              <Button variant="ghost">Xem chi tiết</Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
