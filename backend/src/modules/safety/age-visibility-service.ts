import { getDatabase } from "../../db/connection.js";
import { writeRestrictedViewDeniedAuditEvent } from "./audit-service.js";

import type {
  AgeEligibilityStatus,
  AgeVerificationState,
  AgeVisibilityResolution,
  ListingVisibilityLabel,
  RestrictedListingResponse,
} from "../listings/types.js";

const ADULT_MINIMUM_AGE = 18;
const RESTRICTED_LISTING_MESSAGE = "Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi.";

export function resolveAgeEligibilityFromProfile(input: {
  birthDate: string | null;
  ageVerificationState: AgeVerificationState;
  now?: Date;
}): AgeVisibilityResolution {
  if (!input.birthDate) {
    return {
      ageEligibilityStatus: "unknown",
      canViewRestrictedContent: false,
    };
  }

  if (input.ageVerificationState !== "verified") {
    return {
      ageEligibilityStatus: "unverified",
      canViewRestrictedContent: false,
    };
  }

  const birthDate = new Date(input.birthDate);

  if (Number.isNaN(birthDate.getTime())) {
    return {
      ageEligibilityStatus: "unknown",
      canViewRestrictedContent: false,
    };
  }

  const now = input.now ?? new Date();
  const years = now.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthdayThisYearHasPassed =
    now.getUTCMonth() > birthDate.getUTCMonth() ||
    (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() >= birthDate.getUTCDate());
  const age = birthdayThisYearHasPassed ? years : years - 1;
  const ageEligibilityStatus: AgeEligibilityStatus = age >= ADULT_MINIMUM_AGE ? "adult" : "underage";

  return {
    ageEligibilityStatus,
    canViewRestrictedContent: ageEligibilityStatus === "adult",
  };
}

export function resolveActorAgeEligibility(actorId: string | null): AgeVisibilityResolution {
  if (!actorId) {
    return {
      ageEligibilityStatus: "unknown",
      canViewRestrictedContent: false,
    };
  }

  const row = getDatabase()
    .prepare(`SELECT birth_date, age_verification_state FROM user_profiles WHERE id = ? AND is_active = 1`)
    .get(actorId) as { birth_date: string | null; age_verification_state: AgeVerificationState } | undefined;

  if (!row) {
    return {
      ageEligibilityStatus: "unknown",
      canViewRestrictedContent: false,
    };
  }

  return resolveAgeEligibilityFromProfile({
    birthDate: row.birth_date,
    ageVerificationState: row.age_verification_state,
  });
}

export function canViewRestrictedListing(ageEligibilityStatus: AgeEligibilityStatus) {
  return ageEligibilityStatus === "adult";
}

export function shouldSuppressRestrictedComments(ageEligibilityStatus: AgeEligibilityStatus) {
  return !canViewRestrictedListing(ageEligibilityStatus);
}

export function buildRestrictedListingResponse(listingId?: string): RestrictedListingResponse {
  return {
    restricted: true,
    reason: "AGE_RESTRICTED",
    message: RESTRICTED_LISTING_MESSAGE,
    ...(listingId ? { listingId } : {}),
  };
}

export function filterAgeVisibleItems<T extends { visibilityLabel: "public" | "restricted_18_plus" }>(
  items: T[],
  resolution: AgeVisibilityResolution
) {
  if (resolution.canViewRestrictedContent) {
    return items;
  }

  return items.filter((item) => item.visibilityLabel === "public");
}

export function suppressRestrictedListingComments<T>(input: {
  comments: T[];
  listingVisibilityLabel: ListingVisibilityLabel;
  resolution: AgeVisibilityResolution;
}) {
  if (
    input.listingVisibilityLabel === "restricted_18_plus" &&
    shouldSuppressRestrictedComments(input.resolution.ageEligibilityStatus)
  ) {
    return [] satisfies T[];
  }

  return input.comments;
}

export function emitRestrictedListingViewAuditEvent(input: {
  actorId: string | null;
  listingId: string;
  resolution: AgeVisibilityResolution;
  surface: "detail" | "comments";
}) {
  writeRestrictedViewDeniedAuditEvent({
    ...(input.actorId ? { actorId: input.actorId } : {}),
    listingId: input.listingId,
    ageEligibilityStatus: input.resolution.ageEligibilityStatus,
    metadata: {
      surface: input.surface,
      reason: "AGE_RESTRICTED",
    },
  });
}
