import { Link } from "react-router-dom";
import { MessageSquare, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { BookListing, UserProfile } from "@/lib/types";

export function BookCard({ listing, owner }: { listing: BookListing; owner: UserProfile }) {
  return (
    <Card className="bookflow-shadow-soft flex h-full flex-col overflow-hidden rounded-[26px] border-0 bg-white shadow-[0_10px_32px_rgba(49,49,49,0.08)]">
      <div className="relative">
        <img alt={listing.title} className="aspect-[0.92] w-full object-cover" src={listing.coverImageUrl} />
        {listing.visibilityLabel === "restricted_18_plus" ? (
          <Badge className="absolute left-4 top-4 border-status-warning/25 bg-white/95 text-status-warning" tone="outline">
            18+
          </Badge>
        ) : null}
        <div className="absolute right-4 top-0 flex h-14 w-10 items-center justify-center rounded-b-[18px] bg-brand-primary text-lg text-white shadow-lg">
          <Star className="h-4.5 w-4.5 fill-current" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-5 pb-5 pt-4">
        <div className="space-y-1">
          <h2 className="text-[1.35rem] font-semibold capitalize text-brand-ink">{listing.title}</h2>
          <p className="text-sm text-brand-ink-muted">{listing.author}</p>
        </div>
        <div className="border-t border-[#eae5dc] pt-4">
          <div className="flex items-center gap-3">
            <img alt={owner.displayName} className="h-10 w-10 rounded-full object-cover" src={owner.avatarUrl} />
            <div>
              <p className="text-sm font-semibold text-brand-ink">{owner.displayName}</p>
              <p className="text-xs text-brand-ink-muted">{owner.locationLabel}</p>
            </div>
          </div>
        </div>
        <div className="mt-auto flex items-center gap-3">
          <Link
            className={cn(buttonVariants({ variant: "primary", fullWidth: true }), "flex-1 rounded-[18px] py-3 text-center text-sm shadow-none px-0 ")}
            to={routes.exchangeDetail(listing.id)}
          >
            <span className="text-white">Yêu cầu trao đổi</span>
            
          </Link>
          <button aria-label={`Chia sẻ ${listing.title}`} className="focus-ring grid h-11 w-11 place-items-center rounded-[18px] border border-[#ddd2c4] text-brand-secondary" type="button">
            <MessageSquare aria-hidden className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </Card>
  );
}
