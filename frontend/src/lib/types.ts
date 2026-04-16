export type OnlineStatus = "online" | "recently-active" | "offline";
export type TrustBadge = "verified-email" | "verified-phone" | "trusted-member";
export type BookCondition = "new" | "like-new" | "good" | "fair";
export type AvailabilityStatus = "available" | "pending" | "exchanged";
export type RequestStatus = "pending" | "accepted" | "rejected" | "expired" | "completed";
export type DeliveryState = "sending" | "sent" | "failed" | "read";
export type AsyncStatus = "idle" | "loading" | "ready" | "error";
export type AgeEligibilityStatus = "adult" | "underage" | "unknown" | "unverified";
export type ListingVisibilityLabel = "public" | "restricted_18_plus";
export type PostedListingAvailabilityStatus = "draft" | "active" | "paused" | "exchanged" | "archived";
export type SuggestionConfidenceLabel = "high" | "medium" | "low";
export type PublicSurfaceType = "listing" | "review" | "public_feed" | "other_public_surface";
export type CommentVisibilityStatus = "published" | "pending_review" | "hidden" | "rejected" | "restored";
export type CommentRiskSource = "none" | "keyword_rule" | "ai_screening" | "multiple";
export type ModerationDecisionType = "approve" | "hide" | "reject" | "restore";
export type ModerationQueueStatusFilter = CommentVisibilityStatus | "all";
export type AgeVisibilityState = "allowed" | "filtered" | "restricted";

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
  birthDate?: string | null;
  ageEligibilityStatus?: AgeEligibilityStatus;
  isActive?: boolean;
  role?: "member" | "moderator" | "admin";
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
  visibilityLabel?: ListingVisibilityLabel;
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

export interface PostedBookListingSummary {
  id: string;
  title: string;
  selectedCoverImageUrl: string | null;
  visibilityLabel: ListingVisibilityLabel;
  availabilityStatus: PostedListingAvailabilityStatus;
  updatedAt: string;
}

export type MyListingsStatusFilter = PostedListingAvailabilityStatus | "all";

export interface MyListingsResponse {
  items: PostedBookListingSummary[];
}

export interface BookCoverSuggestion {
  id: string;
  coverImageUrl: string | null;
  subtitle?: string | null;
  author?: string | null;
  genre?: string | null;
  confidenceLabel: SuggestionConfidenceLabel;
  sourceTitle?: string;
  createdAt?: string;
}

export interface ListingSuggestionsResponse {
  title: string;
  items: BookCoverSuggestion[];
}

export interface CreatePostedListingInput {
  title: string;
  selectedSuggestionId?: string;
  selectedCoverImageUrl?: string | null;
  photoImageUrls: string[];
  visibilityLabel: ListingVisibilityLabel;
  description?: string;
  author?: string;
  genre?: string;
}

export interface CreatePostedListingResult extends PostedBookListingSummary {}

export interface ListingManagementState {
  items: PostedBookListingSummary[];
  filter: MyListingsStatusFilter;
  status: AsyncStatus;
  errorMessage?: string | null;
}

export interface PublicComment {
  id: string;
  surfaceType: PublicSurfaceType;
  surfaceId: string;
  authorId: string;
  body: string;
  visibilityStatus: CommentVisibilityStatus;
  riskSource: CommentRiskSource;
  submittedAt: string;
  updatedAt: string;
  message?: string;
  surfaceLabel?: string;
  author?: Pick<UserProfile, "id" | "displayName" | "avatarUrl" | "locationLabel">;
}

export interface CreatePublicCommentInput {
  surfaceType: PublicSurfaceType;
  surfaceId: string;
  body: string;
}

export interface PublicCommentSubmissionResult {
  id: string;
  visibilityStatus: CommentVisibilityStatus;
  message: string;
}

export interface PublicCommentState {
  status: AsyncStatus | "submitting";
  latestResult?: PublicCommentSubmissionResult | null;
  errorMessage?: string | null;
}

export interface ModerationDecisionRecord {
  id: string;
  commentId: string;
  moderatorId: string;
  decision: ModerationDecisionType;
  reasonCode: string;
  reasonDetail?: string | null;
  createdAt: string;
  moderatorDisplayName?: string;
}

export interface ModerationQueueItem {
  id: string;
  surfaceType: PublicSurfaceType;
  surfaceId: string;
  surfaceLabel?: string;
  body: string;
  visibilityStatus: CommentVisibilityStatus;
  riskSource: CommentRiskSource;
  submittedAt: string;
  updatedAt: string;
  author: Pick<UserProfile, "id" | "displayName" | "avatarUrl" | "locationLabel">;
  latestDecision?: ModerationDecisionRecord | null;
}

export interface ModerationQueueResponse {
  items: ModerationQueueItem[];
}

export interface ModerationDecisionInput {
  reasonCode?: string;
  reasonDetail?: string;
}

export interface ModerationQueueState {
  items: ModerationQueueItem[];
  filter: ModerationQueueStatusFilter;
  status: AsyncStatus;
  errorMessage?: string | null;
}

export interface RestrictedListingPayload {
  restricted: true;
  reason: "AGE_RESTRICTED" | string;
  message: string;
}

export interface PublicListingDetailPayload {
  restricted?: false;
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
  visibilityLabel?: ListingVisibilityLabel;
  owner: UserProfile;
  comments?: PublicComment[];
}

export type PublicListingDetailResult = PublicListingDetailPayload | RestrictedListingPayload;

export interface AgeVisibilityContext {
  eligibilityStatus: AgeEligibilityStatus;
  visibilityState: AgeVisibilityState;
  restrictionLabel?: ListingVisibilityLabel;
}
