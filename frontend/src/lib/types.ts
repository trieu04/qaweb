export type OnlineStatus = "online" | "recently-active" | "offline";
export type TrustBadge = "verified-email" | "verified-phone" | "trusted-member";
export type BookCondition = "new" | "like-new" | "good" | "fair";
export type AvailabilityStatus = "available" | "pending" | "exchanged";
export type RequestStatus = "pending" | "accepted" | "rejected" | "expired" | "completed";
export type DeliveryState = "sending" | "sent" | "failed" | "read";

export interface UserProfile {
  id: string;
  displayName: string;
  avatarUrl: string;
  locationLabel: string;
  ratingAverage: number;
  ratingCount: number;
  completedExchangeCount: number;
  trustBadges: TrustBadge[];
  onlineStatus: OnlineStatus;
}

export interface BookListing {
  id: string;
  title: string;
  author: string;
  genre: string;
  condition: BookCondition;
  coverImageUrl: string;
  description: string;
  ownerId: string;
  ownerAreaLabel?: string;
  distanceKm?: number | null;
  distancePriorityRank?: number | null;
  ratingSnapshot?: number;
  availabilityStatus: AvailabilityStatus;
}

export interface ExchangeRequest {
  id: string;
  requesterId: string;
  recipientId: string;
  requestedBookId: string;
  offeredBookIds: string[];
  message?: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  locationLabel: string;
}

export interface ReviewEntry {
  id: string;
  reviewerId: string;
  bookId: string;
  rating: number;
  headline?: string;
  body: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
}

export interface ChatThread {
  id: string;
  exchangeRequestId: string;
  participantIds: [string, string];
  contextLabel: string;
  unreadCount: number;
  lastMessageAt: string | null;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  body: string;
  sentAt: string;
  deliveryState: DeliveryState;
}
