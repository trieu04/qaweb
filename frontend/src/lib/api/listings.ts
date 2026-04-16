import { createIdempotencyKey, requestJson } from "@/lib/api";
import type {
  BookCondition,
  BookListing,
  CreatePostedListingInput,
  CreatePostedListingResult,
  ListingVisibilityLabel,
  ListingSuggestionsResponse,
  MyListingsResponse,
  MyListingsStatusFilter,
  PostedBookListingSummary,
  PublicListingDetailResult,
} from "@/lib/types";

function normalizeListingText(value?: string | null) {
  return value?.trim() ? value.trim() : undefined;
}

function normalizeCreateListingInput(input: CreatePostedListingInput): CreatePostedListingInput {
  return {
    title: input.title.trim(),
    selectedSuggestionId: input.selectedSuggestionId,
    selectedCoverImageUrl: input.selectedCoverImageUrl ?? null,
    photoImageUrls: input.photoImageUrls.map((item) => item.trim()).filter(Boolean),
    visibilityLabel: input.visibilityLabel,
    description: normalizeListingText(input.description),
    author: normalizeListingText(input.author),
    genre: normalizeListingText(input.genre),
  };
}

type DiscoverySource = "browser-geolocation" | "manual-area";

type PublicListingsPayload = {
  items: Array<{
    id: string;
    title: string;
    author: string;
    genre: string;
    condition: BookCondition;
    coverImageUrl: string | null;
    description: string | null;
    ownerId: string;
    ownerAreaLabel: string | null;
    distanceKm: number | null;
    distancePriorityRank: number | null;
    ratingSnapshot: number;
    availabilityStatus: BookListing["availabilityStatus"];
    visibilityLabel?: ListingVisibilityLabel;
  }>;
  sort: "default" | "distance";
  distanceSource: DiscoverySource | "unavailable";
};

function mapPublicListing(listing: PublicListingsPayload["items"][number]): BookListing {
  return {
    id: listing.id,
    title: listing.title,
    author: listing.author,
    genre: listing.genre,
    condition: listing.condition,
    coverImageUrl: listing.coverImageUrl ?? "https://placehold.co/640x900?text=Bookflow",
    description: listing.description ?? "Chưa có mô tả cho đầu sách này.",
    ownerId: listing.ownerId,
    ownerAreaLabel: listing.ownerAreaLabel ?? undefined,
    distanceKm: listing.distanceKm,
    distancePriorityRank: listing.distancePriorityRank,
    ratingSnapshot: listing.ratingSnapshot,
    availabilityStatus: listing.availabilityStatus,
    visibilityLabel: listing.visibilityLabel,
  };
}

export function buildOptimisticListingSummary(
  input: Pick<CreatePostedListingInput, "title" | "selectedCoverImageUrl" | "visibilityLabel">,
  id: string,
  updatedAt = new Date().toISOString()
): PostedBookListingSummary {
  return {
    id,
    title: input.title.trim(),
    selectedCoverImageUrl: input.selectedCoverImageUrl ?? null,
    visibilityLabel: input.visibilityLabel,
    availabilityStatus: "active",
    updatedAt,
  };
}

export async function getMyListings(status: MyListingsStatusFilter = "all") {
  const searchParams = new URLSearchParams();

  if (status !== "all") {
    searchParams.set("status", status);
  }

  const query = searchParams.toString();

  return requestJson<MyListingsResponse>(`/my/listings${query ? `?${query}` : ""}`);
}

export async function getListingSuggestions(title: string) {
  return requestJson<ListingSuggestionsResponse>("/listings/suggestions", {
    method: "POST",
    idempotencyKey: createIdempotencyKey("listing-suggestions"),
    body: { title: title.trim() },
  });
}

export async function createMyListing(input: CreatePostedListingInput) {
  return requestJson<CreatePostedListingResult>("/my/listings", {
    method: "POST",
    idempotencyKey: createIdempotencyKey("my-listing"),
    body: normalizeCreateListingInput(input),
  });
}

export async function getPublicListings(query: {
  searchQuery?: string;
  genre?: string;
  condition?: BookCondition | "all";
  sort?: "default" | "distance";
}) {
  const searchParams = new URLSearchParams();

  if (query.searchQuery?.trim()) {
    searchParams.set("query", query.searchQuery.trim());
  }

  if (query.genre?.trim()) {
    searchParams.set("genre", query.genre.trim());
  }

  if (query.condition && query.condition !== "all") {
    searchParams.set("condition", query.condition);
  }

  if (query.sort && query.sort !== "default") {
    searchParams.set("sort", query.sort);
  }

  const response = await requestJson<PublicListingsPayload>(`/listings${searchParams.toString() ? `?${searchParams.toString()}` : ""}`);

  return {
    ...response,
    items: response.items.map(mapPublicListing),
  };
}

export async function getPublicListingDetail(listingId: string) {
  return requestJson<PublicListingDetailResult>(`/listings/${listingId}`);
}
