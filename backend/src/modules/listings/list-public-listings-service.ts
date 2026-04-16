import { getAgeVisibilityPolicy } from "../../db/queries/listings-queries.js";
import { getDiscoveryListings } from "../exchange/listing-discovery-service.js";
import { filterAgeVisibleItems, resolveActorAgeEligibility } from "../safety/age-visibility-service.js";

import type { ListingVisibilityLabel } from "./types.js";

function resolveEffectiveVisibilityLabel(listingId: string, fallbackVisibilityLabel: ListingVisibilityLabel) {
  const policy = getAgeVisibilityPolicy("listing", listingId);

  return policy?.restrictionLabel ?? fallbackVisibilityLabel;
}

export function listPublicListings(input: {
  actorId: string | null;
  query?: string;
  genre?: string;
  condition?: string;
  sort?: "default" | "distance";
}) {
  const ageVisibilityResolution = resolveActorAgeEligibility(input.actorId);
  const discoveryResult = getDiscoveryListings(input);
  const itemsWithEffectiveVisibility = discoveryResult.items.map((item) => ({
    ...item,
    visibilityLabel: resolveEffectiveVisibilityLabel(item.id, item.visibilityLabel),
  }));

  return {
    items: filterAgeVisibleItems(itemsWithEffectiveVisibility, ageVisibilityResolution),
    sort: discoveryResult.sort,
    distanceSource: discoveryResult.distanceSource,
  };
}
