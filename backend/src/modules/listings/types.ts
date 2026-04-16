export type ListingVisibilityLabel = "public" | "restricted_18_plus";

export type PostedListingAvailabilityStatus = "draft" | "active" | "paused" | "exchanged" | "archived";

export type CoverSuggestionConfidenceLabel = "high" | "medium" | "low";

export type AgeEligibilityStatus = "adult" | "underage" | "unknown" | "unverified";

export type AgeVerificationState = "verified" | "unverified";

export type AgeVisibilityPolicyResourceType = "listing" | "comment_surface";

export type AgeRestrictionReason = "AGE_RESTRICTED";

export type PostedBookListingRecord = {
  id: string;
  ownerId: string;
  title: string;
  author: string;
  genre: string;
  condition: string;
  description: string | null;
  selectedCoverImageUrl: string | null;
  photoImageUrls: string[];
  photoGuidanceShownAt: string | null;
  visibilityLabel: ListingVisibilityLabel;
  availabilityStatus: PostedListingAvailabilityStatus;
  createdAt: string;
  publishedAt: string | null;
  updatedAt: string;
};

export type MyPostedListingSummary = {
  id: string;
  title: string;
  selectedCoverImageUrl: string | null;
  visibilityLabel: ListingVisibilityLabel;
  availabilityStatus: PostedListingAvailabilityStatus;
  updatedAt: string;
};

export type BookCoverSuggestionRecord = {
  id: string;
  listingDraftKey: string;
  sourceTitle: string;
  coverImageUrl: string | null;
  subtitle: string | null;
  author: string | null;
  genre: string | null;
  confidenceLabel: CoverSuggestionConfidenceLabel;
  createdAt: string;
};

export type AgeVisibilityPolicyRecord = {
  id: string;
  resourceType: AgeVisibilityPolicyResourceType;
  resourceId: string;
  restrictionLabel: ListingVisibilityLabel;
  policyVersion: string;
  appliedAt: string;
};

export type AgeVisibilityResolution = {
  ageEligibilityStatus: AgeEligibilityStatus;
  canViewRestrictedContent: boolean;
};

export type RestrictedListingResponse = {
  restricted: true;
  reason: AgeRestrictionReason;
  message: string;
  listingId?: string;
};
