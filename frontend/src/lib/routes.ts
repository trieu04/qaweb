export const routes = {
  home: "/",
  exchange: "/exchange",
  exchangeDetail: (listingId: string) => `/exchange/${listingId}`,
  exchangeRestricted: (listingId: string) => `/exchange/${listingId}/restricted`,
  myListings: "/my/listings",
  moderationQueue: "/moderation/queue",
  requests: "/requests",
  reviews: "/reviews"
} as const;

export const navItems = [
  { label: "Trang chủ", href: routes.home },
  { label: "Trao đổi sách", href: routes.exchange },
  { label: "Review sách", href: routes.reviews },
  { label: "Yêu cầu trao đổi", href: routes.requests }
] as const;
