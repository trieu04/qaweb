import { AppError } from "../../lib/errors.js";
import { getActiveDiscoveryLocationPreference } from "../../db/queries/discovery-location-queries.js";
import { getBookListingById, listAvailableBookListings } from "../../db/queries/listing-discovery-queries.js";
import { calculateDistanceKm } from "./distance-service.js";

type DiscoverySort = "default" | "distance";

export function getDiscoveryListings(input: {
  actorId: string | null;
  query?: string;
  genre?: string;
  condition?: string;
  sort?: DiscoverySort;
}) {
  const sort = input.sort ?? "default";
  const filters: { query?: string; genre?: string; condition?: string } = {};

  if (input.query !== undefined) {
    filters.query = input.query;
  }

  if (input.genre !== undefined) {
    filters.genre = input.genre;
  }

  if (input.condition !== undefined) {
    filters.condition = input.condition;
  }

  const baseListings = listAvailableBookListings(filters);

  const preference = input.actorId
    ? getActiveDiscoveryLocationPreference(input.actorId, new Date().toISOString())
    : null;

  const items = baseListings.map((listing) => {
    const distanceKm =
      sort === "distance" &&
      preference?.latitudeApprox !== null &&
      preference?.latitudeApprox !== undefined &&
      preference.longitudeApprox !== null &&
      preference.longitudeApprox !== undefined &&
      listing.ownerLatitudeApprox !== null &&
      listing.ownerLongitudeApprox !== null
        ? calculateDistanceKm(
            preference.latitudeApprox,
            preference.longitudeApprox,
            listing.ownerLatitudeApprox,
            listing.ownerLongitudeApprox
          )
        : null;

    return {
      id: listing.id,
      title: listing.title,
      author: listing.author,
      genre: listing.genre,
      condition: listing.condition,
      coverImageUrl: listing.coverImageUrl,
      description: listing.description,
      visibilityLabel: listing.visibilityLabel,
      ownerId: listing.ownerId,
      ownerAreaLabel: listing.ownerAreaLabel,
      distanceKm,
      ratingSnapshot: listing.ratingSnapshot,
      availabilityStatus: listing.availabilityStatus,
      updatedAt: listing.updatedAt,
    };
  });

  const sortedItems = [...items].sort((left, right) => {
    if (sort === "distance") {
      if (left.distanceKm !== null && right.distanceKm !== null && left.distanceKm !== right.distanceKm) {
        return left.distanceKm - right.distanceKm;
      }

      if (left.distanceKm !== null && right.distanceKm === null) {
        return -1;
      }

      if (left.distanceKm === null && right.distanceKm !== null) {
        return 1;
      }
    }

    if (left.updatedAt !== right.updatedAt) {
      return right.updatedAt.localeCompare(left.updatedAt);
    }

    return left.id.localeCompare(right.id);
  });

  return {
    items: sortedItems.map((item, index) => ({
      id: item.id,
      title: item.title,
      author: item.author,
      genre: item.genre,
      condition: item.condition,
      coverImageUrl: item.coverImageUrl,
      description: item.description,
      visibilityLabel: item.visibilityLabel,
      ownerId: item.ownerId,
      ownerAreaLabel: item.ownerAreaLabel,
      distanceKm: item.distanceKm,
      distancePriorityRank: sort === "distance" ? index + 1 : null,
      ratingSnapshot: item.ratingSnapshot,
      availabilityStatus: item.availabilityStatus,
    })),
    sort,
    distanceSource: preference?.source ?? "unavailable",
  };
}

export function getDiscoveryListingDetail(listingId: string) {
  const listing = getBookListingById(listingId);

  if (!listing) {
    throw new AppError("NOT_FOUND", "Không tìm thấy đầu sách.");
  }

  return listing;
}
