export type PublicCommentSurfaceType = "listing" | "review" | "public_feed" | "other_public_surface";

export type PublicCommentVisibilityStatus = "published" | "pending_review" | "hidden" | "rejected" | "restored";

export type PublicCommentRiskSource = "none" | "keyword_rule" | "ai_screening" | "multiple";

export type ModerationDecisionValue = "approve" | "hide" | "reject" | "restore";

export type ModerationRole = "member" | "moderator" | "admin";

export type PublicCommentRecord = {
  id: string;
  surfaceType: PublicCommentSurfaceType;
  surfaceId: string;
  listingId: string | null;
  authorId: string;
  body: string;
  visibilityStatus: PublicCommentVisibilityStatus;
  riskSource: PublicCommentRiskSource;
  submittedAt: string;
  updatedAt: string;
};

export type ModerationDecisionRecord = {
  id: string;
  commentId: string;
  moderatorId: string;
  decision: ModerationDecisionValue;
  reasonCode: string;
  reasonDetail: string | null;
  createdAt: string;
};

export type ModerationQueueItem = {
  id: string;
  surfaceType: PublicCommentSurfaceType;
  surfaceId: string;
  listingId: string | null;
  body: string;
  visibilityStatus: PublicCommentVisibilityStatus;
  riskSource: PublicCommentRiskSource;
  submittedAt: string;
  updatedAt: string;
  author: {
    id: string;
    displayName: string;
    role: ModerationRole;
  };
  latestDecision: ModerationDecisionRecord | null;
};

export type ScreeningCategory = "safe" | "review";

export type ScreeningSignal = {
  source: Exclude<PublicCommentRiskSource, "none" | "multiple">;
  label: string;
  matchedText: string;
};

export type CommentScreeningResult = {
  category: ScreeningCategory;
  riskSource: PublicCommentRiskSource;
  signals: ScreeningSignal[];
};

export type SafeHandoffNotice = {
  message: string;
  matchedKeywords: string[];
};

export type PublicCommentView = PublicCommentRecord & {
  safeHandoffNotice: SafeHandoffNotice | null;
};

export type PublicCommentSubmissionResult = {
  id: string;
  visibilityStatus: PublicCommentVisibilityStatus;
  message: string;
  safeHandoffNotice: SafeHandoffNotice | null;
};
