import { getAgeVisibilityPolicy } from "../../db/queries/listings-queries.js";
import { getDiscoveryListingDetail } from "../exchange/listing-discovery-service.js";
import { getPublicCommentsForSurface } from "../moderation/create-public-comment-service.js";
import {
  buildRestrictedListingResponse,
  emitRestrictedListingViewAuditEvent,
  resolveActorAgeEligibility,
  suppressRestrictedListingComments,
} from "../safety/age-visibility-service.js";

import type { ListingVisibilityLabel } from "./types.js";

function resolveEffectiveVisibilityLabel(listingId: string, fallbackVisibilityLabel: ListingVisibilityLabel) {
  const policy = getAgeVisibilityPolicy("listing", listingId);

  return policy?.restrictionLabel ?? fallbackVisibilityLabel;
}

export function getPublicListingDetail(input: { actorId: string | null; listingId: string }) {
  const ageVisibilityResolution = resolveActorAgeEligibility(input.actorId);
  const listing = getDiscoveryListingDetail(input.listingId);
  const visibilityLabel = resolveEffectiveVisibilityLabel(listing.id, listing.visibilityLabel);

  if (visibilityLabel === "restricted_18_plus" && !ageVisibilityResolution.canViewRestrictedContent) {
    emitRestrictedListingViewAuditEvent({
      actorId: input.actorId,
      listingId: listing.id,
      resolution: ageVisibilityResolution,
      surface: "detail",
    });

    return buildRestrictedListingResponse(listing.id);
  }

  const publicComments = getPublicCommentsForSurface("listing", listing.id).items;

  return {
    ...listing,
    visibilityLabel,
    publicComments: suppressRestrictedListingComments({
      comments: publicComments,
      listingVisibilityLabel: visibilityLabel,
      resolution: ageVisibilityResolution,
    }),
  };
}
