import { currentUser } from "@/fixtures/users";
import type { BookCondition, BookListing, ChatMessage, ChatThread, ExchangeRequest, ReviewEntry, UserProfile } from "@/lib/types";

const API_PREFIX = "/api";

export type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  idempotencyKey?: string;
};

type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, unknown>;
  };
};

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details: Record<string, unknown>;

  constructor(statusCode: number, code: string, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function buildHeaders(options: RequestOptions) {
  const headers = new Headers({
    Accept: "application/json",
    "x-actor-id": currentUser.id,
  });

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (options.idempotencyKey) {
    headers.set("Idempotency-Key", options.idempotencyKey);
  }

  return headers;
}

export async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    method: options.method ?? "GET",
    headers: buildHeaders(options),
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const payload = (await response.json().catch(() => null)) as T | ApiErrorPayload | null;

  if (!response.ok) {
    const errorPayload = payload as ApiErrorPayload | null;
    throw new ApiError(
      response.status,
      errorPayload?.error?.code ?? "UNKNOWN_ERROR",
      errorPayload?.error?.message ?? "Không thể xử lý yêu cầu lúc này.",
      errorPayload?.error?.details ?? {}
    );
  }

  return payload as T;
}

export function createIdempotencyKey(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

type DiscoverySource = "browser-geolocation" | "manual-area";

export async function saveDiscoveryLocation(input: {
  source: DiscoverySource;
  areaLabel: string;
  latitude?: number;
  longitude?: number;
}) {
  return requestJson<{ source: DiscoverySource; areaLabel: string; expiresAt: string }>("/discovery-location", {
    method: "POST",
    idempotencyKey: createIdempotencyKey("discovery-location"),
    body: input,
  });
}

type ListingsResponse = {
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
  }>;
  sort: "default" | "distance";
  distanceSource: DiscoverySource | "unavailable";
};

function mapBookListing(listing: ListingsResponse["items"][number]): BookListing {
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
  };
}

export async function getListings(query: {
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

  const response = await requestJson<ListingsResponse>(`/listings${searchParams.toString() ? `?${searchParams.toString()}` : ""}`);

  return {
    ...response,
    items: response.items.map(mapBookListing),
  };
}

type ListingDetailResponse = {
  id: string;
  title: string;
  author: string;
  genre: string;
  condition: BookCondition;
  coverImageUrl: string | null;
  description: string | null;
  ownerId: string;
  ownerAreaLabel: string | null;
  ratingSnapshot: number;
  availabilityStatus: BookListing["availabilityStatus"];
  owner: UserProfile;
};

export async function getListingDetail(listingId: string) {
  const response = await requestJson<ListingDetailResponse>(`/listings/${listingId}`);

  return {
    listing: mapBookListing({
      id: response.id,
      title: response.title,
      author: response.author,
      genre: response.genre,
      condition: response.condition,
      coverImageUrl: response.coverImageUrl,
      description: response.description,
      ownerId: response.ownerId,
      ownerAreaLabel: response.ownerAreaLabel,
      distanceKm: null,
      distancePriorityRank: null,
      ratingSnapshot: response.ratingSnapshot,
      availabilityStatus: response.availabilityStatus,
    }),
    owner: {
      ...response.owner,
      avatarUrl: response.owner.avatarUrl || currentUser.avatarUrl,
    },
  };
}

export async function createExchangeRequest(input: {
  requestedBookId: string;
  offeredBookIds: string[];
  locationLabel: string;
  message?: string;
}) {
  return requestJson<ExchangeRequest>("/exchange-requests", {
    method: "POST",
    idempotencyKey: createIdempotencyKey("exchange-request"),
    body: input,
  });
}

export async function getExchangeRequests(tab: "incoming" | "outgoing", status: "all" | ExchangeRequest["status"]) {
  const searchParams = new URLSearchParams({ tab });

  if (status !== "all") {
    searchParams.set("status", status);
  }

  return requestJson<{ items: ExchangeRequest[] }>(`/exchange-requests?${searchParams.toString()}`);
}

export async function transitionExchangeRequest(requestId: string, action: "accept" | "reject" | "complete") {
  return requestJson<{ id: string; status: ExchangeRequest["status"] }>(`/exchange-requests/${requestId}/${action}`, {
    method: "POST",
    idempotencyKey: createIdempotencyKey(`exchange-${action}`),
  });
}

type ChatThreadResponse = {
  id: string;
  exchangeRequestId: string;
  participantIds: string[];
  contextLabel: string;
  unreadCountByUser: Record<string, number>;
  lastMessageAt: string | null;
  createdAt: string;
};

export async function getChatThreads() {
  const response = await requestJson<{ items: ChatThreadResponse[] }>("/chat/threads");

  return {
    items: response.items.map((thread) => ({
      id: thread.id,
      exchangeRequestId: thread.exchangeRequestId,
      participantIds: [thread.participantIds[0] ?? currentUser.id, thread.participantIds[1] ?? currentUser.id],
      contextLabel: thread.contextLabel,
      unreadCount: thread.unreadCountByUser[currentUser.id] ?? 0,
      lastMessageAt: thread.lastMessageAt,
    })) as ChatThread[],
  };
}

export async function getChatMessages(threadId: string) {
  return requestJson<{ items: ChatMessage[] }>(`/chat/threads/${threadId}/messages`);
}

export async function sendChatMessage(threadId: string, body: string) {
  return requestJson<ChatMessage>(`/chat/threads/${threadId}/messages`, {
    method: "POST",
    body: {
      body,
      clientMessageKey: createIdempotencyKey("chat-message"),
    },
  });
}

export async function getReviews(filter: string, query: string) {
  const searchParams = new URLSearchParams();

  if (filter && filter !== "all") {
    searchParams.set("filter", filter);
  }

  if (query.trim()) {
    searchParams.set("q", query.trim());
  }

  return requestJson<{ items: ReviewEntry[] }>(`/reviews${searchParams.toString() ? `?${searchParams.toString()}` : ""}`);
}

export async function createReview(input: {
  bookId: string;
  rating: number;
  headline?: string;
  body: string;
}) {
  return requestJson<ReviewEntry>("/reviews", {
    method: "POST",
    idempotencyKey: createIdempotencyKey("review"),
    body: input,
  });
}

export async function toggleReviewLike(reviewId: string) {
  return requestJson<{ reviewId: string; liked: boolean; likeCount: number }>(`/reviews/${reviewId}/like-toggle`, {
    method: "POST",
    idempotencyKey: createIdempotencyKey("review-like"),
  });
}
